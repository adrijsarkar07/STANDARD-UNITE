/**
 * Money helpers shared by Pricing agent, UI, and tests.
 * Deterministic — the Pricing agent never invents prices, it only computes.
 */
export function roundRupee(n: number): number {
  return Math.round(n);
}

/** Parse a budget range like "1000-2000" or "₹1000 – ₹2000". */
export function parseBudget(b: string): [number, number] | null {
  // Match two rupee values (each optionally prefixed with ₹/Rs.) separated by
  // a hyphen (-, –, —) or the word "to". Handles surrounding spaces.
  const nums = b.match(
    /(\d[\d,]*)\s*(?:[-–—\u2013\u2014]\s*|\bto\b\s*)\s*(?:₹|Rs\.?\s*)?(\d[\d,]*)/i,
  );
  if (nums) {
    const lo = Number(nums[1].replace(/,/g, ""));
    const hi = Number(nums[2].replace(/,/g, ""));
    if (Number.isFinite(lo) && Number.isFinite(hi)) return [lo, hi];
  }
  return null;
}

export function formatINR(n: number): string {
  return "₹" + roundRupee(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

/** Discount percent derived from MRP vs sale price. */
export function discountPercent(mrp: number, sale: number): number {
  if (!mrp || !sale) return 0;
  return Math.round(((mrp - sale) / mrp) * 100);
}

/** GST 5% inclusive is already baked into sale price; net-out not needed at display. */
export const DELIVERY_FREE_THRESHOLD = 499;
export const DELIVERY_FEE = 49;
