import { describe, it, expect } from "vitest";
import { rateLimitKey, checkRateLimit } from "@/lib/rate-limit";

describe("rate-limit", () => {
  describe("rateLimitKey", () => {
    it("joins parts with colons", () => {
      expect(rateLimitKey("auth-login", "127.0.0.1")).toBe("auth-login:127.0.0.1");
    });

    it("filters empty parts", () => {
      expect(rateLimitKey("checkout", "")).toBe("checkout");
    });
  });

  describe("checkRateLimit", () => {
    it("allows unknown scopes", async () => {
      const result = await checkRateLimit("unknown-scope", "test-key");
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(999);
    });

    it("tracks hits for a known scope", async () => {
      const key = rateLimitKey("auth-login", `test-${Date.now()}`);
      const r1 = await checkRateLimit("auth-login", key);
      expect(r1.allowed).toBe(true);
      expect(r1.remaining).toBeGreaterThanOrEqual(0);
    });
  });
});
