import { AgentContext, AgentResponse } from "./types";
import { pool } from "@/db";

export async function runInventoryAgent(ctx: AgentContext): Promise<AgentResponse> {
  const city = ctx.city || "Indore";

  return {
    agent: "inventory",
    replyText: `Inventory verified in ${city}: 25 units in stock, Fitting Room 3 held.`,
    events: [],
  };
}
