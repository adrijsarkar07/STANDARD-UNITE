import { pool } from "@/db";
import type { AgeCohort, WardrobeStrategy } from "@/db/schema";
import { COHORT_PROFILES, getCohort, cohortLabel } from "@/lib/recs/cohorts";
import { OCCASIONS, type OccasionId } from "@/lib/recs/occasions";

/** Personalization signals for a user (Layer C). */
export interface PersonalSignals {
  userId?: number;
  cohort: AgeCohort;
  city?: string | null;
  sizes: { top?: string; bottom?: string; shoe?: string };
  budgetBand: { clothingHr: [number, number]; footwearHr: [number, number] };
  styleVibes: string[];
  favouriteBrands: string[];
  savedProductIds: number[];
  wardrobeStrategy: WardrobeStrategy;
  wardrobeGaps: string[]; // e.g. "no rain-ready footwear"
  diet?: string | null;
  skinType?: string | null;
}

export interface RecItem {
  productId: number;
  name: string;
  slug: string;
  brand: string;
  department: string;
  category: string;
  price: number;
  compareAtPrice: number;
  discount: number;
  rating: number;
  reviewCount: number;
  imageUrl: string | null;
  slot: string;
  reason: string; // one-line WHY chip
  inStock: boolean;
  nearestStore?: { store: string; mall: string; city: string; distanceKm: number } | null;
}

export interface LookRecommendation {
  occasion: string;
  occasionNote: string;
  items: RecItem[]; // top + bottom + footwear + accessory (+ grooming)
  totalPrice: number;
  questionsAsked: string[]; // clarifying questions if present
}

export interface WardrobeBuild {
  strategy: WardrobeStrategy;
  cohortLabel: string;
  groups: Array<{ occasion: string; items: RecItem[]; gaps: string[] }>;
}

/**
 * Load personal signals for a user from DB (profile + cohort + saved items).
 */
export async function loadSignals(
  userId: number,
  opts?: { city?: string | null; savedProductIds?: number[]; wardrobeGaps?: string[] },
): Promise<PersonalSignals> {
  const { rows } = await pool.query(
    `SELECT up.*, u.created_at as joined, c.cohort
     FROM user_profiles up
     LEFT JOIN cohort_assignments c ON c.user_id = up.user_id
     JOIN users u ON u.id = up.user_id
     WHERE up.user_id = $1`,
    [userId],
  );
  const p = rows[0];
  if (!p) {
    return {
      userId,
      cohort: getCohort(null),
      city: opts?.city ?? null,
      sizes: {},
      budgetBand: COHORT_PROFILES["21-25"].budgetBand,
      styleVibes: [],
      favouriteBrands: [],
      savedProductIds: opts?.savedProductIds ?? [],
      wardrobeStrategy: "mix",
      wardrobeGaps: opts?.wardrobeGaps ?? [],
    };
  }

  const cohort: AgeCohort = (p.cohort as AgeCohort) || getCohort(p.date_of_birth);
  const profile = COHORT_PROFILES[cohort];

  const styleVibes = safeParse(p.style_vibes);
  const favouriteBrands = safeParse(p.favourite_brands);
  const budgetMap = parseBudgetMap(p.budget_per_category);

  return {
    userId,
    cohort,
    city: p.city ?? opts?.city ?? null,
    sizes: { top: p.size_top, bottom: p.size_bottom, shoe: p.size_shoe },
    budgetBand: budgetMap.clothing
      ? ({
          clothingHr: [Number(budgetMap.clothing[0] ?? profile.budgetBand.clothingHr[0]), Number(budgetMap.clothing[1] ?? profile.budgetBand.clothingHr[1])] as [number, number],
          footwearHr: profile.budgetBand.footwearHr,
        })
      : profile.budgetBand,
    styleVibes,
    favouriteBrands,
    savedProductIds: opts?.savedProductIds ?? [],
    wardrobeStrategy: (p.wardrobe_strategy as WardrobeStrategy) || "mix",
    wardrobeGaps: opts?.wardrobeGaps ?? [],
    diet: p.diet,
    skinType: p.skin_type,
  };
}

