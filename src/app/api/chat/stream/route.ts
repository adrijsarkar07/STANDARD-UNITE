import { NextRequest } from "next/server";
import { runOrchestrator } from "@/agents/orchestrator";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const query = body.query || "Show me sneakers in Indore";
    const city = body.city || "Indore";
    const channel = body.channel || "web";

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: string, data: any) => {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        };

        sendEvent("start", { turnId: `turn-${Date.now()}` });

        try {
          const res = await runOrchestrator(
            { query, city, channel, sessionId: "sess_stream_1" },
            (pipelineEvent) => {
              sendEvent("status", {
                agent: pipelineEvent.step,
                status: pipelineEvent.status,
                message: pipelineEvent.message,
              });
            }
          );

          sendEvent("final", res);
          sendEvent("done", { ok: true });
        } catch (err: any) {
          sendEvent("error", { message: err.message || "Agent execution failed" });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
