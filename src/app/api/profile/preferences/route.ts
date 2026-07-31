import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { pool } from "@/db";
import { requireSession } from "@/lib/session";
import { getCohort } from "@/lib/recs/cohorts";

// Onboarding / personalisation schema matching the UI. All fields optional
// except that the wardrobe strategy and consent are explicit.
const prefsSchema = z.object({
  dateOfBirth: z.string().datetime().or(z.string()).nullable().optional(),
  gender: z.string().max(24).nullable().optional(),
  city: z.string().max(80).nullable().optional(),
  pincode: z.string().max(10).nullable().optional(),
  sizeTop: z.string().max(12).nullable().optional(),
  sizeBottom: z.string().max(12).nullable().optional(),
  sizeShoe: z.string().max(12).nullable().optional(),
  preferredFit: z.enum(["slim", "regular", "oversized"]).nullable().optional(),
  styleVibes: z.array(z.string()).optional(),
  favouriteBrands: z.array(z.string()).optional(),
  budgetPerCategory: z.record(z.string(), z.tuple([z.number(), z.number()])).optional(),
  diet: z.enum(["veg", "non_veg", "vegan", "jain"]).nullable().optional(),
  householdSize: z.number().int().min(1).max(20).nullable().optional(),
  skinType: z.string().max(24).nullable().optional(),
  skincareConcerns: z.array(z.string()).optional(),
  occasionsInterest: z.array(z.string()).optional(),
  upcomingDates: z.array(z.object({ type: z.string(), date: z.string(), note: z.string().optional() })).optional(),
  whatsappOptIn: z.boolean().optional(),
  whatsappPhone: z.string().max(20).nullable().optional(),
  telegramOptIn: z.boolean().optional(),
  telegramUsername: z.string().max(64).nullable().optional(),
  personalizationConsent: z.boolean().optional(),
  wardrobeStrategy: z.enum(["best_sellers", "recommended", "mix"]).optional(),
  onboardingCompleted: z.boolean().optional(),
});

