"use client";

import { useState, type FormEvent } from "react";

interface PrefSummary {
  wardrobeStrategy?: string | null;
  onboardingCompleted?: boolean;
  personalizationConsent?: boolean;
  cohort?: string | null;
  city?: string | null;
}

const STRATEGY_LABEL: Record<string, string> = {
  best_sellers: "Best Sellers",
  recommended: "Recommended for me",
  mix: "Mix both",
};

export default function PreferencesPanel({ prefs }: { prefs: PrefSummary }) {
  const [consent, setConsent] = useState(prefs.personalizationConsent ?? false);
  const [strategy, setStrategy] = useState(prefs.wardrobeStrategy ?? "mix");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personalizationConsent: consent, wardrobeStrategy: strategy }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Update failed" });
        return;
      }
      setMessage({ type: "success", text: "Personalisation settings updated" });
    } catch {
      setMessage({ type: "error", text: "Network error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="toke-card space-y-5 p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Personalisation</h2>
        <a href="/wardrobe" className="text-sm font-medium text-primary-dark hover:underline">View wardrobe →</a>
      </div>

      {prefs.cohort && (
        <p className="text-sm text-text-secondary">
          Age cohort: <strong className="text-text">{prefs.cohort}</strong>
          {prefs.city ? ` · City: ${prefs.city}` : ""}
        </p>
      )}

      {message && (
        <div role="alert" className={`rounded-card p-3 text-sm ${message.type === "success" ? "bg-success/10 text-success" : "bg-error/10 text-error"}`}>
          {message.text}
        </div>
      )}

      <div className="flex items-start justify-between gap-4 rounded-card border border-border p-4">
        <div>
          <p className="font-medium text-text">Personalisation consent</p>
          <p className="text-sm text-text-secondary">Let Standard Unite use your sizes, style and wardroe strategy.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={consent}
          aria-label="Toggle personalisation consent"
          onClick={() => { setConsent(!consent); setMessage(null); }}
          className={`relative h-7 w-12 shrink-0 rounded-pill transition ${consent ? "bg-success" : "bg-border"}`}
        >
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${consent ? "left-6" : "left-1"}`} />
        </button>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-text">Wardrobe strategy</label>
        <div className="grid grid-cols-3 gap-2">
          {(["best_sellers", "recommended", "mix"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStrategy(s)}
              className={`rounded-card border px-3 py-2 text-sm transition ${strategy === s ? "border-primary bg-primary-light text-primary-dark" : "border-border text-text-secondary"}`}
            >
              {STRATEGY_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-pill bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save personalisation"}
      </button>
    </form>
  );
}
