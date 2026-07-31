"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Logo from "@/components/brand/logo";

interface Props {
  initialActive?: boolean;
}

export default function ReturnToAppBanner({ initialActive = false }: Props) {
  const [visible, setVisible] = useState(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get("handoff") || urlParams.get("token") || urlParams.get("from") === "whatsapp") {
        return true;
      }
    }
    return initialActive;
  });
  const [timeLeft, setTimeLeft] = useState("47:23");

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const [m, s] = prev.split(":").map(Number);
        const total = m * 60 + s - 1;
        if (total <= 0) return "00:00";
        return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!visible) return null;

  return (
    <aside aria-label="WhatsApp Handoff Notification" className="bg-gradient-to-r from-[#2874F0] via-[#1E5FD6] to-[#0E4CB8] text-white py-3 px-4 shadow-[0_4px_16px_rgba(40,116,240,0.25)] relative border-b border-primary/30">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
        {/* Left message with avatar */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 p-1 flex items-center justify-center flex-shrink-0">
            <Logo variant="icon" width={22} height={22} className="rounded-full" />
          </div>
          <div>
            <p className="font-semibold text-white">
              Welcome back — picked up where you left off on WhatsApp!
            </p>
            <p className="text-white/80 text-xs">
              Your 48-hr hold for <span className="font-bold underline text-white">Puma Smashic Retro Sneakers</span> is held at <span className="font-semibold">Zudio, Phoenix Citadel Indore</span> [Code: <span className="font-mono font-bold text-yellow-300">UM-IND-8492</span>]
            </p>
          </div>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center gap-2 self-end md:self-auto flex-shrink-0">
          <span className="hidden sm:inline-block px-2.5 py-1 rounded-pill bg-white/15 text-xs text-white font-mono">
            ⏱️ Held: {timeLeft}
          </span>
          <Link
            href="/kiosk/UM-IND-8492"
            className="px-3.5 py-1.5 rounded-pill bg-white text-primary-dark font-bold text-xs hover:bg-primary-light transition shadow-sm"
          >
            View Reservation & QR
          </Link>
          <Link
            href="/assistant"
            className="px-3.5 py-1.5 rounded-pill bg-white/20 text-white font-semibold text-xs hover:bg-white/30 transition"
          >
            Continue Chatting
          </Link>
          <button
            onClick={() => setVisible(false)}
            className="p-1 text-white/70 hover:text-white text-base leading-none ml-1"
            aria-label="Dismiss banner"
          >
            ✕
          </button>
        </div>
      </div>
    </aside>
  );
}
