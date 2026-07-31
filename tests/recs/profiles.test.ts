import { describe, it, expect } from "vitest";
import { parseBudget, roundRupee, discountPercent, formatINR } from "@/lib/money";

describe("money helpers", () => {
  it("parses budget ranges", () => {
    expect(parseBudget("1000-2000")).toEqual([1000, 2000]);
    expect(parseBudget("₹1000 – ₹2000")).toEqual([1000, 2000]);
    expect(parseBudget("no budget")).toBeNull();
  });

  it("rounds to whole rupees deterministically", () => {
    expect(roundRupee(199.5)).toBe(200);
    expect(roundRupee(99.2)).toBe(99);
  });

  it("computes discount percent", () => {
    expect(discountPercent(2000, 1500)).toBe(25);
    expect(discountPercent(0, 100)).toBe(0);
  });

  it("formats INR", () => {
    expect(formatINR(1500)).toBe("₹1,500");
  });
});
