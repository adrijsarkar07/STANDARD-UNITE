"use client";

import { useState } from "react";
import Logo from "@/components/brand/logo";

interface QueueItem {
  id: number;
  customerName: string;
  channel: "web" | "whatsapp" | "telegram";
  waitTime: string;
  lastMessage: string;
  city: string;
  store: string;
  cartSummary: string;
  hasComparison: boolean;
  hasReservation: boolean;
}

const SEED_QUEUE: QueueItem[] = [
  {
    id: 1,
    customerName: "Priya Sharma",
    channel: "web",
    waitTime: "4m 12s",
    lastMessage: "Can you check if UK 9 is in stock at Phoenix Citadel?",
    city: "Indore",
    store: "Zudio, Phoenix Citadel Indore",
    cartSummary: "Puma Smashic Retro (UK 8) ₹1,999",
    hasComparison: true,
    hasReservation: true,
  },
  {
    id: 2,
    customerName: "Rahul Verma",
    channel: "whatsapp",
    waitTime: "2m 05s",
    lastMessage: "I need the kurta set for my sister's sangeet this Saturday",
    city: "Indore",
    store: "Reliance Trends, Treasure Island",
    cartSummary: "Avaasa Embroidered Kurta Set ₹1,299",
    hasComparison: false,
    hasReservation: false,
  },
  {
    id: 3,
    customerName: "Ananya Iyer",
    channel: "telegram",
    waitTime: "1m 40s",
    lastMessage: "Is the vitamin C serum in stock?",
    city: "Indore",
    store: "Nykaa Luxe, Phoenix Citadel",
    cartSummary: "Nykaa SKINRX 10% Vit C Serum ₹599",
    hasComparison: false,
    hasReservation: true,
  },
];

