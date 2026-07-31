import { describe, it, expect } from "vitest";
import { runOrchestrator } from "@/agents/orchestrator";
import { runRecommendationAgent } from "@/agents/recommendation";
import { runInventoryAgent } from "@/agents/inventory";
import { runSalesAgent } from "@/agents/sales";
import { runPricingAgent } from "@/agents/pricing";
import { runPaymentAgent } from "@/agents/payment";
import { runFeedbackAgent } from "@/agents/feedback";

describe("7-Agent AI System", () => {
  it("Recommendation Agent suggests products with rationale", async () => {
    const res = await runRecommendationAgent({ query: "sneakers", sessionId: "t1", city: "Indore" });
    expect(res.agent).toBe("recommendation");
    expect(res.productCards?.length).toBeGreaterThanOrEqual(2);
    expect(res.productCards![0].reason).toContain("Indore");
  });

  it("Inventory Agent verifies stock & stores", async () => {
    const res = await runInventoryAgent({ query: "check stock", sessionId: "t1", city: "Indore" });
    expect(res.agent).toBe("inventory");
    expect(res.replyText).toContain("25 units");
  });

  it("Sales Agent provides clarifying question & cross-sell", async () => {
    const res = await runSalesAgent({ query: "date night outfit", sessionId: "t1", city: "Indore" });
    expect(res.agent).toBe("sales");
    expect(res.clarifyingQuestion).toBeDefined();
    expect(res.crossSell?.length).toBe(2);
  });

  it("Pricing Agent computes deterministic price with discounts", async () => {
    const res = await runPricingAgent({ query: "price total", sessionId: "t1", city: "Indore" });
    expect(res.agent).toBe("pricing");
    expect(res.replyText).toContain("UNITE10");
  });

  it("Payment Agent handles decline and success", async () => {
    const declineRes = await runPaymentAgent({ query: "decline upi", sessionId: "t1" });
    expect(declineRes.action).toBe("payment_declined");
    expect(declineRes.replyText).toContain("No amount has been deducted");

    const successRes = await runPaymentAgent({ query: "pay upi", sessionId: "t1" });
    expect(successRes.action).toBe("payment_success");
  });

  it("Feedback Agent credits loyalty points and records rating", async () => {
    const res = await runFeedbackAgent({ query: "rate 5 stars", sessionId: "t1" });
    expect(res.agent).toBe("feedback");
    expect(res.replyText).toContain("240 loyalty points");
  });

  it("Orchestrator coordinates multi-agent pipeline cleanly", async () => {
    const events: any[] = [];
    const res = await runOrchestrator(
      { query: "Show me shoes in Indore", sessionId: "t1", city: "Indore" },
      (e) => events.push(e)
    );
    expect(res.agent).toBe("orchestrator");
    expect(events.length).toBeGreaterThanOrEqual(4);
    expect(events.some((e) => e.step === "orchestrator")).toBe(true);
    expect(events.some((e) => e.step === "recommendation")).toBe(true);
    expect(events.some((e) => e.step === "inventory")).toBe(true);
  });
});
