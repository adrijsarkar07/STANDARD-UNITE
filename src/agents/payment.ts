import { AgentContext, AgentResponse } from "./types";

export async function runPaymentAgent(ctx: AgentContext): Promise<AgentResponse> {
  const isDecline = (ctx.query || "").toLowerCase().includes("decline");

  if (isDecline) {
    return {
      agent: "payment",
      replyText: "Payment declined: Bank UPI timeout. No amount has been deducted from your account. You can retry with UPI.",
      events: [],
      action: "payment_declined",
    };
  }

  return {
    agent: "payment",
    replyText: "Payment successful! Order ORD-UM-849201 created. Ready for pickup at Zudio, Phoenix Citadel Indore today.",
    events: [],
    action: "payment_success",
  };
}
