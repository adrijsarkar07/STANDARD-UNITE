"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/brand/logo";
import { getCohort, cohortLabel, COHORT_PROFILES } from "@/lib/recs/cohorts";
import { parseBudget } from "@/lib/money";
import type { WardrobeStrategy } from "@/db/schema";

export { parseBudget };

type Step = "basics" | "sizes" | "style" | "grocery" | "skincare" | "occasions" | "wardrobe" | "consent";

const STYLE_VIBES = ["streetwear", "minimal", "ethnic", "athleisure", "formal", "Y2K", "cottagecore"];
const OCCASION_OPTIONS = [
  { id: "first_date", label: "Date night" },
  { id: "dinner_date", label: "Dinner date" },
  { id: "college_fest", label: "College fest" },
  { id: "job_interview", label: "Job interview" },
  { id: "wedding_sangeet", label: "Wedding / sangeet" },
  { id: "festival", label: "Festival" },
  { id: "gym", label: "Gym" },
  { id: "trek", label: "Trek" },
  { id: "travel", label: "Travel" },
  { id: "family_function", label: "Family function" },
];
const SKIN_TYPES = ["oily", "dry", "combination", "sensitive", "normal"];
const CONCERNS = ["acne", "pigmentation", "dullness", "dark-circles", "aging", "hydration"];

