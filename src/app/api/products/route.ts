import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    // Filters
    const q = searchParams.get("q") || "";
    const dept = searchParams.get("dept") || "";
    const cat = searchParams.get("cat") || "";
    const subcat = searchParams.get("subcat") || "";
    const brand = searchParams.get("brand") || "";
    const minPrice = Number(searchParams.get("minPrice") || "0");
    const maxPrice = Number(searchParams.get("maxPrice") || "999999");
    const minRating = Number(searchParams.get("minRating") || "0");
    const minDiscount = Number(searchParams.get("discount") || "0");
    const inStock = searchParams.get("inStock") === "true";
    const city = searchParams.get("city") || "";

    // Pagination
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.max(1, Math.min(100, Number(searchParams.get("limit") || "20")));
    const offset = (page - 1) * limit;

    // Sorting
    const sort = searchParams.get("sort") || "relevance";

    const where: string[] = ["p.is_active = true"];
    const vals: any[] = [];

    // Helper to build queries safely
    const addParam = (val: any) => {
      vals.push(val);
      return `$${vals.length}`;
    };

    if (q) {
      const pIdx = addParam(`%${q}%`);
      where.push(`(p.name ILIKE ${pIdx} OR p.description ILIKE ${pIdx} OR b.name ILIKE ${pIdx})`);
    }
    if (dept) {
      where.push(`d.slug = ${addParam(dept)}`);
    }
    if (cat) {
      where.push(`c.slug = ${addParam(cat)}`);
    }
    if (subcat) {
      where.push(`sc.slug = ${addParam(subcat)}`);
    }
    if (brand) {
      where.push(`b.slug = ${addParam(brand)}`);
    }
    if (minPrice > 0) {
      where.push(`v.price >= ${addParam(minPrice)}`);
    }
    if (maxPrice < 999999) {
      where.push(`v.price <= ${addParam(maxPrice)}`);
    }
    if (minRating > 0) {
      where.push(`p.rating >= ${addParam(minRating)}`);
    }
    if (minDiscount > 0) {
      where.push(`p.discount >= ${addParam(minDiscount)}`);
    }

    // City Stock & In Stock Constraints
    if (city) {
      where.push(`ci.slug = ${addParam(city)}`);
    }
    if (inStock) {
      where.push(`i.quantity > 0`);
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

    // Order By
    let orderBy = "p.rating DESC";
    if (sort === "price-asc") orderBy = "v.price ASC";
    else if (sort === "price-desc") orderBy = "v.price DESC";
    else if (sort === "rating") orderBy = "p.rating DESC";
    else if (sort === "newest") orderBy = "p.created_at DESC";
    else if (sort === "discount") orderBy = "p.discount DESC";
    else if (sort === "relevance" && q) {
      orderBy = `CASE WHEN p.name ILIKE ${vals.length > 0 ? "$1" : "''"} THEN 1 WHEN p.description ILIKE ${vals.length > 0 ? "$1" : "''"} THEN 2 ELSE 3 END ASC, p.rating DESC`;
    }

    // Main Query
    const query = `
      SELECT DISTINCT ON (p.id)
        p.id, p.name, p.slug, p.description, p.discount, p.rating, p.review_count as "reviewCount",
        b.name as brand, b.slug as "brandSlug", d.name as department, d.slug as "departmentSlug",
        c.name as category, c.slug as "categorySlug", sc.name as subcategory, sc.slug as "subcategorySlug",
        v.price, v.compare_at_price as "compareAtPrice", v.id as "variantId", v.sku,
        (SELECT url FROM product_images WHERE product_id = p.id AND is_primary LIMIT 1) as "imageUrl",
        COALESCE(SUM(i.quantity), 0) as "totalStock"
      FROM products p
      JOIN departments d ON d.id = p.department_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN subcategories sc ON sc.id = p.subcategory_id
      JOIN brands b ON b.id = p.brand_id
      JOIN variants v ON v.product_id = p.id AND v.is_default = true
      LEFT JOIN inventory i ON i.variant_id = v.id
      LEFT JOIN stores s ON s.id = i.store_id
      LEFT JOIN cities ci ON ci.id = s.city_id
      ${whereClause}
      GROUP BY p.id, b.name, b.slug, d.name, d.slug, c.name, c.slug, sc.name, sc.slug, v.price, v.compare_at_price, v.id, v.sku
      ORDER BY p.id, ${orderBy}
    `;

    // Wrapped in outer query to handle pagination on the distinct product list
    const paginatedQuery = `
      SELECT * FROM (${query}) q
      ORDER BY ${sort === "relevance" ? "rating DESC" : orderBy.replace(/v\.|p\./g, "")}
      LIMIT ${addParam(limit)} OFFSET ${addParam(offset)}
    `;

    const countQuery = `
      SELECT COUNT(DISTINCT p.id) as total
      FROM products p
      JOIN departments d ON d.id = p.department_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN subcategories sc ON sc.id = p.subcategory_id
      JOIN brands b ON b.id = p.brand_id
      JOIN variants v ON v.product_id = p.id AND v.is_default = true
      LEFT JOIN inventory i ON i.variant_id = v.id
      LEFT JOIN stores s ON s.id = i.store_id
      LEFT JOIN cities ci ON ci.id = s.city_id
      ${whereClause}
    `;

    const [productsRes, countRes] = await Promise.all([
      pool.query(paginatedQuery, vals),
      pool.query(countQuery, vals.slice(0, vals.length - 2))
    ]);

    const total = Number(countRes.rows[0]?.total || 0);

    // Compute Facets (only filter on current scope, but don't filter on the facet type itself)
    const facetWhere = [...where];
    const categoryFacetsQuery = `
      SELECT c.slug, c.name, COUNT(DISTINCT p.id) as count
      FROM products p
      JOIN departments d ON d.id = p.department_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN subcategories sc ON sc.id = p.subcategory_id
      JOIN brands b ON b.id = p.brand_id
      JOIN variants v ON v.product_id = p.id AND v.is_default = true
      LEFT JOIN inventory i ON i.variant_id = v.id
      LEFT JOIN stores s ON s.id = i.store_id
      LEFT JOIN cities ci ON ci.id = s.city_id
      ${whereClause}
      GROUP BY c.slug, c.name
      ORDER BY count DESC
    `;

    const brandFacetsQuery = `
      SELECT b.slug, b.name, COUNT(DISTINCT p.id) as count
      FROM products p
      JOIN departments d ON d.id = p.department_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN subcategories sc ON sc.id = p.subcategory_id
      JOIN brands b ON b.id = p.brand_id
      JOIN variants v ON v.product_id = p.id AND v.is_default = true
      LEFT JOIN inventory i ON i.variant_id = v.id
      LEFT JOIN stores s ON s.id = i.store_id
      LEFT JOIN cities ci ON ci.id = s.city_id
      ${whereClause}
      GROUP BY b.slug, b.name
      ORDER BY count DESC
    `;

    const priceRangeQuery = `
      SELECT MIN(v.price) as min, MAX(v.price) as max
      FROM products p
      JOIN departments d ON d.id = p.department_id
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN subcategories sc ON sc.id = p.subcategory_id
      JOIN brands b ON b.id = p.brand_id
      JOIN variants v ON v.product_id = p.id AND v.is_default = true
      LEFT JOIN inventory i ON i.variant_id = v.id
      LEFT JOIN stores s ON s.id = i.store_id
      LEFT JOIN cities ci ON ci.id = s.city_id
      ${whereClause}
    `;

    const [catFacetsRes, brandFacetsRes, priceRangeRes] = await Promise.all([
      pool.query(categoryFacetsQuery, vals.slice(0, vals.length - 2)),
      pool.query(brandFacetsQuery, vals.slice(0, vals.length - 2)),
      pool.query(priceRangeQuery, vals.slice(0, vals.length - 2))
    ]);

    return NextResponse.json({
      products: productsRes.rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      facets: {
        categories: catFacetsRes.rows,
        brands: brandFacetsRes.rows,
        priceRange: {
          min: Number(priceRangeRes.rows[0]?.min || 0),
          max: Number(priceRangeRes.rows[0]?.max || 10000)
        }
      }
    });
  } catch (err: any) {
    console.error("api/products GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
