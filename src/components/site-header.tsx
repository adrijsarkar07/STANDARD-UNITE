"use client";

import Link from "next/link";
import { useState } from "react";
import Logo from "@/components/brand/logo";
import { BRAND } from "@/lib/tokens";

const CITIES = [
  "Indore", "Delhi NCR", "Mumbai", "Bengaluru", "Hyderabad",
  "Chennai", "Kolkata", "Pune", "Ahmedabad", "Jaipur",
  "Lucknow", "Kochi", "Chandigarh"
];

const CATEGORIES = [
  { slug: "grocery", label: "Grocery", icon: "🛒", href: "/d/grocery" },
  { slug: "clothes", label: "Clothes", icon: "👕", href: "/d/clothes" },
  { slug: "sports-accessories", label: "Sports", icon: "⚽", href: "/d/sports-accessories" },
  { slug: "shoes", label: "Shoes", icon: "👟", href: "/d/shoes" },
  { slug: "fashion", label: "Fashion", icon: "✨", href: "/d/fashion" },
];

export default function SiteHeader() {
  const [selectedCity, setSelectedCity] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("um_city");
      if (saved && CITIES.includes(saved)) return saved;
    }
    return "Indore";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(2);

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    localStorage.setItem("um_city", city);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-border shadow-[0_2px_8px_rgba(40,116,240,0.06)]">
      {/* Main Top Header */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 sm:gap-6">
        {/* Brand Logo */}
        <Link href="/" className="flex-shrink-0 flex items-center gap-2" aria-label="Unite Mart Home">
          <Logo variant="full" width={140} height={38} />
        </Link>

        {/* City Selector */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-primary-light border border-border text-xs text-text font-medium">
          <span className="text-primary text-sm">📍</span>
          <select
            value={selectedCity}
            onChange={(e) => handleCityChange(e.target.value)}
            className="bg-transparent border-none text-xs font-semibold text-text focus:outline-none cursor-pointer"
            aria-label="Select your city"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Search Bar - Flipkart style */}
        <form onSubmit={handleSearch} className="flex-1 max-w-xl relative">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Search "Puma sneakers", "Linen shirts", "Organic dal" in your city...'
            className="w-full pl-10 pr-24 py-2 text-sm bg-[#F5F8FE] border border-border rounded-pill text-text placeholder:text-text-secondary focus:outline-none focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 transition"
          />
          <span className="absolute left-3.5 top-2.5 text-text-secondary text-sm">🔍</span>
          <button
            type="submit"
            className="absolute right-1.5 top-1 px-4 py-1 text-xs font-semibold text-white bg-primary rounded-pill hover:bg-primary-dark transition"
          >
            Search
          </button>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <Link
            href="/assistant"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill bg-primary-light border border-primary/30 text-xs font-semibold text-primary-dark hover:bg-primary/10 transition"
          >
            <Logo variant="icon" width={18} height={18} className="rounded-full" />
            <span>AI Assistant</span>
          </Link>

          <Link
            href="/compare"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-pill border border-border text-xs font-medium text-text hover:bg-primary-light transition"
          >
            <span>⚖️</span>
            <span className="hidden md:inline">Compare</span>
          </Link>

          <Link
            href="/checkout"
            className="relative inline-flex items-center gap-1 px-3 py-1.5 rounded-pill bg-primary-light text-primary-dark text-xs font-semibold hover:bg-primary/15 transition"
          >
            <span>🛒</span>
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="ml-1 w-4 h-4 bg-primary text-white text-[10px] font-bold rounded-full inline-flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href="/profile"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-border bg-[#F5F8FE] text-text hover:border-primary transition"
            aria-label="User Profile"
          >
            👤
          </Link>
        </div>
      </div>

      {/* Flipkart-inspired Category Navigation Rail */}
      <nav className="border-t border-[#EEF3FC] bg-white overflow-x-auto scrollbar-none" aria-label="Category Navigation">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between sm:justify-start gap-4 sm:gap-8 py-2 text-xs font-medium">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={c.href}
              className="flex items-center gap-1.5 py-1 text-text hover:text-primary transition flex-shrink-0"
            >
              <span className="text-base">{c.icon}</span>
              <span className="font-semibold">{c.label}</span>
            </Link>
          ))}
          <Link
            href="/wardrobe"
            className="flex items-center gap-1.5 py-1 text-primary-dark font-semibold hover:underline transition flex-shrink-0"
          >
            <span>✨</span>
            <span>Your Wardrobe</span>
          </Link>
          <Link
            href="/stores"
            className="hidden sm:flex items-center gap-1 py-1 text-text-secondary hover:text-text transition flex-shrink-0 ml-auto"
          >
            <span>🏬</span>
            <span>Stores & Fitting Rooms</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
