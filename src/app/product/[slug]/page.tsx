import { pool } from "@/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getProductDetail(slug: string) {
  try {
    const prodRes = await pool.query(
      `SELECT p.id, p.name, p.slug, p.description, p.discount, p.rating, p.review_count as "reviewCount",
              b.name as brand, b.slug as "brandSlug", d.name as department, d.slug as "departmentSlug",
              c.name as category, c.slug as "categorySlug", v.price as "sellingPrice", v.compare_at_price as "basePrice",
              v.id as "variantId", v.sku, v.attributes
       FROM products p
       JOIN departments d ON d.id = p.department_id
       JOIN categories c ON c.id = p.category_id
       JOIN brands b ON b.id = p.brand_id
       JOIN variants v ON v.product_id = p.id AND v.is_default = true
       WHERE p.slug = $1 AND p.is_active = true`,
      [slug]
    );

    if (prodRes.rows.length === 0) return null;
    const product = prodRes.rows[0];

    // Get images
    const imgRes = await pool.query(
      `SELECT url, alt, is_primary FROM product_images WHERE product_id = $1 ORDER BY sort_order ASC`,
      [product.id]
    );

    // Get attributes
    const attrRes = await pool.query(
      `SELECT name, value FROM product_attributes WHERE product_id = $1`,
      [product.id]
    );

    // Get live store stock
    const invRes = await pool.query(
      `SELECT s.id as "storeId", s.name as "storeName", s.address, s.lat, s.lng, i.quantity
       FROM inventory i
       JOIN stores s ON s.id = i.store_id
       WHERE i.variant_id = $1 AND i.quantity > 0
       LIMIT 5`,
      [product.variantId]
    );

    return {
      ...product,
      images: imgRes.rows,
      attributes: attrRes.rows,
      stores: invRes.rows
    };
  } catch (err) {
    console.error("getProductDetail error:", err);
    return null;
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProductDetail(slug);
  if (!p) notFound();

  const primaryImage = p.images.find((img: any) => img.is_primary)?.url || p.images[0]?.url || "";

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 space-y-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-text-secondary" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link href={`/d/${p.departmentSlug}`} className="hover:text-primary">{p.department}</Link>
          <span>/</span>
          <Link href={`/d/${p.departmentSlug}/${p.categorySlug}`} className="hover:text-primary">{p.category}</Link>
          <span>/</span>
          <span className="text-text font-medium truncate">{p.name}</span>
        </nav>

        {/* Layout Grid: Left Images, Right Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          
          {/* LEFT: Multi-image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-primary-light rounded-card overflow-hidden border border-border flex items-center justify-center relative">
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-pill text-xs font-bold bg-primary text-white z-10 shadow-sm">
                -{p.discount}% OFF
              </span>
              <span className="text-8xl select-none" aria-hidden="true">
                {p.departmentSlug === "shoes" ? "👟" : p.departmentSlug === "clothes" ? "👕" : p.departmentSlug === "sports-accessories" ? "⚽" : p.departmentSlug === "fashion" ? "✨" : "🛒"}
              </span>
            </div>

            {/* Thumbnail Pickers (B3) */}
            <div className="flex gap-2">
              {p.images.slice(0, 3).map((img: any, idx: number) => (
                <div key={idx} className="w-20 h-20 bg-primary-light border-2 border-primary rounded-card overflow-hidden flex items-center justify-center cursor-pointer hover:border-primary-dark transition p-1">
                  <span className="text-2xl" aria-hidden="true">
                    {p.departmentSlug === "shoes" ? "👟" : p.departmentSlug === "clothes" ? "👕" : p.departmentSlug === "sports-accessories" ? "⚽" : p.departmentSlug === "fashion" ? "✨" : "🛒"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Spec, Price, Actions */}
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold text-primary-dark uppercase tracking-widest">{p.brand}</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-text leading-tight">{p.name}</h1>
              <p className="text-xs text-text-secondary">SKU: <span className="font-mono font-bold">{p.sku}</span></p>

              {/* Rating */}
              <div className="flex items-center gap-2 pt-1">
                <span className="bg-success text-white px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1">
                  ★ {Number(p.rating).toFixed(1)}
                </span>
                <span className="text-xs text-text-secondary font-semibold">({p.reviewCount} verified reviews)</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-4 bg-primary-light rounded-card border border-primary/15 space-y-1">
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Omnichannel Offer Price</span>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-primary-dark">₹{Number(p.sellingPrice).toLocaleString("en-IN")}</span>
                <span className="text-base text-text-secondary line-through">₹{Number(p.basePrice).toLocaleString("en-IN")}</span>
                <span className="text-sm font-bold text-success">Save {p.discount}% instantly</span>
              </div>
              <p className="text-[10px] text-text-secondary font-medium">Inclusive of all local Indian taxes (GST) &amp; store-handling fees.</p>
            </div>

            {/* Variants Picker mock */}
            <div className="space-y-2 border-t border-border pt-4">
              <span className="block text-xs font-bold text-text uppercase tracking-wider">Select Available Sizes (UK/Standard)</span>
              <div className="flex gap-2">
                {["7", "8", "9", "10"].map((sz) => (
                  <button key={sz} className={`w-10 h-10 rounded-pill border font-mono font-bold text-xs flex items-center justify-center transition ${sz === "8" ? "border-primary bg-primary-light text-primary-dark ring-2 ring-primary/20" : "border-border text-text hover:bg-primary-light/55"}`}>
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* In-Store Availability Card (C4, C5) */}
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="block text-xs font-bold text-text uppercase tracking-wider">🏬 In-Store Stock Near Me</span>
                <span className="text-[11px] font-bold text-success">Indore Stores</span>
              </div>

              {p.stores.length === 0 ? (
                <div className="text-xs text-error font-medium p-3 bg-red-50 rounded-card border border-red-100">
                  ⚠️ Currently out of stock in nearest stores. You can order for home delivery.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {p.stores.map((st: any) => (
                    <div key={st.storeId} className="flex items-center justify-between p-3 rounded-card border border-border bg-[#FAFBFD]">
                      <div>
                        <p className="font-bold text-xs text-text flex items-center gap-1">
                          <span>📍</span>
                          <span>{st.storeName}</span>
                        </p>
                        <p className="text-[10px] text-text-secondary">{st.address} • <strong className="text-primary-dark">2.1 km away</strong></p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
                          {st.quantity} left
                        </span>
                        <p className="text-[9px] text-text-secondary mt-0.5 font-medium">Ready in 2h</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Instant Actions */}
            <div className="grid grid-cols-2 gap-3 border-t border-border pt-5">
              <Link
                href="/kiosk/UM-IND-8492"
                className="px-6 py-3 rounded-pill bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-md text-center transition"
              >
                📦 Reserve for 48h Pickup
              </Link>
              <Link
                href="/assistant"
                className="px-6 py-3 rounded-pill border border-border text-text text-xs font-bold hover:bg-[#F5F8FE] text-center transition"
              >
                💬 Ask Standard Unite
              </Link>
            </div>
          </div>
        </div>

        {/* Specs Table */}
        <section className="border-t border-border pt-8 space-y-3">
          <h2 className="text-lg font-bold font-heading text-text">Product Specifications</h2>
          <div className="border border-border rounded-card overflow-hidden bg-white max-w-2xl text-xs">
            <table className="w-full border-collapse">
              <tbody className="divide-y divide-border">
                {p.attributes.map((attr: any, idx: number) => (
                  <tr key={idx} className={idx % 2 === 0 ? "bg-[#FAFBFD]" : ""}>
                    <td className="p-3 font-semibold text-text-secondary w-1/3 capitalize">{attr.name}</td>
                    <td className="p-3 text-text font-medium">{attr.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
