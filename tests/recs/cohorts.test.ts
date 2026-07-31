import { describe, it, expect } from "vitest";
import { getCohort, COHORT_PROFILES, cohortLabel } from "@/lib/recs/cohorts";
import { OCCASIONS, OCCASION_IDS, getOccasion } from "@/lib/recs/occasions";

const d = (y: number) => new Date(`${y}-06-15`);

describe("age cohort derivation", () => {
  it("derives cohorts from date of birth", () => {
    expect(getCohort(d(2012))).toBe("13-15"); // 14
    expect(getCohort(d(2008))).toBe("16-20"); // 18
    expect(getCohort(d(2002))).toBe("21-25"); // 24
    expect(getCohort(d(1994))).toBe("26-35"); // 32
    expect(getCohort(d(1982))).toBe("36-50"); // 44
    expect(getCohort(d(1965))).toBe("50+"); // 61
  });

  it("falls back for missing DOB", () => {
    expect(getCohort(null)).toBe("21-25");
  });

  it("has a profile for every cohort", () => {
    for (const id of ["13-15", "16-20", "21-25", "26-35", "36-50", "50+"]) {
      expect(COHORT_PROFILES[id as keyof typeof COHORT_PROFILES]).toBeDefined();
    }
  });

  it("labels cohorts", () => {
    expect(cohortLabel("16-20")).toBe("Young adults");
  });

  it("defines price-sensitivity + budget bands", () => {
    for (const id of Object.keys(COHORT_PROFILES) as Array<keyof typeof COHORT_PROFILES>) {
      const p = COHORT_PROFILES[id];
      expect(["high", "medium", "low"]).toContain(p.priceSensitivity);
      expect(p.budgetBand.clothingHr[0]).toBeLessThan(p.budgetBand.clothingHr[1]);
    }
  });
});

describe("occasion profiles", () => {
  it("covers all locked situations", () => {
    const ids = OCCASION_IDS;
    for (const id of [
      "first_date", "dinner_date", "college_fest", "job_interview", "wedding_sangeet",
      "gym", "trek", "monsoon", "travel", "exam_week", "family_function", "casual_weekend",
    ]) {
      expect(ids).toContain(id);
    }
    // festival is an alias, so ensure it exists too
    expect(getOccasion("festival")).toBeDefined();
  });

  it("first date offers clarifying questions and gifting", () => {
    const firstDate = getOccasion("first_date")!;
    expect(firstDate.clarifyingQuestions.length).toBeGreaterThan(0);
    expect(firstDate.giftEligible).toBe(true);
  });

  it("monsoon has a weather rule", () => {
    expect(getOccasion("monsoon")!.weatherRule).toBe("prioritise waterproof/quick-dry");
  });
});
