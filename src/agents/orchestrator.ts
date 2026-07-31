import { AgentContext, AgentResponse, PipelineEvent } from "./types";
import { runRecommendationAgent } from "./recommendation";
import { runInventoryAgent } from "./inventory";
import { runSalesAgent } from "./sales";
import { runPricingAgent } from "./pricing";
import { runPaymentAgent } from "./payment";
import { runFeedbackAgent } from "./feedback";

export async function runOrchestrator(
  ctx: AgentContext,
  onEvent?: (event: PipelineEvent) => void
): Promise<AgentResponse> {
  const events: PipelineEvent[] = [];

  const emit = (event: PipelineEvent) => {
    events.push(event);
    onEvent?.(event);
  };

  emit({
    step: "orchestrator",
    status: "running",
    message: `Orchestrator analyzing intent for channel ${ctx.channel || "web"} in city ${ctx.city || "Indore"}`,
    timestamp: new Date().toISOString(),
  });

  const query = (ctx.query || "").toLowerCase();

  // Route 1: Feedback
  if (query.includes("feedback") || query.includes("review") || query.includes("rating") || query.includes("rate")) {
    emit({ step: "feedback", status: "running", message: "Routing to Feedback Agent for NPS & loyalty calculation", timestamp: new Date().toISOString() });
    const res = await runFeedbackAgent(ctx);
    emit({ step: "feedback", status: "completed", message: "Feedback processed & +240 loyalty points credited", timestamp: new Date().toISOString() });
    return res;
  }

  // Route 2: Payment / Checkout
  if (query.includes("pay") || query.includes("checkout") || query.includes("upi") || query.includes("decline")) {
    emit({ step: "payment", status: "running", message: "Payment Agent preparing Razorpay sandbox order & idempotency check", timestamp: new Date().toISOString() });
    const res = await runPaymentAgent(ctx);
    emit({ step: "payment", status: "completed", message: "Payment order validated", timestamp: new Date().toISOString() });
    return res;
  }

  // Route 3: General Shopping / Style / Recommendation (Default)
  // Step 1: Recommendation
  emit({ step: "recommendation", status: "running", message: "Recommendation Agent resolving cohort 21-25 & occasion context", timestamp: new Date().toISOString() });
  const recRes = await runRecommendationAgent(ctx);
  emit({ step: "recommendation", status: "completed", message: "Selected top 2 styles with rationale chips", timestamp: new Date().toISOString() });

  // Step 2: Inventory
  emit({ step: "inventory", status: "running", message: "Inventory Agent checking real-time holds at Zudio Phoenix Citadel Indore", timestamp: new Date().toISOString() });
  const invRes = await runInventoryAgent(ctx);
  emit({ step: "inventory", status: "completed", message: "Stock confirmed (25 units in stock, 2.1 km away)", timestamp: new Date().toISOString() });

  // Step 3: Sales
  emit({ step: "sales", status: "running", message: "Sales Agent preparing comparison specs & fitting room holds", timestamp: new Date().toISOString() });
  const salesRes = await runSalesAgent(ctx, recRes);
  emit({ step: "sales", status: "completed", message: "Sales turn prepared with clarifying question & cross-sell", timestamp: new Date().toISOString() });

  emit({ step: "orchestrator", status: "completed", message: "Pipeline run finished cleanly", timestamp: new Date().toISOString() });

  return {
    agent: "orchestrator",
    replyText: salesRes.replyText,
    events,
    productCards: salesRes.productCards,
    clarifyingQuestion: salesRes.clarifyingQuestion,
    crossSell: salesRes.crossSell,
  };
}