export async function GET() {
  try {
    const session = await requireSession();
    const { rows } = await pool.query(
      `SELECT up.*, c.cohort
       FROM user_profiles up
       LEFT JOIN cohort_assignments c ON c.user_id = up.user_id
       WHERE up.user_id = $1`,
      [session.id],
    );
    if (rows.length === 0) return NextResponse.json({ profile: null });
    const p = rows[0];
    return NextResponse.json({
      profile: {
        dateOfBirth: p.date_of_birth,
        gender: p.gender,
        city: p.city,
        pincode: p.pincode,
        sizeTop: p.size_top,
        sizeBottom: p.size_bottom,
        sizeShoe: p.size_shoe,
        preferredFit: p.preferred_fit,
        styleVibes: safeArr(p.style_vibes),
        favouriteBrands: safeArr(p.favourite_brands),
        budgetPerCategory: safeObj(p.budget_per_category),
        diet: p.diet,
        householdSize: p.household_size,
        skinType: p.skin_type,
        skincareConcerns: safeArr(p.skincare_concerns),
        occasionsInterest: safeArr(p.occasions_interest),
        upcomingDates: safeArr(p.upcoming_dates),
        whatsappOptIn: p.whatsapp_opt_in,
        whatsappPhone: p.whatsapp_phone,
        telegramOptIn: p.telegram_opt_in,
        telegramUsername: p.telegram_username,
        personalizationConsent: p.personalization_consent,
        wardrobeStrategy: p.wardrobe_strategy,
        onboardingCompleted: p.onboarding_completed,
        cohort: p.cohort ?? (p.date_of_birth ? getCohort(p.date_of_birth) : null),
      },
    });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("prefs GET:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await requireSession();
    const body = prefsSchema.parse(await request.json());

    // Revoking consent clears personalisation-derived choices except basics.
    const consent = body.personalizationConsent;

    await pool.query(
      `WITH upsert AS (
         INSERT INTO user_profiles (user_id, date_of_birth, gender, city, pincode,
           size_top, size_bottom, size_shoe, preferred_fit, style_vibes, favourite_brands,
           budget_per_category, diet, household_size, skin_type, skincare_concerns,
           occasions_interest, upcoming_dates, whatsapp_opt_in, whatsapp_phone,
           telegram_opt_in, telegram_username, personalization_consent, wardrobe_strategy,
           onboarding_completed, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
           $17, $18, $19, $20, $21, $22, $23, $24, $25, NOW())
         ON CONFLICT (user_id) DO UPDATE SET
           date_of_birth = EXCLUDED.date_of_birth,
           gender = EXCLUDED.gender,
           city = EXCLUDED.city,
           pincode = EXCLUDED.pincode,
           size_top = EXCLUDED.size_top,
           size_bottom = EXCLUDED.size_bottom,
           size_shoe = EXCLUDED.size_shoe,
           preferred_fit = EXCLUDED.preferred_fit,
           style_vibes = EXCLUDED.style_vibes,
           favourite_brands = EXCLUDED.favourite_brands,
           budget_per_category = EXCLUDED.budget_per_category,
           diet = EXCLUDED.diet,
           household_size = EXCLUDED.household_size,
           skin_type = EXCLUDED.skin_type,
           skincare_concerns = EXCLUDED.skincare_concerns,
           occasions_interest = EXCLUDED.occasions_interest,
           upcoming_dates = EXCLUDED.upcoming_dates,
           whatsapp_opt_in = EXCLUDED.whatsapp_opt_in,
           whatsapp_phone = EXCLUDED.whatsapp_phone,
           telegram_opt_in = EXCLUDED.telegram_opt_in,
           telegram_username = EXCLUDED.telegram_username,
           personalization_consent = EXCLUDED.personalization_consent,
           wardrobe_strategy = EXCLUDED.wardrobe_strategy,
           onboarding_completed = EXCLUDED.onboarding_completed,
           updated_at = NOW()
         RETURNING user_id, wardrobe_strategy, date_of_birth
       ) SELECT user_id, wardrobe_strategy, date_of_birth FROM upsert`,
      [
        session.id,
        body.dateOfBirth ?? null,
        body.gender ?? null,
        body.city ?? null,
        body.pincode ?? null,
        body.sizeTop ?? null,
        body.sizeBottom ?? null,
        body.sizeShoe ?? null,
        body.preferredFit ?? null,
        body.styleVibes ? JSON.stringify(body.styleVibes) : null,
        body.favouriteBrands ? JSON.stringify(body.favouriteBrands) : null,
        body.budgetPerCategory ? JSON.stringify(body.budgetPerCategory) : null,
        body.diet ?? null,
        body.householdSize ?? null,
        body.skinType ?? null,
        body.skincareConcerns ? JSON.stringify(body.skincareConcerns) : null,
        body.occasionsInterest ? JSON.stringify(body.occasionsInterest) : null,
        body.upcomingDates ? JSON.stringify(body.upcomingDates) : null,
        body.whatsappOptIn ?? false,
        body.whatsappPhone ?? null,
        body.telegramOptIn ?? false,
        body.telegramUsername ?? null,
        consent ?? false,
        body.wardrobeStrategy ?? null,
        body.onboardingCompleted ?? false,
      ],
    );

    // Derive cohort and persist assignment (used across all channels).
    const dob = body.dateOfBirth ? new Date(body.dateOfBirth) : null;
    const cohort = dob ? getCohort(dob) : null;
    const strategy = body.wardrobeStrategy ?? "mix";
    if (cohort) {
      await pool.query(
        `INSERT INTO cohort_assignments (user_id, cohort, strategy, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (user_id) DO UPDATE SET cohort = EXCLUDED.cohort,
           strategy = EXCLUDED.strategy, updated_at = NOW()`,
        [session.id, cohort, strategy],
      );
    }

    return NextResponse.json({ ok: true, cohort, strategy });
  } catch (err) {
    if ((err as Error).message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: err.issues }, { status: 400 });
    }
    console.error("prefs PUT:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function safeArr(v: unknown): string[] {
  if (!v) return [];
  try {
    const p = JSON.parse(String(v));
    return Array.isArray(p) ? p.map(String) : [];
  } catch {
    return [];
  }
}
function safeObj(v: unknown): Record<string, unknown> {
  if (!v) return {};
  try {
    return JSON.parse(String(v));
  } catch {
    return {};
  }
}
