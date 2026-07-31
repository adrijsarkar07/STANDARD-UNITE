import type { Metadata } from "next";
import AssistantPage from "@/components/assistant/assistant-page";

export const metadata: Metadata = {
  title: "Standard Unite AI Shopping Assistant — Unite Mart",
  description: "Chat with Standard Unite for personalized look recommendations, live store inventory in Indore, side-by-side product comparisons, and seamless in-store holds.",
};

export default function Page() {
  return <AssistantPage />;
}
