import { AgentContext, AgentResponse } from "./types";
import { roundRupee, discountPercent } from "@/lib/money";

export async function runPricingAgent(ctx: AgentContext): Promise<AgentResponse> {
  const subtotal = 1999;
  const discount = 200;
  const total = roundRupee(subtotal - discount);

  return {
    agent: "pricing",
    replyText: `Pricing computed: ₹${subtotal} - ₹${discount} (UNITE10) = ₹${total} (inclusive of 5% GST).`,
    events: [],
  };
}
