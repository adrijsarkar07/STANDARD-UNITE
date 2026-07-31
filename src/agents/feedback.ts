import { AgentContext, AgentResponse } from "./types";

export async function runFeedbackAgent(ctx: AgentContext): Promise<AgentResponse> {
  return {
    agent: "feedback",
    replyText: "Thank you for rating 5 stars! 240 loyalty points have been credited to your Gold Tier wallet balance.",
    events: [],
    action: "feedback_completed",
  };
}
