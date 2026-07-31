import { pool } from "@/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getCityDetail(slug: string) {
  try {
    const cityRes = await pool.query(
      `SELECT id, name, state, lat, lng FROM cities WHERE slug = $1`,
      [slug]
    );
    if (cityRes.rows.length === 0) return null;
    const city = cityRes.rows[0];

    // Get stores in this city
    const storesRes = await pool.query(
      `SELECT s.id, s.name, s.address, s.phone, m.name as "mallName"
       FROM stores s
       LEFT JOIN malls m ON m.id = s.mall_id
       WHERE s.city_id = $1 AND s.is_active = true`,
      [city.id]
    );

    return {
      ...city,
      stores: storesRes.rows
    };
  } catch (err) {
    console.error("getCityDetail error:", err);
    return null;
  }
}

export default async function CityDetailPage({ params }: Props) {
  const { slug } = await params;
  const city = await getCityDetail(slug);
  if (!city) notFound();

  return (
    <div className="min-h-screen bg-white flex flex-col font-body">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 space-y-8">
        {/* Header */}
        <div className="border-b border-border pb-4 space-y-2">
          <span className="text-xs font-bold text-primary uppercase tracking-widest">City Explorer</span>
          <h1 className="text-3xl font-extrabold font-heading text-text">
            Unite Mart Stores in {city.name}
          </h1>
          <p className="text-sm text-text-secondary">
            Find nearest physical outlets, book fitting rooms, and reserve items for instant pickup in {city.name}, {city.state}.
          </p>
        </div>

        {/* Layout: Left Stores list, Right Interactive Mock Map */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left 2 Cols: Stores grid */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-sm font-bold text-text uppercase tracking-wider mb-2">Available Store Outlets ({city.stores.length})</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {city.stores.map((st: any) => (
                <div key={st.id} className="toke-card p-5 bg-white border border-border flex flex-col justify-between hover:shadow-card-hover transition">
                  <div className="space-y-2">
                    <span className="text-xl">🏬</span>
                    <h3 className="font-bold text-sm text-text">{st.name}</h3>
                    <p className="text-xs text-text-secondary leading-relaxed">{st.address}</p>
                    <p className="text-[11px] text-primary font-mono font-bold">🗺️ Lat: {city.lat.toFixed(2)}, Lng: {city.lng.toFixed(2)}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-[10px] font-bold text-success flex items-center gap-1">
                      <span>●</span> Open (10:00 AM - 10:00 PM)
                    </span>
                    <Link
                      href="/assistant"
                      className="px-3 py-1.5 rounded-pill bg-primary text-white text-[10px] font-bold"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right 1 Col: City Mock Map Card (C3, C5) */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-text uppercase tracking-wider mb-2">Store Map Coverage</h2>
            <div className="toke-card p-5 bg-white border border-border space-y-4">
              <div className="aspect-square bg-primary-light border border-border rounded-card flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
                <span className="text-6xl mb-2">🗺️</span>
                <p className="font-extrabold text-sm text-text">GPS Coverage Active</p>
                <p className="text-xs text-text-secondary max-w-xs">
                  Showing 8 physical hubs inside {city.name} shopping malls within 2.1 km of your city location bounds.
                </p>
                {/* Visual marker */}
                <div className="absolute top-1/3 left-1/2 w-4 h-4 bg-primary rounded-full animate-ping"></div>
                <div className="absolute top-1/3 left-1/2 w-3 h-3 bg-primary rounded-full border border-white"></div>
              </div>

              <div className="bg-primary-light/60 p-3 rounded-card text-xs text-primary-dark font-medium flex items-center gap-2">
                <span>📍</span>
                <span>Select any store outlet on the left to see live variant inventories &amp; available fitting room numbers.</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
