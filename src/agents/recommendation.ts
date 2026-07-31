import { AgentContext, AgentResponse } from "./types";
import { COHORT_PROFILES } from "@/lib/recs/cohorts";
import { OCCASIONS } from "@/lib/recs/occasions";

export async function runRecommendationAgent(ctx: AgentContext): Promise<AgentResponse> {
  const cohort = COHORT_PROFILES["21-25"];
  const city = ctx.city || "Indore";

  return {
    agent: "recommendation",
    replyText: `Recommended top picks for ${cohort.label} in ${city}.`,
    events: [],
    productCards: [
      {
        id: 1,
        name: "Puma Smashic Retro Unisex Sneakers",
        brand: "Puma",
        price: 1999,
        compareAtPrice: 3999,
        discount: 50,
        rating: 4.6,
        reviews: 1420,
        store: `Zudio, Phoenix Citadel ${city}`,
        distance: "2.1 km",
        image: "👟",
        reason: `Trending with 21-25 in ${city} • High-cushion SoftFoam+`,
      },
      {
        id: 2,
        name: "Nike Court Vision Low Next Nature",
        brand: "Nike",
        price: 3995,
        compareAtPrice: 5695,
        discount: 30,
        rating: 4.8,
        reviews: 2890,
        store: `Zudio, Phoenix Citadel ${city}`,
        distance: "2.1 km",
        image: "👟",
        reason: "Crisp white retro leather • Matches saved beige chinos",
      },
    ],
  };
}
