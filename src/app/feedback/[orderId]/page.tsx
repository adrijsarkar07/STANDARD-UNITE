"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export default function FeedbackPage() {
  const params = useParams();
  const orderId = (params?.orderId as string) || "ORD-UM-849201";

  const [rating, setRating] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(["Fast", "Accurate", "Great Picks"]);
  const [comment, setComment] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const TAGS = ["Fast", "Helpful", "Accurate", "Great Picks"];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FE] text-text flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-xl mx-auto w-full px-4 py-8">
        <div className="toke-card p-6 sm:p-10 bg-white space-y-6 shadow-sm border border-border">
          {isSubmitted ? (
            <div className="text-center py-8 space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-success text-3xl font-bold mx-auto flex items-center justify-center shadow-inner">
                🎉
              </div>
              <h1 className="text-2xl font-extrabold font-heading text-text">
                Thank You for Your Feedback!
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary max-w-sm mx-auto">
                Your review helps Standard Unite train smarter style recommendations for your age cohort and city.
              </p>

              <div className="rounded-card bg-primary-light p-4 text-xs font-semibold text-primary-dark max-w-xs mx-auto">
                +240 Loyalty Points Credited to Gold Tier Wallet!
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <Link
                  href="/"
                  className="px-6 py-2.5 rounded-pill bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-sm transition"
                >
                  Continue Shopping
                </Link>
                <Link
                  href="/wardrobe"
                  className="px-5 py-2.5 rounded-pill border border-border text-text font-semibold text-xs hover:bg-primary-light"
                >
                  View Wardrobe
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Header with Standard Unite Logo */}
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-primary-light mx-auto flex items-center justify-center p-2 mb-1 shadow-2xs">
                  <Logo variant="icon" width={32} height={32} />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text">
                  How Did We Do?
                </h1>
                <p className="text-xs text-text-secondary">
                  Order <span className="font-mono font-bold text-text">{orderId}</span> at Zudio Phoenix Citadel Indore
                </p>
              </div>

              {/* Blue Gradient Loyalty Points Banner */}
              <div className="rounded-card bg-gradient-to-r from-[#2874F0] via-[#1E5FD6] to-[#0A3D91] text-white p-4 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl animate-bounce">🪙</span>
                  <div>
                    <p className="font-bold text-xs sm:text-sm font-heading">You Earned +240 Loyalty Points!</p>
                    <p className="text-[11px] text-primary-light">Running Total: 1,480 Points</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-pill bg-yellow-400 text-yellow-950 font-extrabold text-[10px] uppercase tracking-wider">
                  Gold Tier
                </span>
              </div>

              {/* 5-Star Interactive Rating Control */}
              <div className="text-center space-y-2">
                <label className="block text-xs font-bold text-text uppercase tracking-wider">
                  Rate your AI shopping assistant experience:
                </label>
                <div className="flex justify-center items-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="text-4xl transition transform hover:scale-125 focus:outline-none cursor-pointer"
                      aria-label={`${star} star rating`}
                    >
                      <span className={star <= rating ? "text-yellow-400 drop-shadow" : "text-gray-300"}>
                        ★
                      </span>
                    </button>
                  ))}
                </div>
                <p className="text-xs font-semibold text-primary-dark">
                  {rating === 5 ? "Loved it! Excellent recommendations." : rating === 4 ? "Very good experience." : "Good, can improve."}
                </p>
              </div>

              {/* 4 Selectable Tag Chips */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-text uppercase tracking-wider text-center">
                  What went best? (Select all that apply)
                </label>
                <div className="flex flex-wrap justify-center gap-2">
                  {TAGS.map((t) => {
                    const active = selectedTags.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => toggleTag(t)}
                        className={`px-4 py-1.5 rounded-pill text-xs font-semibold border transition cursor-pointer ${
                          active
                            ? "bg-primary text-white border-primary shadow-2xs"
                            : "bg-[#F5F8FE] text-text border-border hover:border-primary"
                        }`}
                      >
                        {active ? `✓ ${t}` : t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Free Text Comment Area */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-text">
                  Tell us more (optional):
                </label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="The fitting room was ready on time and Priya helped me swap to UK 8.5..."
                  className="w-full p-3 rounded-card border border-border text-xs text-text bg-[#FAFBFD] placeholder:text-text-secondary focus:outline-none focus:border-primary focus:bg-white"
                ></textarea>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 rounded-pill bg-primary hover:bg-primary-dark text-white font-bold text-xs sm:text-sm shadow-md transition"
              >
                Submit Feedback
              </button>

              {/* Pinned text link to human associate */}
              <div className="text-center pt-2 border-t border-border">
                <Link href="/assistant" className="text-xs text-text-secondary hover:text-primary underline">
                  Have an issue with your order? Talk to a human associate →
                </Link>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
