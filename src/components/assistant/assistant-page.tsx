"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Logo from "@/components/brand/logo";

interface Message {
  id: string;
  sender: "ai" | "user" | "human";
  text: string;
  timestamp: string;
  senderName?: string;
  isStreaming?: boolean;
  hasClarifyingQuestion?: boolean;
  question?: string;
  chips?: string[];
  productCards?: any[];
  crossSell?: any[];
}

const PIPELINE_STEPS = [
  { id: "orchestrator", label: "Orchestrator", icon: "🧠" },
  { id: "recommendation", label: "Recommendation", icon: "✨" },
  { id: "inventory", label: "Inventory", icon: "🏬" },
  { id: "sales", label: "Sales", icon: "🛍️" },
  { id: "payment", label: "Payment", icon: "💳" },
  { id: "feedback", label: "Feedback", icon: "⭐" },
];

const INITIAL_RECOMMENDED_SNEAKERS = [
  {
    id: 1,
    name: "Puma Smashic Retro Unisex Sneakers",
    brand: "Puma",
    price: 1999,
    compareAtPrice: 3999,
    discount: 50,
    rating: 4.6,
    reviews: 1420,
    store: "Zudio, Phoenix Citadel Indore",
    distance: "2.1 km",
    inStock: true,
    fittingRoomAvailable: true,
    image: "👟",
    reason: "Trending with 21-25 cohort in Indore • High-cushion SoftFoam+",
  },
  {
    id: 2,
    name: "Nike Court Vision Low Next Nature",
    brand: "Nike",
    price: 3995,
    compareAtPrice: 5695,
    discount: 30,
    rating: 4.8,
    reviews: 2890,
    store: "Zudio, Phoenix Citadel Indore",
    distance: "2.1 km",
    inStock: true,
    fittingRoomAvailable: true,
    image: "👟",
    reason: "Crisp white retro leather • Matches saved beige chinos",
  },
];

