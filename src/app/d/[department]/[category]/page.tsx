"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import SiteHeader from "@/components/site-header";
import ProductCard, { CardItem } from "@/components/cards/product-card";
import { getDepartment } from "@/lib/taxonomy";
import Link from "next/link";

function CategoryContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const deptSlug = (params?.department as string) || "";
  const catSlug = (params?.category as string) || "";

  const dept = getDepartment(deptSlug);
  const cat = dept?.categories.find((c) => c.slug === catSlug);

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // Filters from URL
  const brand = searchParams.get("brand") || "";
  const subcat = searchParams.get("subcat") || "";
  const sort = searchParams.get("sort") || "relevance";

  // Facet Options
  const [subcategoriesList, setSubcategoriesList] = useState<any[]>([]);
  const [brandsList, setBrandsList] = useState<any[]>([]);

  useEffect(() => {
    if (!dept || !cat) return;

    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        queryParams.set("dept", dept.slug);
        queryParams.set("cat", cat.slug);
        if (subcat) queryParams.set("subcat", subcat);
        if (brand) queryParams.set("brand", brand);
        if (sort) queryParams.set("sort", sort);
        queryParams.set("limit", "16");

        const res = await fetch(`/api/products?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
          setTotal(data.total || 0);

          if (data.facets) {
            setBrandsList(data.facets.brands || []);
          }
        }
      } catch (err) {
        console.error("Cat products fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [dept, cat, subcat, brand, sort]);

  if (!dept || !cat) {
    return (
      <div className="min-h-screen grid place-items-center text-text-secondary text-sm">
        Category not found.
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
    router.push(`/d/${dept.slug}/${cat.slug}?${queryParams.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-1 text-xs text-text-secondary mb-4" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/d/${dept.slug}`} className="hover:text-primary">{dept.name}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-text" aria-current="page">{cat.name}</span>
        </nav>

        <header className="border-b border-border pb-4 mb-6">
          <h1 className="text-3xl font-bold font-heading">{cat.name}</h1>
          <p className="mt-1 text-sm text-text-secondary">Explore products under {cat.name} in {dept.name}.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* PLP Sidebar */}
          <aside className="space-y-6">
            {/* Subcategories (B4) */}
            <div className="toke-card p-5 border border-border">
              <h3 className="text-xs font-bold text-text uppercase tracking-wider mb-3">Subcategories</h3>
              <div className="space-y-2">
                {cat.subcategories.map((sc) => (
                  <button
                    key={sc.slug}
                    onClick={() => updateFilters({ subcat: subcat === sc.slug ? "" : sc.slug })}
                    className={`block w-full text-left text-xs py-1.5 px-3 rounded-pill border ${
                      subcat === sc.slug
                        ? "border-primary bg-primary-light text-primary-dark font-bold"
                        : "border-border text-text hover:bg-[#F5F8FE]"
                    }`}
                  >
                    {sc.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div className="toke-card p-5 border border-border">
              <h3 className="text-xs font-bold text-text uppercase tracking-wider mb-3">Brands</h3>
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

          {/* Grid View */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAFBFD] p-3 rounded-card border border-border text-xs">
              <span className="text-text-secondary font-medium">
                {loading ? "Loading..." : `${total} products found in ${cat.name}`}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-text-secondary font-bold">Sort:</span>
                <select
                  value={sort}
                  onChange={(e) => updateFilters({ sort: e.target.value })}
                  className="bg-white border border-border rounded-pill px-3 py-1.5 text-xs text-text focus:outline-none cursor-pointer"
                  aria-label="Sort category products by"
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

            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4" role="status" aria-busy="true">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="toke-card p-3 space-y-4 animate-pulse">
                    <div className="aspect-square w-full rounded bg-gray-200"></div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-10">No products found in this category.</div>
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
      <CategoryContent />
    </Suspense>
  );
}