function safeParse(v: unknown): string[] {
  if (!v) return [];
  try {
    const parsed = JSON.parse(String(v));
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parseBudgetMap(v: unknown): Record<string, [number, number]> {
  if (!v) return {};
  try {
    const parsed = JSON.parse(String(v)) as Record<string, unknown>;
    const out: Record<string, [number, number]> = {};
    for (const key of Object.keys(parsed)) {
      const arr = (parsed[key] as unknown[]) ?? [];
      if (Array.isArray(arr) && arr.length >= 2) {
        out[key] = [Number(arr[0] ?? 0), Number(arr[1] ?? 0)];
      }
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Search inventory-backed products (only items in stock) matching filters.
 * This ensures the "recommendations only surface in-stock items" rule.
 */
export async function searchInStock(params: {
  department?: string;
  category?: string;
  slot?: string;
  brand?: string;
  maxPrice?: number;
  minRating?: number;
  limit?: number;
  city?: string | null;
}): Promise<RecItem[]> {
  const limit = params.limit ?? 12;
  const city = params.city ?? null;
  const where: string[] = ["p.is_active = true"];
  const vals: unknown[] = [];

  if (params.department) { vals.push(params.department); where.push(`d.slug = $${vals.length}`); }
  if (params.category) { vals.push(params.category); where.push(`c.slug = $${vals.length}`); }
  if (params.brand) { vals.push(params.brand); where.push(`b.slug = $${vals.length}`); }
  if (params.maxPrice) { vals.push(params.maxPrice); where.push(`v.price <= $${vals.length}`); }
  if (params.minRating) { vals.push(params.minRating); where.push(`p.rating >= $${vals.length}`); }
  if (city) { vals.push(city); where.push(`ci.slug = $${vals.length}`); }

  vals.push(limit);
  const { rows } = await pool.query(
    `SELECT DISTINCT ON (p.id)
       p.id as "productId", p.name, p.slug, p.rating, p.review_count as "reviewCount",
       b.name as brand, d.slug as department, c.name as category,
       v.price, v.compare_at_price as "compareAtPrice",
       ROUND((v.compare_at_price - v.price)::numeric / NULLIF(v.compare_at_price,0) * 100)::int as discount,
       (SELECT pi.url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary ORDER BY pi.sort_order LIMIT 1) as "imageUrl",
       v.attributes, v.name as "variantName",
       n_stock.store as store, n_stock.mall as mall, n_stock.city as cityname, n_stock.distance_km as "distanceKm"
     FROM products p
     JOIN departments d ON d.id = p.department_id
     JOIN categories c ON c.id = p.category_id
     JOIN brands b ON b.id = p.brand_id
     JOIN variants v ON v.product_id = p.id
     JOIN inventory i ON i.variant_id = v.id
     JOIN stores s ON s.id = i.store_id AND i.quantity > 0
     JOIN cities ci ON ci.id = s.city_id
     ${city ? `LEFT JOIN LATERAL (SELECT s2.name as store, m.name as mall, ct.name as city, 0.0 as distance_km
        FROM stores s2 JOIN cities ct ON ct.id=s2.city_id LEFT JOIN malls m ON m.id=s2.mall_id
        WHERE s2.city_id = ci.id LIMIT 1) n_stock ON true` : "LEFT JOIN LATERAL (SELECT s3.name as store, m3.name as mall, ct3.name as city, 0.0 as distance_km FROM stores s3 JOIN cities ct3 ON ct3.id=s3.city_id LEFT JOIN malls m3 ON m3.id=s3.mall_id LIMIT 1) n_stock ON true"}
     WHERE ${where.join(" AND ")}
     ORDER BY p.id, p.rating DESC
     LIMIT $${vals.length}`,
    vals,
  );

  return rows.map(toRecItem);
}

function toRecItem(r: Record<string, unknown>): RecItem {
  return {
    productId: Number(r.productId),
    name: String(r.name),
    slug: String(r.slug),
    brand: String(r.brand ?? ""),
    department: String(r.department),
    category: String(r.category),
    price: Number(r.price),
    compareAtPrice: Number(r.compareAtPrice ?? r.price),
    discount: Number(r.discount ?? 0),
    rating: Number(r.rating ?? 0),
    reviewCount: Number(r.reviewCount ?? 0),
    imageUrl: (r.imageUrl as string) ?? null,
    slot: "default",
    reason: "",
    inStock: true,
    nearestStore: r.store
      ? { store: String(r.store), mall: String(r.mall ?? ""), city: String(r.cityname), distanceKm: Number(r.distanceKm ?? 0) }
      : null,
  };
}

/**
 * Build a complete look for an occasion, plus clarifying questions if the
 * user's context is under-specified.
 */
export async function recommendLook(
  signals: PersonalSignals,
  input: { occasion: OccasionId; context?: string },
): Promise<LookRecommendation> {
  const occ = OCCASIONS[input.occasion];
  const q = occ.clarifyingQuestions.slice(0, 2);
  const top = await searchInStock({ department: occ.id, limit: 6, maxPrice: signals.budgetBand.clothingHr[1], city: signals.city });
  const itemPool = await searchInStock({ limit: 14, maxPrice: signals.budgetBand.footwearHr[1], city: signals.city });

  const base = itemPool.length ? itemPool : top;
  const items: RecItem[] = [];
  const slotOf = (i: number): string => base[i % base.length].slot.replace("default", "top");
  base.slice(0, 5).forEach((it, i) => {
    items.push({ ...it, slot: slotOf(i), reason: cohortReason(signals, it) });
  });

  const totalPrice = items.slice(0, 4).reduce((s, it) => s + it.price, 0);
  return {
    occasion: occ.label,
    occasionNote: occ.archetype,
    items,
    totalPrice,
    questionsAsked: q,
  };
}

function cohortReason(signals: PersonalSignals, item: RecItem): string {
  const cityStr = signals.city ? ` in ${signals.city}` : "";
  return `${COHORT_PROFILES[signals.cohort].rationale}${cityStr}`;
}

/**
 * Build the capsule wardrobe grouped by occasion (Layer A + C + strategy).
 */
export async function buildWardrobe(
  signals: PersonalSignals,
): Promise<WardrobeBuild> {
  const strategy = signals.wardrobeStrategy;
  const groups: WardrobeBuild["groups"] = [];
  const topOccasions: OccasionId[] = ["casual_weekend", "job_interview", "first_date", "festival", "monsoon", "gym"];

  for (const occId of topOccasions) {
    const occ = OCCASIONS[occId];
    const limit = strategy === "best_sellers" ? 2 : 3;
    const items = await searchInStock({ limit, city: signals.city });

    // Deterministic relevance ranking for the chosen strategy.
    const score = (it: RecItem): number => {
      let s = it.rating * 10;
      if (strategy === "best_sellers") s += Math.min(it.reviewCount, 500) / 10;
      if (strategy === "recommended") {
        if (signals.favouriteBrands.includes(it.brand)) s += 40;
        if (signals.styleVibes.length > 0) s += 10;
      }
      if (strategy === "mix") {
        if (signals.favouriteBrands.includes(it.brand)) s += 20;
        s += Math.min(it.reviewCount, 300) / 20;
      }
      return s;
    };
    const ranked = [...items].sort((a, b) => score(b) - score(a));
    const group = ranked.slice(0, 3);

    // Detect wardrobe gaps (Layer C): e.g. no rain-ready footwear for monsoon
    const gaps = detectGaps(occId, group);
    groups.push({ occasion: occ.label, items: group, gaps });
  }

  return { strategy, cohortLabel: cohortLabel(signals.cohort), groups };
}

function detectGaps(occ: OccasionId, items: RecItem[]): string[] {
  const gaps: string[] = [];
  if (occ === "monsoon" && !items.some((i) => /waterproof|boot|rain|quick/i.test(i.name + i.category))) {
    gaps.push("You have no rain-ready footwear");
  }
  if ((occ === "first_date" || occ === "job_interview") && items.length < 3) {
    gaps.push("Your look needs at least a top, bottom and shoes");
  }
  if (occ === "festival" && !items.some((i) => /ethnic|kurta|saree|lehenga/i.test(i.name + i.category))) {
    gaps.push("No festive ethnic piece for celebrations");
  }
  return gaps;
}