export default function AssistantPage() {
  // 6-step Pipeline active index (0 = Orchestrator, 1 = Recommendation, 2 = Inventory, etc.)
  // Per prompt: first 3 highlighted blue (Orchestrator, Recommendation, Inventory), rest grey
  const [pipelineState, setPipelineState] = useState<{ activeIndex: number; runningAgent: string | null; statusText: string }>({
    activeIndex: 2, // 0, 1, 2 active
    runningAgent: "Inventory",
    statusText: "Inventory Agent verified stock at Zudio, Phoenix Citadel Indore (2.1 km away)",
  });

  const [stageView, setStageView] = useState<"recommendations" | "comparison" | "payment_summary" | "payment_declined" | "payment_success" | "feedback" | "store_map">("recommendations");
  const [humanConnecting, setHumanConnecting] = useState(false);
  const [humanConnected, setHumanConnected] = useState(false);

  const msgIdRef = useRef(0);
  const nextMsgId = () => `msg-${++msgIdRef.current}`;

  const [inputVal, setInputVal] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m1",
      sender: "ai",
      text: "Namaste! I'm Standard Unite, your personal shopper. I see you're looking for weekend sneakers in Indore. I've coordinated with our Recommendation and Inventory agents to find the top 2 styles in stock 2.1 km away from you.",
      timestamp: "10:30 AM",
      hasClarifyingQuestion: true,
      question: "Are you styling these for a casual coffee date or daily college/office wear?",
      chips: ["Casual date night", "Daily office & walking", "Something sporty"],
      productCards: INITIAL_RECOMMENDED_SNEAKERS,
      crossSell: [
        { name: "Bamboo Anti-Odor Ankle Socks (Pack of 3)", price: 299, image: "🧦" },
        { name: "Sneaker Deep Clean Shield Spray 150ml", price: 349, image: "🧴" }
      ]
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputVal;
    if (!text.trim()) return;

    const now = new Date();
    const userMsg: Message = {
      id: nextMsgId(),
      sender: "user",
      text: text.trim(),
      timestamp: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputVal("");

    // Simulate Agent Pipeline Run
    setPipelineState({
      activeIndex: 1,
      runningAgent: "Recommendation",
      statusText: "Recommendation Agent analyzing age cohort 21-25 & occasion context...",
    });

    setTimeout(() => {
      setPipelineState({
        activeIndex: 2,
        runningAgent: "Inventory",
        statusText: "Inventory Agent checking real-time holds at Phoenix Citadel Indore...",
      });
    }, 800);

    setTimeout(() => {
      setPipelineState({
        activeIndex: 3,
        runningAgent: "Sales",
        statusText: "Sales Agent preparing comparison specs & fitting room holds...",
      });

      const aiReply: Message = {
        id: nextMsgId(),
        sender: humanConnected ? "human" : "ai",
        senderName: humanConnected ? "Priya (Store Associate)" : "Standard Unite",
        text: humanConnected
          ? `Priya here! I've reserved the Puma Smashic (UK 8) in Fitting Room 3 at Zudio, Phoenix Citadel Indore. Let me know if you want me to bring UK 9 too!`
          : `Great pick! For "${text}", both the Puma Smashic Retro and Nike Court Vision are ready for in-store try-on. You can compare specs side-by-side or hold for 48-hr pickup.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiReply]);
    }, 1600);
  };

  const handleConnectHuman = () => {
    setHumanConnecting(true);
    setTimeout(() => {
      setHumanConnecting(false);
      setHumanConnected(true);
      const connMsg: Message = {
        id: nextMsgId(),
        sender: "human",
        senderName: "Priya (Store Associate)",
        text: "👋 Hi there! I'm Priya, Associate at Zudio, Phoenix Citadel Indore. I have your sneaker picks and fitting room slots right in front of me. How can I help you today?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, connMsg]);
    }, 1500);
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      {/* Top Navbar with Logo & 6-step animated pipeline strip */}
      <header className="border-b border-border bg-white px-4 py-2.5 flex flex-col gap-2 flex-shrink-0 shadow-sm z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Back to home">
              <Logo variant="full" width={130} height={34} />
            </Link>
            <span className="hidden sm:inline-block h-4 w-px bg-border"></span>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-bold text-text">Standard Unite</span>
              <span className="px-2 py-0.5 rounded-pill bg-primary-light text-primary-dark font-semibold text-[10px]">
                Omnichannel AI Shopper
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-text-secondary hidden md:inline">City: <strong>Indore</strong> (2.1 km)</span>
            <Link
              href="/connect/whatsapp"
              className="px-3 py-1 rounded-pill bg-[#25D366]/10 text-[#075E54] hover:bg-[#25D366]/20 font-semibold text-xs flex items-center gap-1 transition"
            >
              <span>📱</span> WhatsApp
            </Link>
            <Link
              href="/connect/telegram"
              className="px-3 py-1 rounded-pill bg-[#0088cc]/10 text-[#0088cc] hover:bg-[#0088cc]/20 font-semibold text-xs flex items-center gap-1 transition"
            >
              <span>✈️</span> Telegram
            </Link>
            <Link href="/" className="p-1 text-text-secondary hover:text-text text-sm ml-2">
              ✕
            </Link>
          </div>
        </div>

        {/* 6-step Pipeline Strip */}
        <div className="pt-1.5 border-t border-[#EEF3FC] flex flex-col gap-1">
          <div className="flex items-center justify-between max-w-4xl mx-auto w-full gap-1 sm:gap-2">
            {PIPELINE_STEPS.map((step, idx) => {
              const isPassed = idx < pipelineState.activeIndex;
              const isCurrent = idx === pipelineState.activeIndex;
              const isPending = idx > pipelineState.activeIndex;

              return (
                <div key={step.id} className="flex-1 flex flex-col items-center relative group">
                  <div className="flex items-center w-full">
                    {/* Left connector bar */}
                    {idx > 0 && (
                      <div className={`h-0.5 flex-1 transition-all ${isPassed || isCurrent ? "bg-primary" : "bg-[#DCE6F5]"}`}></div>
                    )}

                    {/* Step Icon Circle */}
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm flex-shrink-0 ${
                        isPassed || isCurrent
                          ? "bg-primary text-white ring-2 ring-primary/30"
                          : "bg-[#DCE6F5] text-text-secondary"
                      } ${isCurrent ? "animate-pulse scale-105" : ""}`}
                    >
                      <span>{step.icon}</span>
                    </div>

                    {/* Right connector bar */}
                    {idx < PIPELINE_STEPS.length - 1 && (
                      <div className={`h-0.5 flex-1 transition-all ${isPassed ? "bg-primary" : "bg-[#DCE6F5]"}`}></div>
                    )}
                  </div>
                  <span className={`text-[10px] sm:text-xs font-semibold mt-1 truncate ${isPassed || isCurrent ? "text-primary-dark font-bold" : "text-text-secondary"}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Running Status Text */}
          <div className="text-[11px] text-center text-primary-dark font-medium bg-primary-light/50 py-0.5 px-3 rounded-full mx-auto max-w-xl truncate">
            ⚡ {pipelineState.statusText}
          </div>
        </div>
      </header>

      {/* Split Screen 50% Chat | 50% Live Stage Panel */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* LEFT PANEL: Chat Window (50% on desktop) */}
        <section className="w-full lg:w-1/2 flex flex-col border-r border-border bg-[#FAFBFD] h-full overflow-hidden">
          {/* Chat Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}>
                <div className="flex items-start gap-2.5 max-w-[92%]">
                  {m.sender !== "user" && (
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm border border-border p-1 flex-shrink-0 flex items-center justify-center">
                      {m.sender === "human" ? (
                        <span className="text-sm font-bold text-success">👩‍💼</span>
                      ) : (
                        <Logo variant="icon" width={22} height={22} className="rounded-full" />
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    {/* Message Bubble */}
                    <div
                      className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                        m.sender === "user"
                          ? "bg-primary text-white rounded-tr-xs"
                          : m.sender === "human"
                          ? "bg-emerald-50 border border-emerald-200 text-emerald-950 rounded-tl-xs"
                          : "bg-white border border-border text-text rounded-tl-xs"
                      }`}
                    >
                      {m.senderName && (
                        <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${m.sender === "human" ? "text-emerald-700" : "text-primary"}`}>
                          {m.senderName}
                        </div>
                      )}
                      <p>{m.text}</p>
                    </div>

                    {/* Clarifying Question Card (Dashed #2874F0 border, #EAF3FF bg) */}
                    {m.hasClarifyingQuestion && m.question && (
                      <div className="rounded-card border-2 border-dashed border-primary bg-primary-light p-3 space-y-2 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-primary-dark">
                          <span>💡</span>
                          <span>Clarifying Question from Sales Agent:</span>
                        </div>
                        <p className="text-text font-medium">{m.question}</p>
                        {m.chips && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {m.chips.map((chip) => (
                              <button
                                key={chip}
                                onClick={() => handleSendMessage(chip)}
                                className="px-3 py-1 rounded-pill bg-white text-primary-dark font-semibold border border-primary/30 hover:bg-primary hover:text-white transition shadow-2xs text-[11px]"
                              >
                                {chip}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* In-Chat Product Cards */}
                    {m.productCards && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {m.productCards.map((prod) => (
                          <div key={prod.id} className="toke-card p-3 bg-white space-y-2">
                            <div className="flex gap-2.5">
                              <span className="text-3xl bg-primary-light p-2 rounded-card">{prod.image}</span>
                              <div className="flex-1 min-w-0">
                                <p className="text-[10px] font-bold text-text-secondary uppercase">{prod.brand}</p>
                                <p className="text-xs font-bold text-text truncate">{prod.name}</p>
                                <p className="text-xs font-bold text-primary-dark">₹{prod.price.toLocaleString("en-IN")}</p>
                              </div>
                            </div>

                            <p className="text-[11px] text-text-secondary flex items-center gap-1 bg-[#F5F8FE] p-1 rounded">
                              <span>📍</span>
                              <span className="truncate">{prod.store} — {prod.distance}</span>
                            </p>

                            {/* Variant Picker Chips (G5) */}
                            <div className="flex items-center gap-1.5 py-1">
                              <span className="text-[10px] font-bold text-text-secondary uppercase">Size (UK):</span>
                              <div className="flex gap-1">
                                {["7", "8", "9", "10"].map((sz) => (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() => handleSendMessage(`Selecting size UK ${sz} for ${prod.name}`)}
                                    className={`w-5.5 h-5.5 rounded-full text-[9px] font-bold border flex items-center justify-center transition cursor-pointer ${sz === "8" ? "border-primary bg-primary-light text-primary-dark ring-1 ring-primary/30" : "border-border text-text-secondary hover:bg-gray-50"}`}
                                  >
                                    {sz}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* 3 Primary Action Buttons */}
                            <div className="grid grid-cols-3 gap-1 pt-1">
                              <button
                                onClick={() => {
                                  setStageView("payment_summary");
                                  handleSendMessage(`Adding ${prod.name} to cart.`);
                                }}
                                className="px-2 py-1 bg-primary text-white font-bold rounded-pill text-[10px] hover:bg-primary-dark text-center"
                              >
                                🛒 Cart
                              </button>
                              <button
                                onClick={() => setStageView("comparison")}
                                className="px-2 py-1 border border-border text-text font-semibold rounded-pill text-[10px] hover:bg-primary-light text-center"
                              >
                                ⚖️ Compare
                              </button>
                              <button
                                onClick={() => setStageView("store_map")}
                                className="px-2 py-1 border border-border text-text font-semibold rounded-pill text-[10px] hover:bg-primary-light text-center truncate"
                              >
                                📍 Nearby
                              </button>
                            </div>

                            {/* Secondary Actions */}
                            <div className="flex justify-between items-center text-[10px] text-primary pt-1 border-t border-border/60">
                              <Link href="/kiosk/UM-IND-8492" className="hover:underline font-semibold">
                                Reserve for 48h
                              </Link>
                              <button onClick={() => handleSendMessage(`Book fitting room for ${prod.name}`)} className="hover:underline font-semibold">
                                Book Fitting Room
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Cross-sell row */}
                    {m.crossSell && (
                      <div className="p-2.5 rounded-card bg-[#F5F8FE] border border-border space-y-1.5">
                        <p className="text-[11px] font-bold text-text-secondary uppercase">Recommended Add-Ons:</p>
                        <div className="grid grid-cols-2 gap-2">
                          {m.crossSell.map((cs: any, idx: number) => (
                            <div key={idx} className="flex items-center gap-2 p-1.5 rounded bg-white border border-border/80">
                              <span className="text-xl">{cs.image}</span>
                              <div className="min-w-0 flex-1">
                                <p className="text-[10px] font-medium text-text truncate">{cs.name}</p>
                                <p className="text-[10px] font-bold text-primary-dark">₹{cs.price}</p>
                              </div>
                              <button
                                onClick={() => handleSendMessage(`Add ${cs.name} to cart`)}
                                className="text-[10px] px-1.5 py-0.5 bg-primary text-white rounded-pill font-bold"
                              >
                                +
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Bar with Pinned Human Override button */}
          <div className="p-3 border-t border-border bg-white space-y-2">
            {/* Pinned Talk to Human Associate button */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleConnectHuman}
                disabled={humanConnecting || humanConnected}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-1.5 rounded-pill border text-xs font-semibold transition shadow-2xs ${
                  humanConnected
                    ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                    : humanConnecting
                    ? "bg-primary-light border-primary text-primary-dark"
                    : "border-primary/50 text-primary-dark bg-white hover:bg-primary-light"
                }`}
              >
                <span>🎧</span>
                <span>
                  {humanConnected
                    ? "Connected to Priya (Store Associate, Indore)"
                    : humanConnecting
                    ? "Finding an available associate near you..."
                    : "Talk to a human associate"}
                </span>
                {humanConnecting && <span className="inline-block w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>}
              </button>

              <button
                onClick={() => setStageView("comparison")}
                className="px-3 py-1.5 rounded-pill border border-border text-xs text-text hover:bg-primary-light"
                title="Open Comparison View"
              >
                ⚖️ Compare (2)
              </button>
            </div>

            {/* Input box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={humanConnected ? "Message Priya at Zudio Phoenix Citadel..." : "Ask for outfits, occasions, stores in Indore..."}
                className="flex-1 px-4 py-2 text-xs sm:text-sm rounded-pill border border-border bg-[#F5F8FE] text-text placeholder:text-text-secondary focus:outline-none focus:border-primary focus:bg-white"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-pill bg-primary hover:bg-primary-dark text-white font-bold text-xs sm:text-sm shadow-sm transition"
              >
                Send
              </button>
            </form>
          </div>
        </section>

        {/* RIGHT PANEL: Live Stage Panel (50% on desktop) */}
        <section className="w-full lg:w-1/2 flex flex-col bg-white overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Live Stage Sub-Header Tabs */}
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold font-heading text-text flex items-center gap-2">
                <span>🎭</span> Live Stage
              </h2>
              <p className="text-xs text-text-secondary">Real-time product cards, comparisons, store maps &amp; payment states</p>
            </div>

            {/* Stage Selector Pills for demoing states */}
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => setStageView("recommendations")}
                className={`px-2.5 py-1 rounded-pill text-[11px] font-semibold transition ${stageView === "recommendations" ? "bg-primary text-white" : "bg-primary-light text-primary-dark"}`}
              >
                Sneakers
              </button>
              <button
                onClick={() => setStageView("comparison")}
                className={`px-2.5 py-1 rounded-pill text-[11px] font-semibold transition ${stageView === "comparison" ? "bg-primary text-white" : "bg-primary-light text-primary-dark"}`}
              >
                Compare
              </button>
              <button
                onClick={() => setStageView("payment_summary")}
                className={`px-2.5 py-1 rounded-pill text-[11px] font-semibold transition ${stageView.startsWith("payment") ? "bg-primary text-white" : "bg-primary-light text-primary-dark"}`}
              >
                Checkout
              </button>
              <button
                onClick={() => setStageView("store_map")}
                className={`px-2.5 py-1 rounded-pill text-[11px] font-semibold transition ${stageView === "store_map" ? "bg-primary text-white" : "bg-primary-light text-primary-dark"}`}
              >
                Store Map
              </button>
            </div>
          </div>

          {/* HUMAN OVERRIDE CONFIRMATION BANNER (When Connected) */}
          {humanConnected && (
            <div className="rounded-card border-2 border-emerald-500 bg-emerald-50 p-4 space-y-2 animate-fadeIn">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow">
                  PS
                </div>
                <div>
                  <h3 className="font-bold text-emerald-950 text-sm">Priya Sharma — Senior Store Associate</h3>
                  <p className="text-xs text-emerald-800">Zudio, Phoenix Citadel Indore • Fitting Room Associate</p>
                </div>
                <span className="ml-auto px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-bold">
                  LIVE
                </span>
              </div>
              <p className="text-xs text-emerald-900">
                Priya is viewing your transcript, sizing preferences (UK 8) and currently has your Puma Smashic in <strong>Fitting Room 3</strong>.
              </p>
            </div>
          )}

          {/* STAGE VIEW 1: 2 Recommended Sneaker Cards (Default State) */}
          {stageView === "recommendations" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold font-heading text-base text-text">
                  Recommended For You in Indore
                </h3>
                <span className="text-xs text-text-secondary">Checked at 80 stores</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {INITIAL_RECOMMENDED_SNEAKERS.map((s) => (
                  <div key={s.id} className="toke-card p-4 space-y-3 flex flex-col justify-between hover:shadow-card-hover transition">
                    <div>
                      <div className="aspect-video rounded-card bg-primary-light flex items-center justify-center text-5xl mb-3">
                        {s.image}
                      </div>
                      <span className="text-[10px] font-bold text-text-secondary uppercase">{s.brand}</span>
                      <h4 className="font-bold text-sm text-text line-clamp-1">{s.name}</h4>

                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-base font-extrabold text-text">₹{s.price.toLocaleString("en-IN")}</span>
                        <span className="text-xs text-text-secondary line-through">₹{s.compareAtPrice.toLocaleString("en-IN")}</span>
                        <span className="text-xs font-bold text-success">{s.discount}% off</span>
                      </div>

                      <div className="text-xs text-yellow-500 font-bold mt-1">
                        ★ {s.rating} <span className="text-text-secondary font-normal">({s.reviews} reviews)</span>
                      </div>

                      <div className="mt-2 chip-reason p-2 text-xs">
                        {s.reason}
                      </div>

                      <div className="mt-2 text-xs text-primary-dark font-medium flex items-center gap-1">
                        <span>📍</span>
                        <span>Available at {s.store} — {s.distance}</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-border">
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href="/kiosk/UM-IND-8492"
                          className="px-3 py-2 text-center rounded-pill border border-primary text-primary-dark text-xs font-bold hover:bg-primary-light"
                        >
                          Reserve 48h
                        </Link>
                        <button
                          onClick={() => handleSendMessage(`Book fitting room slot for ${s.name}`)}
                          className="px-3 py-2 text-center rounded-pill border border-border text-text text-xs font-semibold hover:bg-primary-light"
                        >
                          Fitting Room
                        </button>
                      </div>
                      <button
                        onClick={() => setStageView("payment_summary")}
                        className="w-full py-2 bg-primary hover:bg-primary-dark text-white rounded-pill text-xs font-bold transition shadow-sm"
                      >
                        🛒 Instant Checkout (₹{s.price})
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAGE VIEW 2: Comparison Modal / View */}
          {stageView === "comparison" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold font-heading text-base text-text flex items-center gap-1.5">
                    <span>⚖️</span> Side-by-Side Comparison
                  </h3>
                  <p className="text-xs text-text-secondary">Shoes Section • 2 of 6 items compared</p>
                </div>
                <Link href="/compare" className="text-xs font-bold text-primary hover:underline">
                  Full Screen Compare ↗
                </Link>
              </div>

              {/* Comparison Spec Table */}
              <div className="border border-border rounded-card overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-primary-light/70 border-b border-border">
                      <th className="p-2.5 font-bold text-text-secondary w-1/3">Attribute</th>
                      <th className="p-2.5 font-bold text-text w-1/3">Puma Smashic</th>
                      <th className="p-2.5 font-bold text-text w-1/3">Nike Court Vision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    <tr>
                      <td className="p-2.5 text-text-secondary font-medium">Price</td>
                      <td className="p-2.5 font-bold text-success bg-emerald-50/50">₹1,999 (50% off) ⭐</td>
                      <td className="p-2.5 font-bold text-text">₹3,995 (30% off)</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-text-secondary font-medium">Rating</td>
                      <td className="p-2.5">★ 4.6 (1,420)</td>
                      <td className="p-2.5 font-bold bg-primary-light/50">★ 4.8 (2,890) ⭐</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-text-secondary font-medium">Cushioning</td>
                      <td className="p-2.5 bg-primary-light/50 font-medium">SoftFoam+ Dual Density</td>
                      <td className="p-2.5">Classic Cupsole EVA</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-text-secondary font-medium">Fit &amp; Size</td>
                      <td className="p-2.5">Regular / True to size</td>
                      <td className="p-2.5">Snug Athletic Fit</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 text-text-secondary font-medium">Stock at Store</td>
                      <td className="p-2.5 text-success font-bold">25 in stock (Indore)</td>
                      <td className="p-2.5 text-success font-bold">25 in stock (Indore)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-3 rounded-card bg-primary-light text-xs text-primary-dark font-medium">
                🏆 <strong>Standard Unite Recommendation:</strong> Puma Smashic wins on value and full-day cushioning for Indian city walking.
              </div>

              <button
                onClick={() => setStageView("payment_summary")}
                className="w-full py-2.5 bg-primary text-white rounded-pill font-bold text-xs hover:bg-primary-dark transition"
              >
                Proceed with Puma Smashic (₹1,999) →
              </button>
            </div>
          )}

          {/* STAGE VIEW 3: Payment Summary (State A), Declined (State B), Success (State C) */}
          {stageView.startsWith("payment") && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="font-bold font-heading text-base text-text">
                  Checkout &amp; Payment Stage
                </h3>
                <span className="text-xs text-text-secondary">Razorpay Sandbox</span>
              </div>

              {/* STATE A: Order Summary Card */}
              {stageView === "payment_summary" && (
                <div className="toke-card p-4 space-y-4">
                  <h4 className="font-bold text-sm text-text">Order Summary</h4>
                  <div className="space-y-2 text-xs border-b border-border pb-3">
                    <div className="flex justify-between">
                      <span className="text-text font-medium">Puma Smashic Retro Unisex (UK 8)</span>
                      <span className="font-bold">₹1,999</span>
                    </div>
                    <div className="flex justify-between text-text-secondary">
                      <span>Delivery / Store Pickup (Phoenix Citadel)</span>
                      <span className="text-success font-semibold">FREE</span>
                    </div>
                    <div className="flex justify-between text-text-secondary">
                      <span>GST (5% Inclusive)</span>
                      <span>₹95.19</span>
                    </div>
                  </div>

                  <div className="flex justify-between text-sm font-extrabold text-text">
                    <span>Total Amount</span>
                    <span className="text-primary-dark">₹1,999</span>
                  </div>

                  {/* 3 Payment Tabs */}
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-bold text-text-secondary">Select Payment Method:</p>
                    <div className="grid grid-cols-3 gap-2">
                      <button className="p-2 rounded-card border-2 border-primary bg-primary-light text-primary-dark font-bold text-xs text-center">
                        UPI / QR
                      </button>
                      <button className="p-2 rounded-card border border-border text-text text-xs text-center">
                        Card
                      </button>
                      <button className="p-2 rounded-card border border-border text-text text-xs text-center">
                        Net Banking
                      </button>
                    </div>
                  </div>

                  {/* Action buttons to trigger states */}
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      onClick={() => setStageView("payment_declined")}
                      className="py-2.5 rounded-pill border border-error text-error text-xs font-bold hover:bg-red-50"
                    >
                      Simulate Decline
                    </button>
                    <button
                      onClick={() => setStageView("payment_success")}
                      className="py-2.5 rounded-pill bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow"
                    >
                      Pay ₹1,999 (UPI)
                    </button>
                  </div>
                </div>
              )}

              {/* STATE B: Payment Declined Card (Red Left Border) */}
              {stageView === "payment_declined" && (
                <div className="toke-card p-4 border-l-4 border-l-error bg-red-50/40 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">⚠️</span>
                    <h4 className="font-bold text-sm text-error">Payment Declined</h4>
                  </div>
                  <p className="text-xs text-text font-medium">
                    No amount has been deducted from your account.
                  </p>
                  <p className="text-[11px] text-text-secondary">
                    Reason: Bank UPI timeout. You can retry instantly or select another payment mode.
                  </p>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setStageView("payment_success")}
                      className="flex-1 py-2 bg-primary text-white rounded-pill text-xs font-bold hover:bg-primary-dark"
                    >
                      Retry with UPI →
                    </button>
                    <button
                      onClick={() => setStageView("payment_summary")}
                      className="px-3 py-2 border border-border rounded-pill text-xs text-text hover:bg-white"
                    >
                      Change Method
                    </button>
                  </div>
                </div>
              )}

              {/* STATE C: Payment Success Card (Green Left Border) */}
              {stageView === "payment_success" && (
                <div className="toke-card p-4 border-l-4 border-l-success bg-emerald-50/40 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">✅</span>
                    <div>
                      <h4 className="font-bold text-sm text-success">Payment Successful!</h4>
                      <p className="text-xs text-text-secondary font-mono">Order ID: ORD-UM-849201</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded bg-white border border-emerald-200 text-xs space-y-1">
                    <p className="font-bold text-text">Ready for in-store pickup at:</p>
                    <p className="text-primary-dark font-semibold">Zudio, Phoenix Citadel Indore</p>
                    <p className="text-text-secondary">Pickup Time: Today within 2 hours (10 AM – 9 PM)</p>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Link
                      href="/orders/ORD-UM-849201/confirmation"
                      className="flex-1 py-2 text-center bg-success text-white rounded-pill text-xs font-bold hover:bg-emerald-700"
                    >
                      View Order &amp; Stepper →
                    </Link>
                    <Link
                      href="/feedback/ORD-UM-849201"
                      className="px-3 py-2 text-center border border-border rounded-pill text-xs text-text hover:bg-white"
                    >
                      Leave Feedback ⭐
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STAGE VIEW 4: Store Locator Map View */}
          {stageView === "store_map" && (
            <div className="toke-card p-4 space-y-3">
              <h4 className="font-bold text-sm text-text flex items-center gap-1.5">
                <span>📍</span> Store Stock &amp; Distance in Indore
              </h4>
              <div className="aspect-video rounded-card bg-primary-light border border-border flex flex-col items-center justify-center p-4 text-center">
                <span className="text-4xl mb-2">🗺️</span>
                <p className="font-bold text-xs text-text">Zudio, Phoenix Citadel Indore</p>
                <p className="text-[11px] text-text-secondary">MR 10 Rd, Junction, Indore, MP 452016 • 2.1 km away</p>
                <span className="mt-2 px-2.5 py-1 rounded-pill bg-success text-white font-bold text-[10px]">
                  Open Now (10:00 AM - 10:00 PM)
                </span>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/kiosk/UM-IND-8492"
                  className="flex-1 py-2 text-center bg-primary text-white rounded-pill text-xs font-bold"
                >
                  View In-Store Kiosk Pass
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