export default function OnboardingWizard() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("basics");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Basics
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  // Sizes
  const [sizeTop, setSizeTop] = useState("M");
  const [sizeBottom, setSizeBottom] = useState("32");
  const [sizeShoe, setSizeShoe] = useState("8");
  const [fit, setFit] = useState("regular");
  // Style
  const [vibes, setVibes] = useState<string[]>([]);
  const [brands, setBrands] = useState("");
  const [budget, setBudget] = useState(""); // e.g. "1000-2000"
  // Grocery
  const [diet, setDiet] = useState("");
  const [household, setHousehold] = useState("1");
  // Skincare
  const [skinType, setSkinType] = useState("");
  const [concerns, setConcerns] = useState<string[]>([]);
  // Occasions
  const [occasions, setOccasions] = useState<string[]>([]);
  // Wardrobe strategy (required)
  const [strategy, setStrategy] = useState<WardrobeStrategy | "">("");

  const cohort = dateOfBirth ? getCohort(dateOfBirth) : null;
  const cohortInfo = cohort ? COHORT_PROFILES[cohort] : null;

  function toggle(list: string[], id: string): string[] {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  }

  const canNext = step !== "wardrobe" || strategy !== "";

  async function finish() {
    setSaving(true);
    setError("");
    const budgetArr = parseBudget(budget);
    try {
      const res = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dateOfBirth: dateOfBirth || null,
          gender: gender || null,
          city: city || null,
          pincode: pincode || null,
          sizeTop, sizeBottom, sizeShoe, preferredFit: fit,
          styleVibes: vibes,
          favouriteBrands: brands.split(",").map((b) => b.trim()).filter(Boolean),
          budgetPerCategory: budgetArr ? { clothing: budgetArr, footwear: budgetArr } : undefined,
          diet: diet || null,
          householdSize: household ? Number(household) : null,
          skinType: skinType || null,
          skincareConcerns: concerns,
          occasionsInterest: occasions,
          personalizationConsent: true,
          wardrobeStrategy: strategy,
          onboardingCompleted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save preferences");
        setSaving(false);
        return;
      }
      router.push("/wardrobe");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  }

  const inputCls =
    "w-full rounded-card border border-border px-4 py-2.5 text-sm text-text placeholder:text-text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

  const stepOrder: Step[] = ["basics", "sizes", "style", "grocery", "skincare", "occasions", "wardrobe", "consent"];
  const currentIdx = stepOrder.indexOf(step);
  const progress = ((currentIdx) / (stepOrder.length - 1)) * 100;

  return (
    <div className="toke-card mx-auto w-full max-w-xl p-6 sm:p-8">
      {/* Header */}
      <div className="mb-4 flex items-center gap-3">
        <Logo variant="icon" width={40} height={40} className="rounded-xl" />
        <div>
          <h1 className="text-lg font-bold">Let&apos;s personalise your shopping</h1>
          <p className="text-xs text-text-secondary">
            {cohort ? <>Age cohort: {cohortLabel(cohort)}</> : "Skippable — takes ~1 minute"}
          </p>
        </div>
      </div>
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-primary-light">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
      </div>

      {error && <div role="alert" className="mb-4 rounded-card bg-error/10 p-3 text-sm text-error">{error}</div>}

      {/* STEP 1: basics */}
      {step === "basics" && (
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">Names and size hints let Standard Unite style you better. You can skip these later.</p>
          <div>
            <label className="mb-1 block text-sm font-medium text-text">Date of birth</label>
            <input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className={inputCls} />
            {cohortInfo && (
              <p className="mt-1 text-xs text-primary-dark">
                We&apos;ll curate for the <strong>{cohortLabel(cohort!)}</strong> cohort · palette {cohortInfo.colorPalette.slice(0, 2).join(", ")}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-text">Gender identity <span className="text-text-secondary">(optional)</span></label>
            <div className="flex gap-2">
              {["male", "female", "other"].map((g) => (
                <button key={g} type="button" onClick={() => setGender(g)}
                  className={`flex-1 rounded-pill border px-3 py-2 text-sm transition ${gender === g ? "border-primary bg-primary-light text-primary-dark" : "border-border text-text-secondary"}`}>
                  {g === "other" ? "Prefer not to say" : g}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-text">City</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Indore" className={inputCls} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Pincode</label>
              <input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="452001" className={inputCls} />
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: sizes */}
      {step === "sizes" && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Top size</label>
              <input value={sizeTop} onChange={(e) => setSizeTop(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Bottom (waist)</label>
              <input value={sizeBottom} onChange={(e) => setSizeBottom(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-text">Shoe size</label>
              <input value={sizeShoe} onChange={(e) => setSizeShoe(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-text">Preferred fit</label>
            <div className="flex gap-2">
              {["slim", "regular", "oversized"].map((f) => (
                <button key={f} type="button" onClick={() => setFit(f)}
                  className={`flex-1 rounded-pill border px-3 py-2 text-sm transition ${fit === f ? "border-primary bg-primary-light text-primary-dark" : "border-border text-text-secondary"}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: style */}
      {step === "style" && (
        <div className="space-y-4">
          <label className="block text-sm font-medium text-text">Style vibes <span className="text-text-secondary">(multi-select)</span></label>
          <div className="flex flex-wrap gap-2">
            {STYLE_VIBES.map((v) => (
              <button key={v} type="button" onClick={() => setVibes(toggle(vibes, v))}
                className={`rounded-pill border px-4 py-1.5 text-sm transition ${vibes.includes(v) ? "border-primary bg-primary-light text-primary-dark" : "border-border text-text-secondary"}`}>
                {v}
              </button>
            ))}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-text">Favourite brands <span className="text-text-secondary">(comma-separated)</span></label>
            <input value={brands} onChange={(e) => setBrands(e.target.value)} placeholder="Zudio, Delcaton, Puma" className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-text">Budget band per outfit <span className="text-text-secondary">(₹)</span></label>
            <input value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="1000-2000" className={inputCls} />
          </div>
        </div>
      )}

      {/* STEP 4: grocery */}
      {step === "grocery" && (
        <div className="space-y-4">
          <label className="block text-sm font-medium text-text">Dietary preference</label>
          <div className="flex flex-wrap gap-2">
            {["veg", "non_veg", "vegan", "jain"].map((d) => (
              <button key={d} type="button" onClick={() => setDiet(d)}
                className={`rounded-pill border px-4 py-1.5 text-sm transition ${diet === d ? "border-primary bg-primary-light text-primary-dark" : "border-border text-text-secondary"}`}>
                {d === "non_veg" ? "Non-veg" : d}
              </button>
            ))}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-text">Household size</label>
            <input type="number" min={1} max={20} value={household} onChange={(e) => setHousehold(e.target.value)} className={inputCls} />
          </div>
        </div>
      )}

      {/* STEP 5: skincare */}
      {step === "skincare" && (
        <div className="space-y-4">
          <label className="block text-sm font-medium text-text">Skin type</label>
          <div className="flex flex-wrap gap-2">
            {SKIN_TYPES.map((s) => (
              <button key={s} type="button" onClick={() => setSkinType(s)}
                className={`rounded-pill border px-4 py-1.5 text-sm transition ${skinType === s ? "border-primary bg-primary-light text-primary-dark" : "border-border text-text-secondary"}`}>
                {s}
              </button>
            ))}
          </div>
          <label className="block text-sm font-medium text-text">Concerns <span className="text-text-secondary">(multi-select)</span></label>
          <div className="flex flex-wrap gap-2">
            {CONCERNS.map((c) => (
              <button key={c} type="button" onClick={() => setConcerns(toggle(concerns, c))}
                className={`rounded-pill border px-3 py-1.5 text-sm transition ${concerns.includes(c) ? "border-primary bg-primary-light text-primary-dark" : "border-border text-text-secondary"}`}>
                {c.replace("-", " ")}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 6: occasions */}
      {step === "occasions" && (
        <div className="space-y-4">
          <label className="block text-sm font-medium text-text">Occasions you shop for</label>
          <div className="grid grid-cols-2 gap-2">
            {OCCASION_OPTIONS.map((o) => (
              <button key={o.id} type="button" onClick={() => setOccasions(toggle(occasions, o.id))}
                className={`rounded-card border px-3 py-2 text-left text-sm transition ${occasions.includes(o.id) ? "border-primary bg-primary-light text-primary-dark" : "border-border text-text-secondary"}`}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP 7: wardrobe strategy (required) */}
      {step === "wardrobe" && (
        <div className="space-y-4 note-box p-4">
          <p className="text-sm font-semibold text-text">How should Standard Unite build your wardrobe?</p>
          {[
            { id: "best_sellers" as const, title: "Best Sellers", desc: "Top-selling, highest-rated items in my city" },
            { id: "recommended" as const, title: "Recommended for me", desc: "Standard Unite's personalised picks" },
            { id: "mix" as const, title: "Mix both", desc: "A blend of best sellers and personal picks" },
          ].map((opt) => (
            <button key={opt.id} type="button" onClick={() => setStrategy(opt.id)}
              className={`flex w-full items-start gap-3 rounded-card border p-4 text-left transition ${strategy === opt.id ? "border-primary bg-primary-light" : "border-border bg-background"}`}>
              <span className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${strategy === opt.id ? "border-primary bg-primary" : "border-border"}`}>
                {strategy === opt.id && <span className="h-2 w-2 rounded-full bg-white" />}
              </span>
              <span>
                <span className="block font-medium text-text">{opt.title}</span>
                <span className="block text-xs text-text-secondary">{opt.desc}</span>
              </span>
            </button>
          ))}
          {!strategy && <p className="text-xs text-error">Choose one to continue.</p>}
        </div>
      )}

      {/* STEP 8: consent */}
      {step === "consent" && (
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">
            We&apos;ll use your sizes, style and wardrobe strategy to personalise recommendations
            and to run the optional WhatsApp/Telegram assistant. This consent is revocable any time
            from your profile.
          </p>
          <div className="note-box rounded-card p-4 text-sm">
            ✓ Sizes & budget for sizing · ✓ Style & occasions for looks · ✓ Consent required to build your wardrobe
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="mt-6 flex items-center justify-between gap-3">
        {currentIdx > 0 ? (
          <button type="button" onClick={() => setStep(stepOrder[currentIdx - 1])}
            className="rounded-pill border border-border px-5 py-2.5 text-sm font-medium text-text-secondary transition hover:bg-primary-light/40">
            Back
          </button>
        ) : (
          <button type="button" onClick={() => router.push("/")}
            className="rounded-pill border border-border px-5 py-2.5 text-sm text-text-secondary transition hover:bg-error/10 hover:text-error">
            Skip for now
          </button>
        )}

        {currentIdx < stepOrder.length - 1 ? (
          <button type="button" disabled={!canNext} onClick={() => setStep(stepOrder[currentIdx + 1])}
            className="rounded-pill bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-40">
            Next
          </button>
        ) : (
          <button type="button" disabled={saving} onClick={finish}
            className="rounded-pill bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-40">
            {saving ? "Saving…" : "Build my wardrobe"}
          </button>
        )}
      </div>
    </div>
  );
}


