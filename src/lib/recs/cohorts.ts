import type { AgeCohort } from "@/db/schema";

/**
 * LAYER A — Generation / age-cohort trend profiles (configurable).
 * Each cohort maps to silhouettes, colour palettes, brands, price sensitivity
 * and current-season trends. Used by the Recommendation Agent to personalise
 * every recommendation with cohort-aware rationale.
 */
export interface CohortProfile {
  cohort: AgeCohort;
  label: string;
  silhouettes: string[];
  colorPalette: string[];
  brands: string[];
  priceSensitivity: "high" | "medium" | "low"; // high price sensitivity = prefers value
  budgetBand: { clothingHr: [number, number]; footwearHr: [number, number] };
  seasonTrends: Record<string, string[]>;
  rationale: string; // one-liner default WHY for this cohort
}

export const COHORT_PROFILES: Record<AgeCohort, CohortProfile> = {
  "13-15": {
    cohort: "13-15",
    label: "Teens",
    silhouettes: ["oversized", "crop-tees", "cargo", "sneakers-first"],
    colorPalette: ["neon accents", "black", "sage", "pastel"],
    brands: ["Zudio", "Campus", "Aero", "Bata"],
    priceSensitivity: "high",
    budgetBand: { clothingHr: [299, 999], footwearHr: [399, 1499] },
    seasonTrends: { spring: ["oversized tees"], summer: ["air-mesh runners"], monsoon: ["slip-ons"], winter: ["hoodies"] },
    rationale: "Trending looks for teens in your city",
  },
  "16-20": {
    cohort: "16-20",
    label: "Young adults",
    silhouettes: ["streetwear", "co-ord sets", "baggy denim", "athleisure"],
    colorPalette: ["earth tones", "cream", "olive", "muted red"],
    brands: ["Decathlon", "Puma", "Reliance Trends", "Nykaa"],
    priceSensitivity: "high",
    budgetBand: { clothingHr: [399, 1499], footwearHr: [499, 1999] },
    seasonTrends: { spring: ["co-ord sets"], summer: ["linen shirts"], monsoon: ["gum-boots"], winter: ["bomber jackets"] },
    rationale: "Trending with your age group in your city",
  },
  "21-25": {
    cohort: "21-25",
    label: "Grads & first-jobbers",
    silhouettes: ["smart-casual", "oversized shirts", "straight denim", "clean leather"],
    colorPalette: ["navy", "grey", "white", "beige"],
    brands: ["Zudio", "Reliance Trends", "Nike", "Puma", "Campus"],
    priceSensitivity: "medium",
    budgetBand: { clothingHr: [599, 1999], footwearHr: [699, 2499] },
    seasonTrends: { spring: ["smart polos"], summer: ["subtle colour tees"], monsoon: ["suede sneakers"], winter: ["knit cardigans"] },
    rationale: "Matches what your age group is wearing now",
  },
  "26-35": {
    cohort: "26-35",
    label: "Professionals",
    silhouettes: ["tailored fit", "formal shirts", "chinos", "derbies", "chanderi/ethnic"],
    colorPalette: ["mid-grey", "navy", "burgundy", "moss"],
    brands: ["Bata", "Woodland", "Reliance Trends", "Nykaa"],
    priceSensitivity: "medium",
    budgetBand: { clothingHr: [799, 2999], footwearHr: [999, 3499] },
    seasonTrends: { spring: ["light blazers"], summer: ["breathable formals"], monsoon: ["waterproof derbies"], winter: ["wool scarves"] },
    rationale: "Curated for professionals in your city",
  },
  "36-50": {
    cohort: "36-50",
    label: "Established",
    silhouettes: ["classic fit", "kurta-pajama", "macs", "lace-ups"],
    colorPalette: ["charcoal", "olive", "oxblood", "cream"],
    brands: ["Woodland", "Bata", "Reliance Trends", "Amul", "Britannia"],
    priceSensitivity: "low",
    budgetBand: { clothingHr: [999, 3999], footwearHr: [1199, 4499] },
    seasonTrends: { spring: ["classic polos"], summer: ["linen kurtas"], monsoon: ["welted boots"], winter: ["cashmere knits"] },
    rationale: "Refined classics selected for you",
  },
  "50+": {
    cohort: "50+",
    label: "Seniors",
    silhouettes: ["comfort fit", "soft fabrics", "ortho-friendly shoes", "easy kurtas"],
    colorPalette: ["deep navy", "beige", "soft white", "tan"],
    brands: ["Bata", "Woodland", "Reliance Trends"],
    priceSensitivity: "low",
    budgetBand: { clothingHr: [799, 2999], footwearHr: [1199, 4999] },
    seasonTrends: { spring: ["comfort knits"], summer: ["airtex kurtas"], monsoon: ["anti-slip soles"], winter: ["wool cardigans"] },
    rationale: "Comfort-first pieces, chosen for you",
  },
};

export function getCohort(dateOfBirth: Date | string | null): AgeCohort {
  if (!dateOfBirth) return "21-25"; // default fallback
  const d = typeof dateOfBirth === "string" ? new Date(dateOfBirth) : dateOfBirth;
  const age = Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000));
  if (age <= 15) return "13-15";
  if (age <= 20) return "16-20";
  if (age <= 25) return "21-25";
  if (age <= 35) return "26-35";
  if (age <= 50) return "36-50";
  return "50+";
}

export function cohortLabel(cohort: AgeCohort): string {
  return COHORT_PROFILES[cohort].label;
}
