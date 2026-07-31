"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export default function OrderConfirmationPage() {
  const params = useParams();
  const orderId = (params?.orderId as string) || "ORD-UM-849201";

  const [rating, setRating] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(["Fast", "Accurate"]);
  const [wardrobeAdded, setWardrobeAdded] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const TAG_OPTIONS = ["Fast", "Helpful", "Accurate", "Great Picks"];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F8FE] text-text flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 space-y-6">
        {/* Green Success Banner */}
        <section className="rounded-card bg-emerald-50 border-2 border-emerald-500 p-6 shadow-sm flex flex-col sm:flex-row items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-emerald-500 text-white text-3xl font-extrabold flex items-center justify-center flex-shrink-0 shadow">
            ✓
          </div>
          <div className="text-center sm:text-left space-y-1">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Order Confirmed &amp; Reserved
            </span>
            <h1 className="text-2xl font-extrabold font-heading text-emerald-950">
              Your Order is Ready for Pickup!
            </h1>
            <p className="text-xs text-emerald-900">
              Order ID: <span className="font-mono font-bold text-black">{orderId}</span> • Pickup today at{" "}
              <strong>Zudio, Phoenix Citadel Indore</strong> (10:00 AM – 9:00 PM)
            </p>
          </div>
        </section>

        {/* Horizontal Stepper: Order Placed → Ready at Store → Picked Up */}
        <section className="toke-card p-6 bg-white space-y-4">
          <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
            Order &amp; Pickup Status
          </h2>
          <div className="flex items-center justify-between max-w-xl mx-auto relative">
            {/* Step 1: Placed */}
            <div className="flex flex-col items-center text-center space-y-1 relative z-10">
              <div className="w-9 h-9 rounded-full bg-success text-white font-bold flex items-center justify-center text-sm shadow">
                ✓
              </div>
              <span className="text-xs font-bold text-text">Order Placed</span>
              <span className="text-[10px] text-text-secondary">10:30 AM</span>
            </div>

            {/* Connecting Bar 1 */}
            <div className="h-1 bg-success flex-1 -mx-2 mb-4"></div>

            {/* Step 2: Ready */}
            <div className="flex flex-col items-center text-center space-y-1 relative z-10">
              <div className="w-9 h-9 rounded-full bg-primary text-white font-bold flex items-center justify-center text-sm ring-4 ring-primary-light animate-pulse">
                📦
              </div>
              <span className="text-xs font-bold text-primary-dark">Ready at Store</span>
              <span className="text-[10px] text-primary font-medium">Phoenix Citadel</span>
            </div>

            {/* Connecting Bar 2 */}
            <div className="h-1 bg-border flex-1 -mx-2 mb-4"></div>

            {/* Step 3: Picked Up */}
            <div className="flex flex-col items-center text-center space-y-1 relative z-10">
              <div className="w-9 h-9 rounded-full bg-border text-text-secondary font-bold flex items-center justify-center text-sm">
                🛍️
              </div>
              <span className="text-xs font-medium text-text-secondary">Picked Up</span>
              <span className="text-[10px] text-text-secondary">Flash PIN at kiosk</span>
            </div>
          </div>
        </section>

        {/* Product Details & Store Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Product Box */}
          <section className="toke-card p-5 bg-white space-y-3 flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-text-secondary uppercase">Purchased Item</span>
              <div className="flex gap-3 mt-2">
                <span className="text-4xl p-2.5 bg-primary-light rounded-card">👟</span>
                <div>
                  <h3 className="font-bold text-sm text-text">Puma Smashic Retro Unisex Sneakers</h3>
                  <p className="text-xs text-text-secondary">Size: UK 8 • Navy/White • Qty: 1</p>
                  <p className="text-sm font-extrabold text-primary-dark mt-1">₹1,999 (Paid via UPI)</p>
                </div>
              </div>
            </div>

            {/* Add to Wardrobe Button */}
            <button
              onClick={() => setWardrobeAdded(true)}
              disabled={wardrobeAdded}
              className={`w-full py-2 rounded-pill text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                wardrobeAdded
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-primary-light hover:bg-primary text-primary-dark hover:text-white"
              }`}
            >
              <span>{wardrobeAdded ? "✓ Added to Your Capsule Wardrobe!" : "✨ Add to Your Wardrobe"}</span>
            </button>
          </section>

          {/* Store Location Details */}
          <section className="toke-card p-5 bg-white space-y-2">
            <span className="text-[10px] font-bold text-text-secondary uppercase">Pickup Store Location</span>
            <h3 className="font-bold text-sm text-text">Zudio, Phoenix Citadel Indore</h3>
            <p className="text-xs text-text-secondary">
              MR 10 Road, Junction, Indore, MP 452016 (Floor 1, Men&apos;s Footwear Section)
            </p>
            <p className="text-xs text-primary-dark font-medium">Opening Hours: 10:00 AM – 10:00 PM</p>
            <div className="pt-2 flex gap-2">
              <Link
                href="/kiosk/UM-IND-8492"
                className="flex-1 py-1.5 text-center bg-primary text-white rounded-pill text-xs font-bold"
              >
                In-Store Kiosk Pass 📲
              </Link>
            </div>
          </section>
        </div>

        {/* Loyalty Points Earned Banner (Blue Gradient) */}
        <section className="rounded-card bg-gradient-to-r from-[#2874F0] via-[#1E5FD6] to-[#0A3D91] text-white p-5 shadow-[0_4px_16px_rgba(40,116,240,0.2)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl animate-bounce">🪙</span>
            <div>
              <h3 className="font-bold text-base font-heading">You Earned +240 Unite Loyalty Points!</h3>
              <p className="text-xs text-primary-light">Current Balance: 1,480 Points • Gold Tier Member</p>
            </div>
          </div>
          <Link
            href="/profile"
            className="px-3.5 py-1.5 rounded-pill bg-white text-primary-dark font-bold text-xs hover:bg-primary-light"
          >
            View Wallet
          </Link>
        </section>

        {/* 5-Star Rating Control & 4 Selectable Tag Chips */}
        <section className="toke-card p-6 bg-white space-y-4 text-center">
          <div className="w-10 h-10 rounded-full bg-primary-light mx-auto flex items-center justify-center">
            <Logo variant="icon" width={26} height={26} />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold font-heading text-lg text-text">
              How was your experience with Standard Unite?
            </h3>
            <p className="text-xs text-text-secondary">
              Your feedback helps our AI and store associates improve recommendations.
            </p>
          </div>

          {/* 5 Stars Rating */}
          <div className="flex justify-center items-center gap-2 py-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="text-3xl transition transform hover:scale-125 focus:outline-none"
                aria-label={`${star} star`}
              >
                <span className={star <= rating ? "text-yellow-400 drop-shadow" : "text-gray-300"}>
                  ★
                </span>
              </button>
            ))}
          </div>

          {/* 4 Selectable Tag Chips */}
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {TAG_OPTIONS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-4 py-1.5 rounded-pill text-xs font-semibold border transition ${
                    active
                      ? "bg-primary text-white border-primary shadow-2xs"
                      : "bg-[#F5F8FE] text-text border-border hover:border-primary"
                  }`}
                >
                  {active ? `✓ ${tag}` : tag}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setFeedbackSubmitted(true)}
            disabled={feedbackSubmitted}
            className="px-6 py-2.5 rounded-pill bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-sm transition"
          >
            {feedbackSubmitted ? "✓ Feedback Submitted! Thank you!" : "Submit Feedback"}
          </button>
        </section>

        {/* Small text link to talk to human associate */}
        <div className="text-center pt-2">
          <Link href="/assistant" className="text-xs text-text-secondary hover:text-primary underline">
            Need help with your order? Talk to a human associate →
          </Link>
        </div>
      </main>
    </div>
  );
}
