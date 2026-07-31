import { pool } from "@/db";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export const dynamic = "force-dynamic";

async function getFeaturedCities() {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, slug, state, lat, lng, is_featured as "isFeatured"
       FROM cities
       ORDER BY name ASC`
    );
    return rows;
  } catch (err) {
    console.error("getFeaturedCities error:", err);
    return [];
  }
}

export default async function StoresPage() {
  const cities = await getFeaturedCities();

  return (
    <div className="min-h-screen bg-[#F5F8FE] text-text flex flex-col font-body">
      <SiteHeader />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-12 space-y-8">
        {/* Title block */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-primary-light mx-auto flex items-center justify-center p-2 mb-2 shadow-2xs">
            <Logo variant="icon" width={32} height={32} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-text">
            Omnichannel Store Locator
          </h1>
          <p className="text-sm text-text-secondary max-w-xl mx-auto">
            We are live across 13 major Indian cities. Select your city to explore stores, check in-store stock, reserve items, and book fitting rooms.
          </p>
        </div>

        {/* City Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 pt-4">
          {cities.map((c) => (
            <Link
              key={c.id}
              href={`/city/${c.slug}`}
              className="toke-card p-5 bg-white border border-border text-center hover:border-primary hover:shadow-card-hover transition group flex flex-col justify-between"
            >
              <div className="space-y-1">
                <span className="text-3xl" aria-hidden="true">📍</span>
                <h3 className="font-bold text-sm text-text group-hover:text-primary transition">{c.name}</h3>
                <p className="text-[10px] text-text-secondary font-medium">{c.state}</p>
              </div>

              <div className="mt-4 pt-2 border-t border-border flex items-center justify-center text-[10px] font-bold text-primary">
                <span>Explore City →</span>
              </div>
            </Link>
          ))}
        </div>

        {/* Informational banner */}
        <div className="rounded-card bg-primary-light/50 border border-primary/20 p-6 text-center text-text-secondary note-box max-w-2xl mx-auto">
          🛒 <strong>Reserve &amp; Try</strong> holds are kept active for 48 hours. Scan your booking pass QR code at any in-store terminal.
        </div>
      </main>
    </div>
  );
}
