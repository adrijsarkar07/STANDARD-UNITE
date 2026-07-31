import { AgentContext, AgentResponse } from "./types";

export async function runSalesAgent(
  ctx: AgentContext,
  recRes?: AgentResponse
): Promise<AgentResponse> {
  const city = ctx.city || "Indore";

  return {
    agent: "sales",
    replyText: `Here are the top 2 sneakers in stock at Zudio, Phoenix Citadel ${city} (2.1 km away). You can try them on in Fitting Room 3 or hold for 48 hours.`,
    events: [],
    productCards: recRes?.productCards || [],
    clarifyingQuestion: {
      question: "Are you styling these for a casual coffee date or daily college/office wear?",
      chips: ["Casual date night", "Daily office & walking", "Something sporty"],
    },
    crossSell: [
      { name: "Bamboo Anti-Odor Ankle Socks (Pack of 3)", price: 299, image: "🧦" },
      { name: "Sneaker Deep Clean Shield Spray 150ml", price: 349, image: "🧴" },
    ],
  };
}
