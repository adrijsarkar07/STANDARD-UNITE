import { z } from "zod/v4";

export type AgentName =
  | "orchestrator"
  | "recommendation"
  | "inventory"
  | "sales"
  | "pricing"
  | "payment"
  | "feedback";

export interface PipelineEvent {
  step: AgentName;
  status: "running" | "completed" | "failed";
  message: string;
  timestamp: string;
  data?: any;
}

export interface AgentContext {
  userId?: number | null;
  sessionId: string;
  city?: string;
  channel?: "web" | "whatsapp" | "telegram";
  query: string;
}

export interface AgentResponse {
  agent: AgentName;
  replyText: string;
  events: PipelineEvent[];
  productCards?: any[];
  clarifyingQuestion?: { question: string; chips: string[] };
  crossSell?: any[];
  action?: string;
}
