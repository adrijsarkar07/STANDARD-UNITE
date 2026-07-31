"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SiteHeader from "@/components/site-header";
import ProductCard, { CardItem } from "@/components/cards/product-card";
import Link from "next/link";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter States (synced with URLs)
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [dept, setDept] = useState(searchParams.get("dept") || "");
  const [cat, setCat] = useState(searchParams.get("cat") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [minPrice, setMinPrice] = useState(Number(searchParams.get("minPrice") || "0"));
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get("maxPrice") || "10000"));
  const [sort, setSort] = useState(searchParams.get("sort") || "relevance");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");

  // Facet Options (populated from API)
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [brandsList, setBrandsList] = useState<any[]>([]);
  const [maxPriceLimit, setMaxPriceLimit] = useState(10000);

  // Track compare tray
  const [compareCount, setCompareCount] = useState(0);

  // Handle URL changes
  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setDept(searchParams.get("dept") || "");
    setCat(searchParams.get("cat") || "");
    setBrand(searchParams.get("brand") || "");
    setMinPrice(Number(searchParams.get("minPrice") || "0"));
    setMaxPrice(Number(searchParams.get("maxPrice") || "10000"));
    setSort(searchParams.get("sort") || "relevance");
    setInStock(searchParams.get("inStock") === "true");
    setCurrentPage(Number(searchParams.get("page") || "1"));
  }, [searchParams]);

  // Fetch from /api/products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (q) queryParams.set("q", q);
        if (dept) queryParams.set("dept", dept);
        if (cat) queryParams.set("cat", cat);
        if (brand) queryParams.set("brand", brand);
        if (minPrice > 0) queryParams.set("minPrice", minPrice.toString());
        if (maxPrice < maxPriceLimit) queryParams.set("maxPrice", maxPrice.toString());
        if (sort) queryParams.set("sort", sort);
        if (inStock) queryParams.set("inStock", "true");
        queryParams.set("page", currentPage.toString());
        queryParams.set("limit", "16");

        // Use selected city if set
        if (typeof window !== "undefined") {
          const savedCity = localStorage.getItem("um_city");
          if (savedCity) queryParams.set("city", savedCity.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
        }

        const res = await fetch(`/api/products?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
          setTotal(data.total || 0);
          setTotalPages(data.totalPages || 1);

          // Set facets
          if (data.facets) {
            setCategoriesList(data.facets.categories || []);
            setBrandsList(data.facets.brands || []);
            if (data.facets.priceRange && data.facets.priceRange.max > 0) {
              setMaxPriceLimit(data.facets.priceRange.max);
            }
          }
        }
      } catch (err) {
        console.error("Search fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [q, dept, cat, brand, minPrice, maxPrice, sort, inStock, currentPage, maxPriceLimit]);

  // Read compare list on load to show tray
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("um_compare");
      if (saved) {
        try {
          const items = JSON.parse(saved);
          setCompareCount(items.length);
        } catch {}
      }
    }
  }, []);

  const updateFilters = (newFilters: Record<string, any>) => {
    const queryParams = new URLSearchParams(searchParams.toString());
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value === null || value === "" || value === false || value === 0) {
        queryParams.delete(key);
      } else {
        queryParams.set(key, String(value));
      }
    });
    queryParams.set("page", "1"); // Reset pagination
    router.push(`/search?${queryParams.toString()}`);
  };

  const handleAction = (action: string, item: any) => {
    if (action === "compare") {
      if (typeof window !== "undefined") {
        const saved = sessionStorage.getItem("um_compare") || "[]";
        try {
          const arr = JSON.parse(saved);
          if (arr.some((x: any) => x.id === item.id)) return;
          if (arr.length >= 6) {
            alert("You can compare up to 6 items. Remove one to add this.");
            return;
          }
          const updated = [...arr, item];
          sessionStorage.setItem("um_compare", JSON.stringify(updated));
          setCompareCount(updated.length);
        } catch {}
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          
          {/* FACET FILTER SIDEBAR (B6) */}
          <aside className="w-full lg:w-1/4 flex-shrink-0" aria-label="Product Filters">
            <div className="toke-card p-5 border border-border sticky top-24 space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-sm font-bold text-text uppercase tracking-wider">Filters</h2>
                <button
                  onClick={() => router.push("/search?q=" + q)}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Clear All
                </button>
              </div>

              {/* In Stock Filter */}
              <div className="flex items-center justify-between py-1">
                <span className="text-xs font-semibold text-text">In-Stock Only</span>
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => updateFilters({ inStock: e.target.checked })}
                  className="h-4 w-4 text-primary border-border focus:ring-primary rounded cursor-pointer"
                  aria-label="Filter by in-stock only"
                />
              </div>

              {/* Categories Facet */}
              <div className="space-y-2 border-t border-border pt-4">
                <h3 className="text-xs font-bold text-text uppercase tracking-wider">Categories</h3>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {categoriesList.map((c) => (
                    <button
                      key={c.slug}
                      onClick={() => updateFilters({ cat: cat === c.slug ? "" : c.slug })}
                      className={`flex items-center justify-between w-full text-left text-xs py-1 transition ${
                        cat === c.slug ? "text-primary font-bold" : "text-text-secondary hover:text-text"
                      }`}
                    >
                      <span>{c.name}</span>
                      <span className="bg-primary-light px-2 py-0.5 rounded text-[10px] text-primary font-mono">{c.count}</span>
                    </button>
                  ))}
                  {categoriesList.length === 0 && <p className="text-[11px] text-text-secondary">No categories found</p>}
                </div>
              </div>

              {/* Brands Facet */}
              <div className="space-y-2 border-t border-border pt-4">
                <h3 className="text-xs font-bold text-text uppercase tracking-wider">Brands</h3>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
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

              {/* Price Slider */}
              <div className="space-y-2 border-t border-border pt-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-text uppercase tracking-wider">Price Range</h3>
                  <span className="text-[10px] font-mono text-primary font-bold">₹{minPrice} - ₹{maxPrice}</span>
                </div>
                <div className="space-y-2 pt-1">
                  <input
                    type="range"
                    min="0"
                    max={maxPriceLimit}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    onMouseUp={() => updateFilters({ maxPrice })}
                    onTouchEnd={() => updateFilters({ maxPrice })}
                    className="w-full accent-primary cursor-pointer"
                    aria-label="Max price filter slider"
                  />
                  <div className="flex justify-between text-[10px] text-text-secondary">
                    <span>₹0</span>
                    <span>₹{maxPriceLimit}</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* PRODUCT LISTING & SORT PANEL (B7) */}
          <section className="flex-1 space-y-6" aria-label="Products list">
            {/* Sort Banner */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAFBFD] p-3 rounded-card border border-border text-xs">
              <span className="text-text-secondary font-medium">
                {loading ? "Searching..." : `Showing ${products.length} of ${total} products`}
              </span>

              <div className="flex items-center gap-2">
                <span className="text-text-secondary font-bold">Sort By:</span>
                <select
                  value={sort}
                  onChange={(e) => updateFilters({ sort: e.target.value })}
                  className="bg-white border border-border rounded-pill px-3 py-1.5 text-xs text-text focus:outline-none cursor-pointer"
                  aria-label="Sort products by"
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

            {/* Loading / Products Grid */}
            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" role="status" aria-busy="true">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="toke-card p-3 space-y-4 animate-pulse">
                    <div className="aspect-square w-full rounded bg-gray-200"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="toke-card p-12 text-center space-y-3">
                <span className="text-5xl" aria-hidden="true">🔎</span>
                <h3 className="font-heading text-lg font-bold">No results found</h3>
                <p className="text-sm text-text-secondary max-w-sm mx-auto">
                  Standard Unite couldn&apos;t match any items in stock in your selected city. Try checking another category or clearing your query.
                </p>
                <button
                  onClick={() => router.push("/search")}
                  className="px-6 py-2.5 rounded-pill bg-primary text-white text-xs font-bold shadow hover:bg-primary-dark transition"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
                    <ProductCard key={p.id} item={cardItem} onAction={handleAction} />
                  );
                })}
              </div>
            )}

            {/* Pagination Controls */}
            {!loading && totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-6">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => updateFilters({ page: currentPage - 1 })}
                  className="px-4 py-2 rounded-pill border border-border text-xs font-bold text-text-secondary hover:bg-primary-light transition disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs text-text-secondary font-mono">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => updateFilters({ page: currentPage + 1 })}
                  className="px-4 py-2 rounded-pill border border-border text-xs font-bold text-text-secondary hover:bg-primary-light transition disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* STICKY COMPARE TRAY (F1) */}
      {compareCount > 0 && (
        <div className="fixed bottom-6 left-6 z-50 pointer-events-auto animate-slideUp">
          <Link
            href="/compare"
            className="flex items-center gap-2 px-5 py-3 rounded-pill bg-[#2874F0] text-white shadow-lg font-bold text-xs hover:bg-[#1E5FD6] transition"
          >
            <span>⚖️</span>
            <span>Compare Selected ({compareCount}/6)</span>
            <span className="w-2 h-2 rounded-full bg-yellow-300"></span>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="grid min-h-screen place-items-center bg-white">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary-light border-t-primary" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
