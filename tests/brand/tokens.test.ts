import { describe, it, expect } from "vitest";
import { tokens, BRAND } from "@/lib/tokens";
import { DEPARTMENTS, INDIAN_BRANDS } from "@/lib/taxonomy";

describe("design system tokens", () => {
  it("exposes the locked brand colours", () => {
    expect(tokens.color.primary).toBe("#2874F0");
    expect(tokens.color.primaryLight).toBe("#EAF3FF");
    expect(tokens.color.success).toBe("#1BA672");
    expect(tokens.color.error).toBe("#E5313D");
    expect(tokens.color.warning).toBe("#F5A623");
    expect(tokens.color.text).toBe("#14181F");
    expect(tokens.color.textSecondary).toBe("#5A6473");
    expect(tokens.color.border).toBe("#DCE6F5");
  });

  it("defines radius tokens", () => {
    expect(tokens.radius.card).toBe("12px");
    expect(tokens.radius.pill).toBe("999px");
  });

  it("defines typography families", () => {
    expect(tokens.font.heading).toContain("Fraunces");
    expect(tokens.font.body).toContain("Inter");
  });

  it("defines the brand asset paths", () => {
    expect(BRAND.name).toBe("Unite Mart");
    expect(BRAND.assistant).toBe("Standard Unite");
    expect(BRAND.avatar).toBe("/icons/icon.svg");
    expect(BRAND.logo).toBe("/brand/logo.svg");
  });
});

describe("taxonomy", () => {
  it("has exactly five departments in the locked order", () => {
    expect(DEPARTMENTS.map((d) => d.slug)).toEqual([
      "grocery",
      "clothes",
      "sports-accessories",
      "shoes",
      "fashion",
    ]);
  });

  it("each department has categories", () => {
    for (const dept of DEPARTMENTS) {
      expect(dept.categories.length).toBeGreaterThan(0);
    }
  });

  it("includes Indian retail brands", () => {
    for (const brand of ["Zudio", "Reliance Trends", "Decathlon", "Bata", "Nykaa", "Mamaearth", "Amul"]) {
      expect(INDIAN_BRANDS).toContain(brand);
    }
  });
});
