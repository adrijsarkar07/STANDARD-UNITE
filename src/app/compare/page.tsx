"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

interface CompareProduct {
  id: number;
  name: string;
  brand: string;
  department: string;
  price: number;
  compareAtPrice: number;
  discount: number;
  rating: number;
  reviews: number;
  isRecommended: boolean;
  recommendedReason: string;
  reviewQuote: string;
  specs: Record<string, string>;
}

const DEPARTMENT_SAMPLES: Record<string, CompareProduct[]> = {
  shoes: [
    {
      id: 1,
      name: "Puma Smashic Retro Unisex Sneakers",
      brand: "Puma",
      department: "Shoes",
      price: 1999,
      compareAtPrice: 3999,
      discount: 50,
      rating: 4.6,
      reviews: 1420,
      isRecommended: true,
      recommendedReason: "Best overall for SoftFoam+ cushioning, everyday comfort & 50% discount value in Indore.",
      reviewQuote: "“Super comfy for full-day office wear and looks premium with chinos!”",
      specs: {
        bestFor: "Daily casual, office, cafe dates",
        cushioning: "SoftFoam+ Dual Density (Plush)",
        fit: "Regular / True to size",
        material: "Synthetic Leather & Suede",
        stock: "In Stock (25 units)",
        store: "Zudio, Phoenix Citadel Indore",
        distance: "2.1 km",
        pickupEta: "Ready in 2 hours",
        deliveryEta: "Tomorrow by 2 PM",
      },
    },
    {
      id: 2,
      name: "Nike Court Vision Low Next Nature",
      brand: "Nike",
      department: "Shoes",
      price: 3995,
      compareAtPrice: 5695,
      discount: 30,
      rating: 4.8,
      reviews: 2890,
      isRecommended: false,
      recommendedReason: "Iconic streetwear look with high ankle stability.",
      reviewQuote: "“Crisp white retro look, perfect support and very easy to keep clean.”",
      specs: {
        bestFor: "Streetwear, weekend outings, dates",
        cushioning: "Classic Cupsole EVA (Firm)",
        fit: "Snug Athletic Fit",
        material: "Eco-synthetic Leather",
        stock: "In Stock (18 units)",
        store: "Zudio, Phoenix Citadel Indore",
        distance: "2.1 km",
        pickupEta: "Ready in 2 hours",
        deliveryEta: "Tomorrow by 2 PM",
      },
    },
  ],
  clothes: [
    {
      id: 10,
      name: "Zudio Waffle Knit Oversized Tee",
      brand: "Zudio",
      department: "Clothes",
      price: 499,
      compareAtPrice: 699,
      discount: 28,
      rating: 4.5,
      reviews: 4320,
      isRecommended: true,
      recommendedReason: "Incredible value heavyweight waffle knit cotton drape.",
      reviewQuote: "“Quality is unbelievable for ₹499. Super soft dropsholder look!”",
      specs: {
        bestFor: "Casual hanging, college, cafe dates",
        fabric: "100% Breathable Twill Cotton",
        fit: "Oversized Drop-shoulder",
        washCare: "Machine wash cold with similar colors",
        stock: "In Stock (40 units)",
        store: "Zudio, Phoenix Citadel Indore",
        distance: "2.1 km",
        pickupEta: "Ready in 2 hours",
        deliveryEta: "Tomorrow by 1 PM",
      },
    },
    {
      id: 11,
      name: "Netplay Pure Linen Mandarin Shirt",
      brand: "Reliance Trends",
      department: "Clothes",
      price: 999,
      compareAtPrice: 1999,
      discount: 50,
      rating: 4.6,
      reviews: 1780,
      isRecommended: false,
      recommendedReason: "Premium 100% linen collar design for hot summer first dates.",
      reviewQuote: "“Mandarin collar looks so smart. Completely light and airy!”",
      specs: {
        bestFor: "Brunch, semi-formal summer outings",
        fabric: "100% French Linen Blend",
        fit: "Smart Slim Fit",
        washCare: "Gentle hand wash separate",
        stock: "In Stock (15 units)",
        store: "Reliance Trends, Saket Delhi",
        distance: "2.1 km",
        pickupEta: "Ready in 2 hours",
        deliveryEta: "Tomorrow by 2 PM",
      },
    },
  ],
  grocery: [
    {
      id: 20,
      name: "Amul High Protein Buttermilk Pack",
      brand: "Amul",
      department: "Grocery",
      price: 150,
      compareAtPrice: 180,
      discount: 16,
      rating: 4.7,
      reviews: 3400,
      isRecommended: true,
      recommendedReason: "15g protein buttermilk pack ideal for post-workout hydration.",
      reviewQuote: "“Excellent high-protein summer cooler. Extremely fresh pack!”",
      specs: {
        bestFor: "Healthy diet, weight management",
        weight: "200ml Pack of 6",
        organic: "Seeded Natural Dairy",
        shelfLife: "9 Months from packaging",
        stock: "In Stock (50 units)",
        store: "Big Bazaar, Phoenix Citadel",
        distance: "2.1 km",
        pickupEta: "Ready in 2 hours",
        deliveryEta: "Same-day by 6 PM",
      },
    },
    {
      id: 21,
      name: "Tata Sampann Unpolished Toor Dal",
      brand: "Tata Swach",
      department: "Grocery",
      price: 175,
      compareAtPrice: 210,
      discount: 16,
      rating: 4.8,
      reviews: 8900,
      isRecommended: false,
      recommendedReason: "100% unpolished aroma-locked pulses for wholesome daily dal.",
      reviewQuote: "“Cooks faster than regular polished dal, natural earthy sweet taste.”",
      specs: {
        bestFor: "Daily high-protein dal, Sambhar",
        weight: "1 kg fresh packet",
        organic: "Unpolished Organic Standard",
        shelfLife: "12 Months from packaging",
        stock: "In Stock (65 units)",
        store: "Big Bazaar, Phoenix Citadel",
        distance: "2.1 km",
        pickupEta: "Ready in 2 hours",
        deliveryEta: "Same-day by 6 PM",
      },
    },
  ],
  sports: [
    {
      id: 30,
      name: "FLX English Willow Cricket Bat Master",
      brand: "Decathlon",
      department: "Sports Accessories",
      price: 4999,
      compareAtPrice: 6999,
      discount: 28,
      rating: 4.7,
      reviews: 890,
      isRecommended: true,
      recommendedReason: "Grade-2 English willow with highly balanced pick-up for leather ball tournaments.",
      reviewQuote: "“Punches effortlessly! Very lightweight, huge sweet spot.”",
      specs: {
        bestFor: "Club tournaments, leather play",
        material: "Grade 2 English Willow",
        dimensions: "Standard Full Size (Short Handle)",
        warranty: "1 Year Manufacturer Warranty",
        stock: "In Stock (8 units)",
        store: "Decathlon, Phoenix Citadel",
        distance: "2.1 km",
        pickupEta: "Ready in 2 hours",
        deliveryEta: "Tomorrow by 11 AM",
      },
    },
    {
      id: 31,
      name: "Domyos Hex Dumbbell Set 5kg x 2",
      brand: "Decathlon",
      department: "Sports Accessories",
      price: 1799,
      compareAtPrice: 2499,
      discount: 28,
      rating: 4.8,
      reviews: 3100,
      isRecommended: false,
      recommendedReason: "Rubber-coated hex design to protect home marble floors.",
      reviewQuote: "“Ergonomic steel grip, hex shape doesn't roll away on tiles.”",
      specs: {
        bestFor: "Home gym, strength training",
        material: "Cast Iron + Anti-roll Rubber",
        dimensions: "12cm x 15cm",
        warranty: "6 Months Warranty",
        stock: "In Stock (12 units)",
        store: "Decathlon, Phoenix Citadel",
        distance: "2.1 km",
        pickupEta: "Ready in 2 hours",
        deliveryEta: "Tomorrow by 2 PM",
      },
    },
  ],
};

