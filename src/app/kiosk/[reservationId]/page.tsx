"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Logo from "@/components/brand/logo";

export default function KioskPage() {
  const params = useParams();
  const reservationId = (params?.reservationId as string) || "UM-IND-8492";

  const [secondsLeft, setSecondsLeft] = useState(2843); // 47:23
  const [isReleased, setIsReleased] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F8FE] text-text flex flex-col justify-between p-4 sm:p-8 select-none">
      {/* Kiosk Top Bar */}
      <header className="flex items-center justify-between border-b border-border/80 pb-4">
        <div className="flex items-center gap-3">
          <Logo variant="full" width={150} height={40} />
          <span className="hidden sm:inline-block h-6 w-px bg-border"></span>
          <span className="text-xs font-bold text-primary-dark uppercase tracking-widest bg-primary-light px-3 py-1 rounded-full">
            In-Store &quot;Reserve &amp; Try&quot; Kiosk
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-success animate-ping"></span>
          <span className="text-xs font-semibold text-text-secondary">Store Kiosk #04 • Online</span>
        </div>
      </header>

      {/* Main Kiosk Card */}
      <main className="max-w-3xl mx-auto w-full my-6 bg-white rounded-3xl p-6 sm:p-10 shadow-[0_12px_40px_rgba(40,116,240,0.12)] border border-border flex flex-col items-center text-center space-y-6">
        {isReleased ? (
          <div className="py-12 space-y-4">
            <span className="text-6xl">👋</span>
            <h2 className="text-2xl font-bold font-heading text-text">Hold Released!</h2>
            <p className="text-sm text-text-secondary max-w-md">
              Thank you for trying out items with Standard Unite at Zudio, Phoenix Citadel Indore.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2.5 rounded-pill bg-primary text-white font-bold text-sm"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <>
            {/* Top Heading */}
            <div className="space-y-1">
              <div className="w-12 h-12 rounded-full bg-primary-light mx-auto flex items-center justify-center p-2 mb-2">
                <Logo variant="icon" width={32} height={32} />
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold font-heading text-text">
                Reserve &amp; Try — You&apos;re All Set!
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary">
                Flash this screen to any associate or scan at the fitting room entrance.
              </p>
            </div>

            {/* Fitting Room Badge & Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full text-left bg-primary-light/60 p-4 sm:p-6 rounded-2xl border border-primary/20">
              <div className="space-y-2">
                <div>
                  <span className="text-[10px] font-bold text-text-secondary uppercase">Reserved Item</span>
                  <h3 className="font-bold text-sm text-text">Puma Smashic Retro Unisex Sneakers</h3>
                  <p className="text-xs text-text-secondary">Size: UK 8 • Color: White/Navy • ₹1,999</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-text-secondary uppercase">Store Location</span>
                  <p className="font-semibold text-xs text-text">Zudio, Phoenix Citadel Indore</p>
                  <p className="text-[11px] text-text-secondary">1st Floor • Men&apos;s Footwear &amp; Apparel Section</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-text-secondary uppercase">Pickup PIN</span>
                  <p className="font-mono font-extrabold text-primary-dark text-base tracking-widest">
                    {reservationId}
                  </p>
                </div>
              </div>

              {/* Fitting Room Number Assignment */}
              <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border border-border shadow-sm text-center">
                <span className="text-xs font-bold text-text-secondary uppercase">Assigned Fitting Room</span>
                <div className="w-20 h-20 rounded-full bg-primary text-white font-extrabold text-2xl flex items-center justify-center my-2 shadow-[0_4px_16px_rgba(40,116,240,0.4)]">
                  Room 3
                </div>
                <span className="text-[11px] font-semibold text-success flex items-center gap-1">
                  <span>✓</span> Sanitized &amp; Items Kept Ready
                </span>
              </div>
            </div>

            {/* Scannable Vector QR Code */}
            <div className="flex flex-col items-center space-y-2">
              <div className="p-4 bg-white border-2 border-primary rounded-2xl shadow-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 160 160"
                  width="140"
                  height="140"
                  className="mx-auto"
                >
                  {/* Outer Frame */}
                  <rect width="160" height="160" fill="#FFFFFF" />
                  {/* Corner Targets */}
                  <rect x="10" y="10" width="40" height="40" fill="#2874F0" rx="6" />
                  <rect x="18" y="18" width="24" height="24" fill="#FFFFFF" />
                  <rect x="24" y="24" width="12" height="12" fill="#2874F0" />

                  <rect x="110" y="10" width="40" height="40" fill="#2874F0" rx="6" />
                  <rect x="118" y="18" width="24" height="24" fill="#FFFFFF" />
                  <rect x="124" y="24" width="12" height="12" fill="#2874F0" />

                  <rect x="10" y="110" width="40" height="40" fill="#2874F0" rx="6" />
                  <rect x="18" y="118" width="24" height="24" fill="#FFFFFF" />
                  <rect x="24" y="124" width="12" height="12" fill="#2874F0" />

                  {/* QR Pattern Data Blocks */}
                  <rect x="60" y="20" width="10" height="20" fill="#14181F" />
                  <rect x="80" y="15" width="15" height="15" fill="#14181F" />
                  <rect x="60" y="60" width="40" height="40" fill="#2874F0" rx="8" />
                  <circle cx="80" cy="80" r="10" fill="#FFFFFF" />
                  <rect x="20" y="65" width="25" height="10" fill="#14181F" />
                  <rect x="115" y="65" width="25" height="10" fill="#14181F" />
                  <rect x="65" y="115" width="30" height="15" fill="#14181F" />
                  <rect x="115" y="115" width="25" height="25" fill="#14181F" />
                </svg>
              </div>
              <p className="text-xs text-text-secondary font-mono font-bold">
                Scan Code: {reservationId}
              </p>
            </div>

            {/* Countdown Hold Timer */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs font-bold">
              <span>⏱️</span>
              <span>Your slot and items are held for: {formatTime(secondsLeft)}</span>
            </div>

            {/* 3 Step Instructions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-xs text-left pt-2">
              <div className="p-3 bg-[#F5F8FE] rounded-xl border border-border">
                <span className="w-5 h-5 rounded-full bg-primary text-white font-bold inline-flex items-center justify-center text-[10px] mb-1">1</span>
                <p className="font-bold text-text">Show QR to Associate</p>
                <p className="text-[11px] text-text-secondary">Priya will guide you to Room 3</p>
              </div>
              <div className="p-3 bg-[#F5F8FE] rounded-xl border border-border">
                <span className="w-5 h-5 rounded-full bg-primary text-white font-bold inline-flex items-center justify-center text-[10px] mb-1">2</span>
                <p className="font-bold text-text">Try Your Items</p>
                <p className="text-[11px] text-text-secondary">Ask for size swaps if needed</p>
              </div>
              <div className="p-3 bg-[#F5F8FE] rounded-xl border border-border">
                <span className="w-5 h-5 rounded-full bg-primary text-white font-bold inline-flex items-center justify-center text-[10px] mb-1">3</span>
                <p className="font-bold text-text">Buy or Release</p>
                <p className="text-[11px] text-text-secondary">Pay at counter or release hold</p>
              </div>
            </div>

            {/* Release Hold Button */}
            <button
              onClick={() => setIsReleased(true)}
              className="px-6 py-2 rounded-pill bg-slate-100 hover:bg-slate-200 text-text-secondary font-semibold text-xs transition"
            >
              I&apos;m done — release my hold
            </button>
          </>
        )}
      </main>

      {/* Kiosk Footer */}
      <footer className="text-center text-xs text-text-secondary pt-4 border-t border-border/80 flex justify-between items-center">
        <span>Store: Zudio Phoenix Citadel Indore (Store ID: #IND-01)</span>
        <Link href="/" className="text-primary hover:underline font-semibold">
          Exit Kiosk Mode
        </Link>
      </footer>
    </div>
  );
}
