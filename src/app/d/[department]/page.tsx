"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import SiteHeader from "@/components/site-header";
import ProductCard, { CardItem } from "@/components/cards/product-card";
import { getDepartment } from "@/lib/taxonomy";
import Link from "next/link";

function DepartmentContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const deptSlug = (params?.department as string) || "";
  const dept = getDepartment(deptSlug);

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // Filters from URL
  const cat = searchParams.get("cat") || "";
  const brand = searchParams.get("brand") || "";
  const sort = searchParams.get("sort") || "relevance";

  // Facet Options
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [brandsList, setBrandsList] = useState<any[]>([]);

  useEffect(() => {
    if (!dept) return;

    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        queryParams.set("dept", dept.slug);
        if (cat) queryParams.set("cat", cat);
        if (brand) queryParams.set("brand", brand);
        if (sort) queryParams.set("sort", sort);
        queryParams.set("limit", "16");

        const res = await fetch(`/api/products?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
          setTotal(data.total || 0);

          if (data.facets) {
            setCategoriesList(data.facets.categories || []);
            setBrandsList(data.facets.brands || []);
          }
        }
      } catch (err) {
        console.error("Dept products fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [dept, cat, brand, sort]);

  if (!dept) {
    return (
      <div className="min-h-screen grid place-items-center text-text-secondary text-sm">
        Department not found.
      </div>
    );
  }

  const updateFilters = (newFilters: Record<string, any>) => {
    const queryParams = new URLSearchParams(searchParams.toString());
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value === null || value === "" || value === false) {
        queryParams.delete(key);
      } else {
        queryParams.set(key, String(value));
      }
    });
    router.push(`/d/${dept.slug}?${queryParams.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {/* Breadcrumb & Header */}
        <div className="space-y-4">
          <p className="text-xs text-text-secondary">
            <Link href="/" className="hover:text-primary">Home</Link> / {dept.name}
          </p>
          <header className="flex items-center gap-4">
            <span className="text-5xl" aria-hidden="true">{dept.icon}</span>
            <div>
              <h1 className="text-3xl font-bold font-heading">{dept.name}</h1>
              <p className="mt-1 text-sm text-text-secondary max-w-xl">{dept.description}</p>
            </div>
          </header>
        </div>

        {/* Dynamic Category Rails inside PLP */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="toke-card p-5 border border-border">
              <h3 className="text-xs font-bold text-text uppercase tracking-wider mb-3">Shop Categories</h3>
              <div className="space-y-2">
                {dept.categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/d/${dept.slug}/${c.slug}`}
                    className={`block text-xs py-1.5 px-3 rounded-pill border ${
                      cat === c.slug
                        ? "border-primary bg-primary-light text-primary-dark font-bold"
                        : "border-border text-text hover:bg-[#F5F8FE]"
                    }`}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Brands Facet inside PLP */}
            <div className="toke-card p-5 border border-border">
              <h3 className="text-xs font-bold text-text uppercase tracking-wider mb-3">Seeded Brands</h3>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {brandsList.map((b) => (
                  <button
                    key={b.slug}
                    onClick={() => updateFilters({ brand: brand === b.slug ? "" : b.slug })}
                    className={`flex items-center justify-between w-full text-left text-xs py-1 transition ${
                      brand === b.slug ? "text-primary font-bold" : "text-text-secondary hover:text-text"
                    }`}
                  >
                    <span>{b.name}</span>
                    <span className="bg-primary-light px-2 py-0.5 rounded text-[10px] text-primary font-mono">{b.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Grid View with live products */}
          <div className="lg:col-span-3 space-y-6">
            {/* Sort Panel */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAFBFD] p-3 rounded-card border border-border text-xs">
              <span className="text-text-secondary font-medium">
                {loading ? "Loading products..." : `${total} products found`}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-text-secondary font-bold">Sort:</span>
                <select
                  value={sort}
                  onChange={(e) => updateFilters({ sort: e.target.value })}
                  className="bg-white border border-border rounded-pill px-3 py-1.5 text-xs text-text focus:outline-none cursor-pointer"
                  aria-label="Sort department products by"
                >
                  <option value="relevance">Relevance</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                  <option value="newest">Newest First</option>
                  <option value="discount">Special Discount</option>
                </select>
              </div>
            </div>

            {/* Grid */}
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4" role="status" aria-busy="true">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="toke-card p-3 space-y-4 animate-pulse">
                    <div className="aspect-square w-full rounded bg-gray-200"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-10">No products found in this department. Check another filter or city.</div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map((p) => {
                  const cardItem: CardItem = {
                    productId: p.id,
                    name: p.name,
                    slug: p.slug,
                    brand: p.brand,
                    department: p.department,
                    price: Number(p.price),
                    compareAtPrice: Number(p.compareAtPrice),
                    discount: Number(p.discount),
                    rating: Number(p.rating),
                    reviewCount: Number(p.reviewCount),
                    imageUrl: p.imageUrl,
                    inStock: p.totalStock > 0,
                    nearestStore: p.totalStock > 0 ? {
                      store: "Zudio",
                      mall: "Phoenix Citadel",
                      city: "Indore",
                      distanceKm: 2.1
                    } : null
                  };
                  return (
                    <ProductCard key={p.id} item={cardItem} />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="grid min-h-screen place-items-center bg-white">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary-light border-t-primary" />
      </div>
    }>
      <DepartmentContent />
    </Suspense>
  );
}