export default function ComparePage() {
  const [selectedDept, setSelectedDept] = useState("shoes");
  const [removedIds, setRemovedIds] = useState<number[]>([]);
  const [shareCopied, setShareCopied] = useState(false);

  // Derive compared items during render to maintain pure declarative React flow
  const items = (DEPARTMENT_SAMPLES[selectedDept] || []).filter(
    (item) => !removedIds.includes(item.id)
  );

  const removeItem = (id: number) => {
    setRemovedIds((prev) => [...prev, id]);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2500);
  };

  const getDepartmentSpecs = () => {
    if (selectedDept === "grocery") {
      return [
        { key: "bestFor", label: "Best For" },
        { key: "weight", label: "Weight/Pack Size" },
        { key: "organic", label: "Organic Status" },
        { key: "shelfLife", label: "Shelf Life" },
      ];
    } else if (selectedDept === "clothes") {
      return [
        { key: "bestFor", label: "Best For" },
        { key: "fabric", label: "Fabric Type" },
        { key: "fit", label: "Fit Type" },
        { key: "washCare", label: "Wash Care" },
      ];
    } else if (selectedDept === "sports") {
      return [
        { key: "bestFor", label: "Best For" },
        { key: "material", label: "Material Composition" },
        { key: "dimensions", label: "Dimensions" },
        { key: "warranty", label: "Warranty" },
      ];
    } else {
      return [
        { key: "bestFor", label: "Best For" },
        { key: "cushioning", label: "Cushioning Spec" },
        { key: "fit", label: "Fit & Sizing" },
        { key: "material", label: "Material" },
      ];
    }
  };

  return (
    <div className="min-h-screen bg-white text-text flex flex-col font-body">
      <SiteHeader />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 space-y-6">
        {/* Page Header with Department Selector Tab (F3) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text">
                Compare Products
              </h1>
              <span className="px-3 py-1 rounded-pill bg-primary-light text-primary-dark font-bold text-xs capitalize">
                {selectedDept} — comparing {items.length} of 6 max
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              Select a section below to demo department-specific spec grids (Shoes, Clothes, Grocery, Sports).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="px-4 py-2 rounded-pill border border-border text-xs font-semibold text-text hover:bg-primary-light transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>🔗</span>
              <span>{shareCopied ? "Link Copied!" : "Share Comparison"}</span>
            </button>
            <Link
              href="/assistant"
              className="px-4 py-2 rounded-pill bg-primary text-white text-xs font-bold hover:bg-primary-dark transition shadow-sm"
            >
              Ask AI to Pick 🤖
            </Link>
          </div>
        </div>

        {/* Dynamic Department Selection Bar (F3) */}
        <div className="flex bg-slate-50 p-1.5 rounded-card border border-border gap-1 overflow-x-auto">
          {[
            { id: "shoes", label: "👟 Shoes Spec Grid" },
            { id: "clothes", label: "👕 Clothes Spec Grid" },
            { id: "grocery", label: "🛒 Grocery Spec Grid" },
            { id: "sports", label: "⚽ Sports Accessories" },
          ].map((d) => (
            <button
              key={d.id}
              onClick={() => {
                setSelectedDept(d.id);
                setRemovedIds([]); // Reset removals on category swap
              }}
              className={`px-4 py-2 rounded-pill text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                selectedDept === d.id ? "bg-primary text-white shadow-sm" : "text-text-secondary hover:text-text"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* Side-by-Side Comparison Table (Horizontal Scroll on Mobile) */}
        <div className="overflow-x-auto border border-border rounded-2xl shadow-sm bg-white">
          <table className="w-full border-collapse text-left text-xs min-w-[700px]">
            {/* Table Header with Product Cards */}
            <thead>
              <tr className="border-b border-border bg-[#FAFBFD]">
                <th className="p-4 w-48 font-bold text-text-secondary uppercase text-[11px] align-top">
                  Product Details
                </th>
                {items.map((prod) => (
                  <th key={prod.id} className="p-4 w-64 align-top font-normal border-l border-border relative">
                    {/* Recommended Badge on Top Pick */}
                    {prod.isRecommended && (
                      <span className="inline-block mb-2 px-2.5 py-1 rounded-pill bg-primary text-white font-extrabold text-[10px] uppercase tracking-wider shadow-sm animate-pulse">
                        ★ Recommended Pick
                      </span>
                    )}

                    <div className="space-y-2">
                      <div className="aspect-video bg-primary-light rounded-card flex items-center justify-center text-4xl mb-2 select-none">
                        {selectedDept === "shoes" ? "👟" : selectedDept === "clothes" ? "👕" : selectedDept === "grocery" ? "🥛" : "⚽"}
                      </div>

                      <span className="text-[10px] font-bold text-text-secondary uppercase">{prod.brand}</span>
                      <h3 className="font-bold text-xs text-text line-clamp-2">{prod.name}</h3>

                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-text">₹{prod.price.toLocaleString("en-IN")}</span>
                        <span className="text-text-secondary line-through text-[11px]">₹{prod.compareAtPrice.toLocaleString("en-IN")}</span>
                        <span className="text-success font-bold text-[11px]">{prod.discount}% off</span>
                      </div>

                      <div className="text-xs text-yellow-500 font-bold">
                        ★ {prod.rating} <span className="text-text-secondary font-normal">({prod.reviews})</span>
                      </div>

                      {/* Customer Review Quote */}
                      <p className="text-[11px] text-text-secondary italic bg-[#F5F8FE] p-2 rounded border border-border/60 leading-relaxed">
                        {prod.reviewQuote}
                      </p>

                      {/* Card Action Buttons */}
                      <div className="space-y-1.5 pt-2">
                        <Link
                          href={`/checkout?add=${prod.id}`}
                          className="w-full block text-center py-1.5 bg-primary text-white font-bold rounded-pill text-xs hover:bg-primary-dark"
                        >
                          Add to Cart
                        </Link>
                        <div className="grid grid-cols-2 gap-1 text-[10px]">
                          <Link
                            href="/kiosk/UM-IND-8492"
                            className="py-1 text-center border border-primary text-primary-dark rounded-pill font-semibold hover:bg-primary-light"
                          >
                            Reserve
                          </Link>
                          <button
                            onClick={() => removeItem(prod.id)}
                            className="py-1 text-center border border-border text-error rounded-pill hover:bg-red-50 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </th>
                ))}
                {items.length === 0 && (
                  <th className="p-8 text-center text-text-secondary" colSpan={3}>
                    No items added. Compare from the catalog listings!
                  </th>
                )}
              </tr>
            </thead>

            {/* Dynamic Spec Table Rows (F3) */}
            <tbody className="divide-y divide-border">
              {getDepartmentSpecs().map((specRow) => (
                <tr key={specRow.key}>
                  <td className="p-3.5 font-semibold text-text-secondary bg-[#FAFBFD] capitalize">{specRow.label}</td>
                  {items.map((prod) => (
                    <td key={prod.id} className={`p-3.5 border-l border-border text-text`}>
                      {prod.specs[specRow.key]}
                    </td>
                  ))}
                </tr>
              ))}

              {/* General Store Stock Status */}
              <tr>
                <td className="p-3.5 font-semibold text-text-secondary bg-[#FAFBFD]">Stock Status</td>
                {items.map((prod) => (
                  <td key={prod.id} className="p-3.5 border-l border-border text-success font-bold bg-emerald-50/20">
                    ✓ {prod.specs.stock}
                  </td>
                ))}
              </tr>

              {/* Store & Distance */}
              <tr>
                <td className="p-3.5 font-semibold text-text-secondary bg-[#FAFBFD]">Nearest Store</td>
                {items.map((prod) => (
                  <td key={prod.id} className="p-3.5 border-l border-border text-text">
                    <p className="font-semibold text-primary-dark">📍 {prod.specs.store}</p>
                    <p className="text-[11px] text-text-secondary">{prod.specs.distance} from your location</p>
                  </td>
                ))}
              </tr>

              {/* Pickup & Delivery */}
              <tr>
                <td className="p-3.5 font-semibold text-text-secondary bg-[#FAFBFD]">Pickup &amp; Delivery</td>
                {items.map((prod) => (
                  <td key={prod.id} className="p-3.5 border-l border-border text-text">
                    <p className="font-bold text-success">Store Pickup: {prod.specs.pickupEta}</p>
                    <p className="text-text-secondary">Home Delivery: {prod.specs.deliveryEta}</p>
                  </td>
                ))}
              </tr>

              {/* Winning Summary Row */}
              <tr className="bg-primary-light/50 border-t-2 border-primary">
                <td className="p-4 font-extrabold text-primary-dark uppercase text-[11px]">
                  Standard Unite Verdict
                </td>
                {items.map((prod) => (
                  <td key={prod.id} className="p-4 border-l border-border text-xs text-text">
                    {prod.isRecommended ? (
                      <p className="font-bold text-primary-dark">
                        🏆 Winner: {prod.recommendedReason}
                      </p>
                    ) : (
                      <p className="text-text-secondary">{prod.recommendedReason}</p>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Dashed-Border Clarifying Question Box */}
        <section className="rounded-card border-2 border-dashed border-primary bg-primary-light p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-1 shadow-2xs">
              <Logo variant="icon" width={22} height={22} className="rounded-full" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-text font-heading">
                Standard Unite Sizing &amp; Occasion Check
              </h3>
              <p className="text-xs text-text-secondary">
                Are you looking for a specific occasion or styling?
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/assistant?q=casual-dates"
              className="px-4 py-1.5 rounded-pill bg-white text-primary-dark border border-primary/30 text-xs font-semibold hover:bg-primary hover:text-white transition shadow-2xs"
            >
              ☕ Cafe &amp; casual dates
            </Link>
            <Link
              href="/assistant?q=gym-running"
              className="px-4 py-1.5 rounded-pill bg-white text-primary-dark border border-primary/30 text-xs font-semibold hover:bg-primary hover:text-white transition shadow-2xs"
            >
              🏃 Morning runs &amp; workout
            </Link>
            <Link
              href="/assistant?q=office-formal"
              className="px-4 py-1.5 rounded-pill bg-white text-primary-dark border border-primary/30 text-xs font-semibold hover:bg-primary hover:text-white transition shadow-2xs"
            >
              💼 Smart casual for office
            </Link>
          </div>
        </section>

        {/* Cross-Sell Row ("Customers also bought") */}
        <section className="space-y-3 pt-2">
          <h2 className="text-base font-bold font-heading text-text flex items-center gap-2">
            <span>🛍️</span> Customers Also Bought With These Items:
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="toke-card p-3.5 flex items-center justify-between gap-3 bg-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl p-2 bg-primary-light rounded-card">🧦</span>
                <div>
                  <h4 className="font-bold text-xs text-text">Bamboo Anti-Odor Ankle Socks (Pack of 3)</h4>
                  <p className="text-[11px] text-text-secondary">Breathable organic bamboo cotton</p>
                  <p className="text-xs font-bold text-primary-dark mt-0.5">₹299</p>
                </div>
              </div>
              <Link
                href="/checkout?add=socks"
                className="px-3.5 py-1.5 rounded-pill bg-primary text-white text-xs font-bold hover:bg-primary-dark"
              >
                Add
              </Link>
            </div>

            <div className="toke-card p-3.5 flex items-center justify-between gap-3 bg-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl p-2 bg-primary-light rounded-card">🧴</span>
                <div>
                  <h4 className="font-bold text-xs text-text">Sneaker Deep Clean Shield Spray 150ml</h4>
                  <p className="text-[11px] text-text-secondary">Water &amp; stain repellent formula</p>
                  <p className="text-xs font-bold text-primary-dark mt-0.5">₹349</p>
                </div>
              </div>
              <Link
                href="/checkout?add=spray"
                className="px-3.5 py-1.5 rounded-pill bg-primary text-white text-xs font-bold hover:bg-primary-dark"
              >
                Add
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
