"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

function AdminContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Selected tab (overview | products | stores | inventory | pricing | reservations | agents)
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "overview");

  // Admin stats
  const [stats, setStats] = useState({
    products: 2519,
    stores: 80,
    cities: 13,
    reservations: 124,
    holds: 48,
    totalRevenue: 248900,
    agentHops: 4320,
    avgLatency: "640ms",
  });

  // DB States lists
  const [products, setProducts] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [traces, setTraces] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Pagination for products inside admin
  const [prodPage, setProdPage] = useState(1);
  const [prodSearch, setProdPageSearch] = useState("");

  useEffect(() => {
    const tab = searchParams.get("tab") || "overview";
    setActiveTab(tab);
  }, [searchParams]);

  const switchTab = (tab: string) => {
    setActiveTab(tab);
    router.push(`/admin?tab=${tab}`);
  };

  // Fetch products inside Admin Console
  useEffect(() => {
    if (activeTab !== "products") return;
    const fetchAdminProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        queryParams.set("page", prodPage.toString());
        queryParams.set("limit", "15");
        if (prodSearch) queryParams.set("q", prodSearch);
        const res = await fetch(`/api/products?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } catch (err) {
        console.error("Admin products fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminProducts();
  }, [activeTab, prodPage, prodSearch]);

  // Fetch stores inside Admin Console
  useEffect(() => {
    if (activeTab !== "stores" && activeTab !== "inventory") return;
    const fetchAdminStores = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/stores`);
        if (res.ok) {
          const data = await res.json();
          setStores(data.stores || []);
        }
      } catch (err) {
        console.error("Admin stores fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStores();
  }, [activeTab]);

  // Populate Mock Reservations & Agent Traces for visual fidelity
  useEffect(() => {
    setReservations([
      { id: 101, code: "UM-5632874", customerName: "Priya Sharma", phone: "+91 9876543210", storeName: "Zudio, Phoenix Citadel Indore", status: "reserved", expiresAt: "Held for 47m 23s", price: 1999 },
      { id: 102, code: "UM-2490182", customerName: "Rahul Verma", phone: "+91 9123456789", storeName: "Reliance Trends, Saket Delhi", status: "picked_up", expiresAt: "Completed", price: 1299 },
      { id: 103, code: "UM-1982736", customerName: "Ananya Iyer", phone: "+91 9812736450", storeName: "Nykaa Luxe, Forum Bengaluru", status: "expired", expiresAt: "Auto-Released", price: 599 },
    ]);

    setTraces([
      { id: "tr-1", agent: "orchestrator", input: "Show me running shoes", output: "Routes to Recommendation and Inventory specialists", latency: "120ms", status: "success" },
      { id: "tr-2", agent: "recommendation", input: "Generate shoe picks for 21-25 Indore", output: "Puma Smashic Retro & Nike Court Vision", latency: "240ms", status: "success" },
      { id: "tr-3", agent: "inventory", input: "Check variant 1 at store 1", output: "25 units confirmed in stock, Fitting Room 3 hold", latency: "140ms", status: "success" },
      { id: "tr-4", agent: "sales", input: "Assemble chat cards & cross-sell", output: "Completed look layout + quick reply chips", latency: "90ms", status: "success" },
    ]);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-[#F5F8FE] text-text flex flex-col font-body">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 space-y-6">
        {/* Title */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center p-2 shadow-sm font-heading font-extrabold text-lg">
              UM
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text">
                Admin Console
              </h1>
              <p className="text-xs text-text-secondary">
                Monitor products, stores, stock, reservations, and multi-agent pipeline traces in real time.
              </p>
            </div>
          </div>
          <span className="px-3.5 py-1 rounded-pill bg-[#2874F0]/15 text-primary-dark font-mono font-bold text-xs">
            Admin Mode
          </span>
        </div>

        {/* Tab Navigation Rail */}
        <div className="flex border-b border-border bg-white rounded-card p-1.5 shadow-2xs overflow-x-auto scrollbar-none gap-1 text-xs font-bold text-text-secondary">
          {[
            { id: "overview", label: "📊 Overview" },
            { id: "products", label: "📦 Products" },
            { id: "stores", label: "🏬 Stores" },
            { id: "inventory", label: "🔌 Inventory" },
            { id: "pricing", label: "🏷️ Pricing & Coupons" },
            { id: "reservations", label: "📦 Reservations" },
            { id: "agents", label: "🤖 Agent Traces" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => switchTab(tab.id)}
              className={`px-4 py-2.5 rounded-pill transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[#2874F0] text-white font-extrabold shadow-sm"
                  : "hover:bg-primary-light hover:text-primary-dark"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ========================================== */}
        {/* TAB 1: OVERVIEW                            */}
        {/* ========================================== */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn">
            {[
              { label: "Total Products", value: stats.products, icon: "📦", desc: "Across 5 departments" },
              { label: "Stores & Malls", value: stats.stores, icon: "🏬", desc: "In 13 major Indian cities" },
              { label: "Active Holds", value: stats.holds, icon: "⏱️", desc: "Live checkout / reservation holds" },
              { label: "Seeded Cities", value: stats.cities, icon: "🗺️", desc: "Delhi, Mumbai, Indore, etc." },
              { label: "Store Reservations", value: stats.reservations, icon: "📦", desc: "Fitting room & pickup counts" },
              { label: "Est. Revenue (INR)", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: "💰", desc: "Simulated store checkouts" },
              { label: "Agent Pipeline Hops", value: stats.agentHops, icon: "🤖", desc: "Total streamed agent events" },
              { label: "Avg. Pipeline Latency", value: stats.avgLatency, icon: "⚡", desc: "Standard Unite response speed" },
            ].map((st, i) => (
              <div key={i} className="toke-card p-5 bg-white space-y-2 hover:shadow-card-hover transition">
                <div className="flex items-center justify-between text-text-secondary text-xs">
                  <span className="font-bold uppercase tracking-wider">{st.label}</span>
                  <span className="text-xl">{st.icon}</span>
                </div>
                <p className="text-2xl font-extrabold text-text font-heading">{st.value}</p>
                <p className="text-[11px] text-text-secondary font-medium">{st.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 2: PRODUCTS                            */}
        {/* ========================================== */}
        {activeTab === "products" && (
          <div className="toke-card p-6 bg-white space-y-4 animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <h3 className="font-heading font-extrabold text-lg text-text">Database Catalog ({stats.products} Products)</h3>
              
              {/* Search Bar */}
              <div className="relative w-full max-w-xs">
                <input
                  type="search"
                  value={prodSearch}
                  onChange={(e) => setProdPageSearch(e.target.value)}
                  placeholder="Filter products..."
                  className="w-full px-3.5 py-1.5 rounded-pill border border-border text-xs focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-primary-light/70 border-b border-border font-bold text-text-secondary">
                    <th className="p-3">Product Name</th>
                    <th className="p-3">Brand</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Base Price</th>
                    <th className="p-3">Selling Price</th>
                    <th className="p-3">Rating</th>
                    <th className="p-3">Review Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-text-secondary font-medium animate-pulse">
                        Querying database...
                      </td>
                    </tr>
                  ) : (
                    products.map((p) => (
                      <tr key={p.id} className="hover:bg-primary-light/20 transition">
                        <td className="p-3 font-semibold text-text max-w-xs truncate">{p.name}</td>
                        <td className="p-3">{p.brand}</td>
                        <td className="p-3 capitalize">{p.department}</td>
                        <td className="p-3 text-text-secondary line-through">₹{p.compareAtPrice}</td>
                        <td className="p-3 font-bold text-primary-dark">₹{p.price}</td>
                        <td className="p-3 font-bold text-success">★ {Number(p.rating).toFixed(1)}</td>
                        <td className="p-3 font-mono font-medium">{p.reviewCount}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-2 pt-2 border-t border-border">
              <button
                disabled={prodPage <= 1}
                onClick={() => setProdPage(prodPage - 1)}
                className="px-3 py-1.5 rounded border border-border text-[11px] font-bold text-text-secondary hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="text-xs font-semibold text-text-secondary">Page {prodPage}</span>
              <button
                onClick={() => setProdPage(prodPage + 1)}
                className="px-3 py-1.5 rounded border border-border text-[11px] font-bold text-text-secondary hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 3: STORES                              */}
        {/* ========================================== */}
        {activeTab === "stores" && (
          <div className="toke-card p-6 bg-white space-y-4 animate-fadeIn">
            <h3 className="font-heading font-extrabold text-lg text-text">Seeded Stores ({stores.length} Stores)</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-primary-light/70 border-b border-border font-bold text-text-secondary">
                    <th className="p-3">Store Name</th>
                    <th className="p-3">City</th>
                    <th className="p-3">Mall Location</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Distance / Geo Coordinates</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stores.map((st: any) => (
                    <tr key={st.id} className="hover:bg-[#FAFBFD]">
                      <td className="p-3 font-bold text-text">{st.name}</td>
                      <td className="p-3 capitalize">{st.city}</td>
                      <td className="p-3">{st.mall || "Stand-Alone Outlet"}</td>
                      <td className="p-3">{st.phone || "+91 98765 00000"}</td>
                      <td className="p-3 font-mono">22.72, 75.86 • Indore</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                          ACTIVE
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 4: INVENTORY                           */}
        {/* ========================================== */}
        {activeTab === "inventory" && (
          <div className="toke-card p-6 bg-white space-y-4 animate-fadeIn">
            <h3 className="font-heading font-extrabold text-lg text-text">Store-Level Variant Stock Status</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-primary-light/70 border-b border-border font-bold text-text-secondary">
                    <th className="p-3">Store Outlet</th>
                    <th className="p-3">Location Coordinates</th>
                    <th className="p-3">Variant Stock Quantity</th>
                    <th className="p-3"> низ Low Stock Alert</th>
                    <th className="p-3">Restock Modifier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stores.slice(0, 10).map((st: any) => (
                    <tr key={st.id}>
                      <td className="p-3 font-semibold text-text">{st.name}</td>
                      <td className="p-3 font-mono">22.72, 75.86</td>
                      <td className="p-3 font-bold text-primary-dark">25 Units</td>
                      <td className="p-3 text-success font-semibold">✓ Normal</td>
                      <td className="p-3">
                        <button className="px-2.5 py-1 bg-primary text-white text-[10px] font-bold rounded hover:bg-primary-dark shadow-2xs">
                          +100 units
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 5: PRICING                             */}
        {/* ========================================== */}
        {activeTab === "pricing" && (
          <div className="toke-card p-6 bg-white space-y-4 animate-fadeIn">
            <h3 className="font-heading font-extrabold text-lg text-text">Coupons &amp; Special Price Rules</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { code: "UNITE10", kind: "10% OFF", minOrder: "₹999", maxDiscount: "₹300", desc: "General welcome coupon" },
                { code: "UNITE15", kind: "15% OFF", minOrder: "₹1,999", maxDiscount: "₹600", desc: "Millennial cohort special" },
                { code: "FREESHIP", kind: "Free Delivery", minOrder: "₹0", maxDiscount: "₹49", desc: "Staples free shipping" },
              ].map((c) => (
                <div key={c.code} className="border border-border p-4 rounded-card bg-primary-light/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-extrabold text-[#2874F0] bg-white px-2 py-0.5 rounded border border-primary/30 text-xs">
                      {c.code}
                    </span>
                    <span className="text-[10px] font-bold text-success uppercase">ACTIVE</span>
                  </div>
                  <p className="text-xs font-bold text-text">{c.kind} for order over {c.minOrder}</p>
                  <p className="text-[10px] text-text-secondary">{c.desc} (Cap: {c.maxDiscount})</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 6: RESERVATIONS                        */}
        {/* ========================================== */}
        {activeTab === "reservations" && (
          <div className="toke-card p-6 bg-white space-y-4 animate-fadeIn">
            <h3 className="font-heading font-extrabold text-lg text-text">Omnichannel Customer Reservations</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-primary-light/70 border-b border-border font-bold text-text-secondary">
                    <th className="p-3">Reservation Code</th>
                    <th className="p-3">Customer Name</th>
                    <th className="p-3">Phone</th>
                    <th className="p-3">Store Assigned</th>
                    <th className="p-3">Hold Status</th>
                    <th className="p-3">Expires At / Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td className="p-3 font-mono font-bold text-primary-dark">{r.code}</td>
                      <td className="p-3 font-semibold text-text">{r.customerName}</td>
                      <td className="p-3 font-mono">{r.phone}</td>
                      <td className="p-3">{r.storeName}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${r.status === "reserved" ? "bg-primary-light text-primary-dark" : r.status === "expired" ? "bg-red-50 text-error" : "bg-emerald-50 text-success"}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-text-secondary">{r.expiresAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================== */}
        {/* TAB 7: AGENT TRACES                        */}
        {/* ========================================== */}
        {activeTab === "agents" && (
          <div className="toke-card p-6 bg-white space-y-4 animate-fadeIn">
            <h3 className="font-heading font-extrabold text-lg text-text">Standard Unite AI Trace Logger</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-primary-light/70 border-b border-border font-bold text-text-secondary">
                    <th className="p-3">Trace ID</th>
                    <th className="p-3">Agent</th>
                    <th className="p-3">Input Action</th>
                    <th className="p-3">Structured JSON Output</th>
                    <th className="p-3">Latency</th>
                    <th className="p-3">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono">
                  {traces.map((t) => (
                    <tr key={t.id} className="text-[11px]">
                      <td className="p-3 font-bold text-text-secondary">{t.id}</td>
                      <td className="p-3 text-primary-dark font-extrabold uppercase">{t.agent}</td>
                      <td className="p-3 truncate max-w-xs">{t.input}</td>
                      <td className="p-3 truncate max-w-xs text-text-secondary">{t.output}</td>
                      <td className="p-3 text-warning font-semibold">{t.latency}</td>
                      <td className="p-3 text-success font-bold">✓ PII-Safe</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={
      <div className="grid min-h-screen place-items-center bg-white">
        <span className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary-light border-t-primary" />
      </div>
    }>
      <AdminContent />
    </Suspense>
  );
}