export default function AssociateConsolePage() {
  const [queue, setQueue] = useState<QueueItem[]>(SEED_QUEUE);
  const [activeId, setActiveId] = useState<number | null>(1);
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState<string[]>([
    "Priya: Can you check if UK 9 is in stock at Phoenix Citadel?",
  ]);

  const active = queue.find((q) => q.id === activeId);

  const accept = (id: number) => setActiveId(id);

  const sendMessage = () => {
    if (!message.trim()) return;
    setChatLog((prev) => [...prev, `You (Priya, Store Associate): ${message.trim()}`]);
    setMessage("");
  };

  const resolve = (id: number) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
    setActiveId(queue[0]?.id ?? null);
  };

  const channelBadge: Record<string, string> = {
    web: "🌐 Website",
    whatsapp: "📱 WhatsApp",
    telegram: "✈️ Telegram",
  };

  return (
    <div className="min-h-screen bg-[#F5F8FE] text-text flex flex-col">
      {/* Console Header */}
      <header className="bg-white border-b border-border px-4 py-2.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Logo variant="full" width={130} height={34} />
          <span className="h-5 w-px bg-border"></span>
          <h1 className="font-bold font-heading text-base text-text">Associate Console</h1>
          <span className="px-2 py-0.5 rounded-pill bg-success/10 text-success text-[10px] font-bold uppercase tracking-wider">
            ● Online — Store #IND-01
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-text-secondary">Priya Sharma</span>
          <span className="w-8 h-8 rounded-full bg-primary text-white font-bold flex items-center justify-center text-sm">
            PS
          </span>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 p-4 max-w-7xl mx-auto w-full">
        {/* LEFT: Live Queue */}
        <section className="bg-white rounded-card border border-border p-4 space-y-3 lg:col-span-1">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-text">Live Customer Queue</h2>
            <span className="px-2 py-0.5 rounded-pill bg-primary-light text-primary-dark text-[10px] font-bold">
              {queue.length} waiting
            </span>
          </div>

          {queue.length === 0 ? (
            <p className="text-xs text-text-secondary text-center py-10">No customers waiting. 🎉</p>
          ) : (
            <div className="space-y-2">
              {queue.map((q) => (
                <button
                  key={q.id}
                  onClick={() => accept(q.id)}
                  className={`w-full text-left p-3 rounded-card border transition ${
                    activeId === q.id
                      ? "border-primary bg-primary-light"
                      : "border-border hover:border-primary/40 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-xs text-text">{q.customerName}</p>
                      <p className="text-[10px] text-text-secondary">{channelBadge[q.channel]} • {q.city}</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-warning bg-warning/10 px-1.5 py-0.5 rounded-pill">
                      ⏱ {q.waitTime}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-text-secondary line-clamp-1">{q.lastMessage}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {q.hasComparison && <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[9px] font-bold">⚖️ Comparing</span>}
                    {q.hasReservation && <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold">📦 Reserved</span>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* MIDDLE: Active Conversation */}
        <section className="bg-white rounded-card border border-border flex flex-col lg:col-span-1">
          <div className="px-4 py-3 border-b border-border">
            <h2 className="font-bold text-sm text-text">
              {active ? `Chat with ${active.customerName}` : "Select a customer"}
            </h2>
            <p className="text-[11px] text-text-secondary">
              {active ? `${active.store} • ${channelBadge[active.channel]}` : ""}
            </p>
          </div>

          {/* Transcript */}
          <div className="flex-1 p-4 space-y-2 overflow-y-auto min-h-[280px]">
            {chatLog.map((line, i) => (
              <div key={i} className={`text-xs p-2.5 rounded-lg max-w-[90%] ${line.startsWith("You") ? "bg-primary text-white ml-auto" : "bg-[#F0F2F5] text-text"}`}>
                {line}
              </div>
            ))}
          </div>

          {/* Associate Input */}
          <div className="p-3 border-t border-border flex gap-2">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type reply as Priya (Store Associate)..."
              className="flex-1 px-3 py-2 rounded-pill border border-border text-xs focus:outline-none focus:border-primary bg-[#FAFBFD]"
            />
            <button onClick={sendMessage} className="px-4 py-2 rounded-pill bg-primary text-white text-xs font-bold hover:bg-primary-dark">
              Send
            </button>
          </div>
        </section>

        {/* RIGHT: Customer Context Panel */}
        <section className="bg-white rounded-card border border-border p-4 space-y-4 lg:col-span-1">
          <h2 className="font-bold text-sm text-text">Customer Context</h2>
          {active ? (
            <>
              {/* Cart Summary */}
              <div className="p-3 bg-[#FAFBFD] rounded-card border border-border">
                <p className="text-[10px] font-bold text-text-secondary uppercase mb-1.5">🛒 Cart Summary</p>
                <p className="text-xs font-semibold text-text">{active.cartSummary}</p>
              </div>

              {/* Comparison Set */}
              <div className="p-3 bg-[#FAFBFD] rounded-card border border-border">
                <p className="text-[10px] font-bold text-text-secondary uppercase mb-1.5">⚖️ Active Comparison</p>
                {active.hasComparison ? (
                  <p className="text-xs text-text">Comparing 2 sneakers (Shoes section): Puma Smashic vs Nike Court Vision</p>
                ) : (
                  <p className="text-xs text-text-secondary">None active</p>
                )}
              </div>

              {/* Reservation */}
              <div className="p-3 bg-[#FAFBFD] rounded-card border border-border">
                <p className="text-[10px] font-bold text-text-secondary uppercase mb-1.5">📦 Active Reservation</p>
                {active.hasReservation ? (
                  <>
                    <p className="text-xs font-semibold text-text">Puma Smashic Retro (UK 8)</p>
                    <p className="text-[11px] text-text-secondary">Pickup PIN: <span className="font-mono font-bold text-primary-dark">UM-IND-8492</span></p>
                    <p className="text-[11px] text-success font-semibold">Held at Fitting Room 3 until 47:23</p>
                  </>
                ) : (
                  <p className="text-xs text-text-secondary">None active</p>
                )}
              </div>

              {/* Store Context */}
              <div className="p-3 bg-primary-light/50 rounded-card border border-primary/20">
                <p className="text-[10px] font-bold text-primary-dark uppercase mb-1.5">🏬 Store Context</p>
                <p className="text-xs font-semibold text-text">{active.store}</p>
                <p className="text-[11px] text-text-secondary">Open 10 AM – 10 PM • 25 units of Puma Smashic in stock</p>
              </div>

              {/* Actions */}
              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setChatLog((p) => [...p, "System: Transferred back to Standard Unite with context summary."])}
                  className="py-2 rounded-pill border border-border text-xs font-semibold text-text hover:bg-primary-light transition"
                >
                  🔄 Hand Back to AI
                </button>
                <button
                  onClick={() => resolve(active.id)}
                  className="py-2 rounded-pill bg-success text-white text-xs font-bold hover:bg-emerald-700 transition"
                >
                  ✓ Resolve & Trigger Feedback
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-text-secondary text-center py-8">Accept a customer to see full context.</p>
          )}
        </section>
      </main>
    </div>
  );
}
