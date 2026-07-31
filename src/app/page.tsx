import Link from "next/link";
import SiteHeader from "@/components/site-header";
import ReturnToAppBanner from "@/components/return-to-app-banner";
import AskAiPill from "@/components/ask-ai-pill";
import Logo from "@/components/brand/logo";
import { pool } from "@/db";

interface ProductRow {
  id: number;
  name: string;
  slug: string;
  brand: string;
  department: string;
  category: string;
  price: number;
  compareAtPrice: number;
  discount: number;
  rating: number;
  reviewCount: number;
  imageUrl: string | null;
  storeName: string | null;
}

export const dynamic = "force-dynamic";

async function getHomeProducts(): Promise<{ trending: ProductRow[]; bestSellers: ProductRow[]; recommended: ProductRow[] }> {
  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.name, p.slug, b.name as brand, d.slug as department, c.name as category,
              v.price, v.compare_at_price as "compareAtPrice", p.discount, p.rating, p.review_count as "reviewCount",
              (SELECT pi.url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary LIMIT 1) as "imageUrl",
              'Zudio, Phoenix Citadel Indore' as "storeName"
       FROM products p
       JOIN departments d ON d.id = p.department_id
       JOIN categories c ON c.id = p.category_id
       JOIN brands b ON b.id = p.brand_id
       JOIN variants v ON v.product_id = p.id AND v.is_default
       WHERE p.is_active = true
       ORDER BY p.id ASC
       LIMIT 16`
    );

    const trending = rows.slice(0, 4);
    const bestSellers = rows.slice(4, 8);
    const recommended = rows.slice(8, 12);
    return { trending, bestSellers, recommended };
  } catch (err) {
    console.error("Home query error:", err);
    return { trending: [], bestSellers: [], recommended: [] };
  }
}

export default async function HomePage() {
  const { trending, bestSellers, recommended } = await getHomeProducts();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Return from WhatsApp / Telegram Banner */}
      <ReturnToAppBanner initialActive={false} />

      {/* Sticky Header with City Selector & Search */}
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 space-y-10">
        {/* Seasonal Indian Retail Hero Banner */}
        <section className="relative rounded-card overflow-hidden bg-gradient-to-br from-[#2874F0] via-[#1E5FD6] to-[#0A3D91] text-white p-6 sm:p-10 shadow-[0_4px_20px_rgba(40,116,240,0.2)]">
          <div className="max-w-2xl relative z-10 space-y-4">
            <span className="inline-block px-3 py-1 rounded-pill bg-white/20 text-xs font-bold uppercase tracking-wider text-yellow-300 backdrop-blur-sm">
              🇮🇳 India Omnichannel Retail Special
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-heading leading-tight">
              Festive &amp; Wedding Season Styles, Sized For You
            </h1>
            <p className="text-sm sm:text-base text-primary-light/90 max-w-xl">
              Shop Grocery, Clothes, Sports &amp; Shoes in <strong>Indore</strong> and 12 Indian cities.
              Reserve online for 48-hr store pickup or try on in a private fitting room!
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/assistant"
                className="px-6 py-2.5 rounded-pill bg-white text-primary-dark font-bold text-sm hover:bg-primary-light shadow-md transition"
              >
                🤖 Get Look Suggestions from Standard Unite
              </Link>
              <Link
                href="/stores"
                className="px-6 py-2.5 rounded-pill border border-white/40 text-white font-semibold text-sm hover:bg-white/10 transition"
              >
                🏬 Find Nearest Store (2.1 km)
              </Link>
            </div>
          </div>
          {/* Decorative badge */}
          <div className="absolute right-4 bottom-4 sm:right-10 sm:bottom-10 opacity-15 sm:opacity-25 pointer-events-none">
            <Logo variant="icon" width={180} height={180} />
          </div>
        </section>

        {/* SECTION 1: Trending Now */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-text flex items-center gap-2">
                <span>🔥</span> Trending Now in Indore
              </h2>
              <p className="text-xs text-text-secondary">Most sought after styles and essentials today</p>
            </div>
            <Link href="/search?sort=trending" className="text-xs font-semibold text-primary hover:underline">
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trending.map((p) => (
              <ProductCardItem key={p.id} product={p} badge="Trending" />
            ))}
          </div>
        </section>

        {/* AI Assistant Callout Box - Flipkart styled */}
        <section className="rounded-card border-2 border-dashed border-primary bg-primary-light p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center p-2 flex-shrink-0">
              <Logo variant="icon" width={40} height={40} />
            </div>
            <div>
              <h3 className="text-lg font-bold font-heading text-text">
                Not sure what to wear for date night or Diwali?
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary">
                Tell <strong>Standard Unite</strong> your occasion and budget. It builds complete outfits and checks stock within 2.1 km!
              </p>
            </div>
          </div>
          <Link
            href="/assistant"
            className="px-6 py-3 rounded-pill bg-primary hover:bg-primary-dark text-white text-xs font-bold whitespace-nowrap shadow-sm transition"
          >
            Chat with Standard Unite →
          </Link>
        </section>

        {/* SECTION 2: Best Sellers */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-text flex items-center gap-2">
                <span>⭐</span> Best Sellers
              </h2>
              <p className="text-xs text-text-secondary">Highest rated with verified customer reviews</p>
            </div>
            <Link href="/search?sort=bestseller" className="text-xs font-semibold text-primary hover:underline">
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {bestSellers.map((p) => (
              <ProductCardItem key={p.id} product={p} badge="Best Seller" />
            ))}
          </div>
        </section>

        {/* SECTION 3: Recommended for You by Standard Unite */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-heading text-text flex items-center gap-2">
                <span>🎯</span> Recommended for You by Standard Unite
              </h2>
              <p className="text-xs text-text-secondary">Based on your age cohort (21-25) &amp; smart-casual style in Indore</p>
            </div>
            <Link href="/wardrobe" className="text-xs font-semibold text-primary hover:underline">
              Your Wardrobe Capsule →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommended.map((p) => (
              <ProductCardItem key={p.id} product={p} badge="AI Pick" />
            ))}
          </div>
        </section>
      </main>

      {/* Floating AI Assistant Pill */}
      <AskAiPill />

      {/* Footer */}
      <footer className="mt-16 border-t border-border bg-[#F5F8FE] py-10 text-xs text-text-secondary">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-2">
            <Logo variant="full" width={140} height={38} />
            <p className="text-text-secondary pt-2">
              India&apos;s premier omnichannel marketplace. Reserve online, try in store, shop with AI guidance.
            </p>
            <p className="text-[11px] text-text-secondary">Available across 13 Indian cities.</p>
          </div>
          <div>
            <h4 className="font-bold text-text mb-3">Departments</h4>
            <ul className="space-y-1.5">
              <li><Link href="/d/grocery" className="hover:text-primary">Grocery &amp; Staples</Link></li>
              <li><Link href="/d/clothes" className="hover:text-primary">Clothes &amp; Ethnic</Link></li>
              <li><Link href="/d/sports-accessories" className="hover:text-primary">Sports Accessories</Link></li>
              <li><Link href="/d/shoes" className="hover:text-primary">Shoes &amp; Sneakers</Link></li>
              <li><Link href="/d/fashion" className="hover:text-primary">Fashion &amp; Skincare</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-text mb-3">Omnichannel Services</h4>
            <ul className="space-y-1.5">
              <li><Link href="/assistant" className="hover:text-primary">Standard Unite AI Assistant</Link></li>
              <li><Link href="/stores" className="hover:text-primary">Fitting Room Bookings</Link></li>
              <li><Link href="/compare" className="hover:text-primary">Product Comparison</Link></li>
              <li><Link href="/kiosk/UM-IND-8492" className="hover:text-primary">In-Store Kiosk Demo</Link></li>
              <li><Link href="/connect/whatsapp" className="hover:text-primary">WhatsApp Assistant</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-text mb-3">Customer Support</h4>
            <ul className="space-y-1.5">
              <li><Link href="/profile" className="hover:text-primary">Your Account &amp; Consent</Link></li>
              <li><Link href="/wardrobe" className="hover:text-primary">Capsule Wardrobe</Link></li>
              <li><Link href="/checkout" className="hover:text-primary">Track Order</Link></li>
              <li className="text-primary-dark font-medium">Store Associate Helpline: 1800-UNITE-IN</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-8 pt-6 border-t border-border/60 text-center text-[11px]">
          © {new Date().getFullYear()} Unite Mart Retail Pvt. Ltd. All rights reserved. Built with pride in India.
        </div>
      </footer>
    </div>
  );
}

function ProductCardItem({ product, badge }: { product: ProductRow; badge?: string }) {
  return (
    <article className="toke-card p-3 flex flex-col justify-between hover:shadow-card-hover transition group">
      <div>
        {/* Image Box */}
        <div className="relative aspect-square rounded-card overflow-hidden bg-primary-light flex items-center justify-center mb-3">
          {badge && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-pill text-[10px] font-bold bg-primary text-white z-10 shadow-sm">
              {badge}
            </span>
          )}
          <span className="text-5xl group-hover:scale-110 transition duration-300">
            {product.department === "shoes" ? "👟" : product.department === "clothes" ? "👕" : product.department === "sports-accessories" ? "⚽" : product.department === "fashion" ? "✨" : "🛒"}
          </span>
          {product.discount > 0 && (
            <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-success text-white text-[10px] font-bold">
              {product.discount}% OFF
            </span>
          )}
        </div>

        {/* Details */}
        <p className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">{product.brand}</p>
        <Link href={`/product/${product.slug}`} className="font-semibold text-xs text-text hover:text-primary line-clamp-2 mt-0.5">
          {product.name}
        </Link>

        <div className="flex items-center gap-1.5 mt-1.5">
          <span className="text-sm font-bold text-text">₹{product.price.toLocaleString("en-IN")}</span>
          {product.compareAtPrice > product.price && (
            <span className="text-xs text-text-secondary line-through">₹{product.compareAtPrice.toLocaleString("en-IN")}</span>
          )}
        </div>

        <div className="text-[11px] text-text-secondary flex items-center gap-1 mt-1">
          <span className="text-yellow-500 font-bold">★ {product.rating}</span>
          <span>({product.reviewCount})</span>
        </div>

        {/* Store distance */}
        <div className="mt-2 text-[11px] text-primary-dark font-medium bg-primary-light/60 px-2 py-1 rounded flex items-center gap-1">
          <span>📍</span>
          <span className="truncate">{product.storeName || "Available in Indore"} — 2.1 km</span>
        </div>
      </div>

      {/* Buttons */}
      <div className="grid grid-cols-2 gap-1.5 mt-3 pt-2 border-t border-border/50">
        <Link
          href={`/checkout?add=${product.id}`}
          className="px-2 py-1.5 text-center text-xs font-semibold rounded-pill bg-primary text-white hover:bg-primary-dark transition"
        >
          Add to Cart
        </Link>
        <Link
          href={`/assistant?product=${product.id}`}
          className="px-2 py-1.5 text-center text-xs font-medium rounded-pill border border-border text-text hover:bg-primary-light transition"
        >
          Ask AI 💬
        </Link>
      </div>
    </article>
  );
}
