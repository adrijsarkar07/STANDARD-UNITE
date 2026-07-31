"use client";

import { useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import Logo from "@/components/brand/logo";

export default function CheckoutPage() {
  const [activeTab, setActiveTab] = useState<"upi" | "card" | "netbanking">("upi");
  const [upiId, setUpiId] = useState("priya@okhdfcbank");
  const [couponCode, setCouponCode] = useState("UNITE10");
  const [couponApplied, setCouponApplied] = useState(true);

  // 3 Stacked States
  const [showDeclineBanner, setShowDeclineBanner] = useState(false);
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);

  const subtotal = 1999;
  const discount = couponApplied ? 200 : 0;
  const gst = 89.95;
  const total = subtotal - discount;

  const handlePay = () => {
    // Scroll and show success
    setShowDeclineBanner(false);
    setShowSuccessBanner(true);
  };

  const handleSimulateDecline = () => {
    setShowSuccessBanner(false);
    setShowDeclineBanner(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FE] text-text flex flex-col">
      <SiteHeader />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 space-y-6">
        {/* Title */}
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text">
              Checkout &amp; Store Reservation Payment
            </h1>
            <p className="text-xs sm:text-sm text-text-secondary">
              Pickup at <strong>Zudio, Phoenix Citadel Indore</strong> • Pay online or at counter
            </p>
          </div>
          <span className="text-xs font-mono font-bold bg-primary-light text-primary-dark px-3 py-1 rounded-full">
            Razorpay Sandbox
          </span>
        </div>

        {/* ========================================================= */}
        {/* STATE 2: RED DECLINE BANNER (Stacked on same scroll)     */}
        {/* ========================================================= */}
        {showDeclineBanner && (
          <section className="rounded-card border-2 border-error bg-red-50 p-5 shadow-sm space-y-2 animate-fadeIn" role="alert">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl text-error font-bold">⚠️</span>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-error font-heading">
                    Payment Declined — No Amount Deducted
                  </h2>
                  <p className="text-xs text-text-secondary">
                    Your bank reported a temporary UPI timeout. No money has left your account.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDeclineBanner(false)}
                className="text-text-secondary hover:text-text text-sm p-1"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={handlePay}
                className="px-5 py-2 rounded-pill bg-primary text-white text-xs font-bold hover:bg-primary-dark shadow-sm"
              >
                Retry with UPI ID ({upiId}) →
              </button>
              <button
                onClick={() => setActiveTab("card")}
                className="px-4 py-2 rounded-pill border border-border bg-white text-xs font-semibold text-text hover:bg-gray-50"
              >
                Try Debit / Credit Card
              </button>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* STATE 3: GREEN SUCCESS BANNER (Stacked on same scroll)   */}
        {/* ========================================================= */}
        {showSuccessBanner && (
          <section className="rounded-card border-2 border-success bg-emerald-50 p-5 shadow-sm space-y-3 animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-success text-white font-bold text-xl flex items-center justify-center flex-shrink-0 shadow">
                ✓
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-emerald-950 font-heading">
                  Payment Successful! Order Confirmed
                </h2>
                <p className="text-xs text-emerald-900">
                  Order ID: <strong className="font-mono">ORD-UM-849201</strong> • Store Pickup PIN: <strong className="font-mono text-primary-dark">UM-IND-8492</strong>
                </p>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-emerald-200 text-xs space-y-1">
              <p className="font-bold text-text">Store Pickup Details:</p>
              <p className="text-primary-dark font-semibold">Zudio, Phoenix Citadel Indore (Floor 1, Footwear Section)</p>
              <p className="text-text-secondary">
                Ready for pickup <strong>Today between 10:00 AM and 9:00 PM</strong>.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/orders/ORD-UM-849201/confirmation"
                className="px-5 py-2 rounded-pill bg-success hover:bg-emerald-700 text-white font-bold text-xs"
              >
                View Full Stepper &amp; Receipt →
              </Link>
              <Link
                href="/kiosk/UM-IND-8492"
                className="px-4 py-2 rounded-pill bg-white border border-border text-xs font-semibold text-text hover:bg-gray-50"
              >
                Open In-Store Kiosk Pass 📲
              </Link>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* STATE 1: ORDER SUMMARY & PAYMENT METHOD TABS (Main View) */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left 2 Cols: Payment Methods & Store Info */}
          <div className="md:col-span-2 space-y-4">
            {/* Payment Method Selector Card */}
            <section className="toke-card p-6 bg-white space-y-4">
              <h2 className="text-sm font-bold text-text uppercase tracking-wider">
                Select Payment Mode
              </h2>

              {/* 3 Payment Tabs */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("upi")}
                  className={`py-3 px-2 rounded-card text-xs font-bold border-2 transition text-center ${
                    activeTab === "upi"
                      ? "border-primary bg-primary-light text-primary-dark"
                      : "border-border text-text hover:bg-gray-50"
                  }`}
                >
                  <span className="block text-base mb-0.5">⚡</span>
                  UPI / QR
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("card")}
                  className={`py-3 px-2 rounded-card text-xs font-bold border-2 transition text-center ${
                    activeTab === "card"
                      ? "border-primary bg-primary-light text-primary-dark"
                      : "border-border text-text hover:bg-gray-50"
                  }`}
                >
                  <span className="block text-base mb-0.5">💳</span>
                  Cards
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("netbanking")}
                  className={`py-3 px-2 rounded-card text-xs font-bold border-2 transition text-center ${
                    activeTab === "netbanking"
                      ? "border-primary bg-primary-light text-primary-dark"
                      : "border-border text-text hover:bg-gray-50"
                  }`}
                >
                  <span className="block text-base mb-0.5">🏦</span>
                  Net Banking
                </button>
              </div>

              {/* Tab 1: UPI Body */}
              {activeTab === "upi" && (
                <div className="space-y-3 pt-2 bg-[#FAFBFD] p-4 rounded-xl border border-border">
                  <label className="block text-xs font-bold text-text">Enter UPI Virtual Payment Address (VPA)</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="username@okhdfcbank"
                    className="w-full px-4 py-2.5 rounded-card border border-border text-xs text-text bg-white focus:outline-none focus:border-primary"
                  />
                  <div className="flex gap-2 text-[11px] text-text-secondary">
                    <span className="px-2 py-0.5 rounded bg-white border border-border font-mono font-medium">Google Pay</span>
                    <span className="px-2 py-0.5 rounded bg-white border border-border font-mono font-medium">PhonePe</span>
                    <span className="px-2 py-0.5 rounded bg-white border border-border font-mono font-medium">Paytm</span>
                  </div>
                </div>
              )}

              {/* Tab 2: Cards Body */}
              {activeTab === "card" && (
                <div className="space-y-3 pt-2 bg-[#FAFBFD] p-4 rounded-xl border border-border text-xs">
                  <div>
                    <label className="block text-xs font-bold text-text mb-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="4111 2222 3333 4444"
                      className="w-full px-4 py-2 rounded-card border border-border text-xs text-text bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="MM / YY"
                      className="px-4 py-2 rounded-card border border-border text-xs text-text bg-white"
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      maxLength={3}
                      className="px-4 py-2 rounded-card border border-border text-xs text-text bg-white"
                    />
                  </div>
                </div>
              )}

              {/* Tab 3: Netbanking */}
              {activeTab === "netbanking" && (
                <div className="space-y-2 pt-2 bg-[#FAFBFD] p-4 rounded-xl border border-border text-xs">
                  <label className="block text-xs font-bold text-text">Choose Popular Bank</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {["HDFC Bank", "ICICI Bank", "SBI", "Axis Bank"].map((b) => (
                      <button key={b} className="p-2 rounded bg-white border border-border text-xs font-medium text-center hover:border-primary">
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pay and Simulate Buttons */}
              <div className="pt-3 space-y-2">
                <button
                  type="button"
                  onClick={handlePay}
                  className="w-full py-3.5 rounded-pill bg-primary hover:bg-primary-dark text-white font-extrabold text-sm shadow-md transition tracking-wide"
                >
                  🔒 Pay ₹{total.toLocaleString("en-IN")} via Razorpay
                </button>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={handleSimulateDecline}
                    className="text-[11px] text-error hover:underline font-semibold"
                  >
                    Simulate Razorpay Payment Decline State ⚠️
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* Right 1 Col: Itemized Order Summary */}
          <div className="space-y-4">
            <section className="toke-card p-5 bg-white space-y-4">
              <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider border-b border-border pb-2">
                Itemized Summary (1 Item)
              </h2>

              <div className="flex gap-3">
                <span className="text-3xl p-2 bg-primary-light rounded-card">👟</span>
                <div>
                  <h3 className="font-bold text-xs text-text">Puma Smashic Retro Sneakers</h3>
                  <p className="text-[11px] text-text-secondary">Size: UK 8 • White/Navy</p>
                  <p className="text-xs font-bold text-primary-dark mt-0.5">₹1,999</p>
                </div>
              </div>

              {/* Coupon Code Box */}
              <div className="pt-2 border-t border-border">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-card border border-border text-xs font-mono uppercase bg-[#F5F8FE]"
                    placeholder="COUPON"
                  />
                  <button
                    type="button"
                    onClick={() => setCouponApplied(!couponApplied)}
                    className="px-3 py-1.5 rounded-card bg-primary-light text-primary-dark font-bold text-xs hover:bg-primary hover:text-white transition"
                  >
                    {couponApplied ? "Remove" : "Apply"}
                  </button>
                </div>
                {couponApplied && (
                  <p className="text-[11px] text-success font-semibold mt-1">
                    ✓ Code UNITE10 applied: ₹200 off!
                  </p>
                )}
              </div>

              {/* Price Calculation Rows */}
              <div className="space-y-1.5 text-xs border-t border-border pt-3">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-success font-semibold">
                    <span>Coupon Discount (UNITE10)</span>
                    <span>- ₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-text-secondary">
                  <span>Store Pickup (Zudio Indore)</span>
                  <span className="text-success font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>GST (5% Inclusive)</span>
                  <span>₹{gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-text border-t border-border pt-2">
                  <span>Grand Total</span>
                  <span className="text-primary-dark">₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
