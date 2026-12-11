import { createFileRoute } from "@tanstack/react-router";
import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "@lovable.dev/ai-gateway";
import { aiRequestSchema, STREAM_ERROR_MARK } from "@/lib/ai-tools";
import { buildPrompt } from "@/lib/ai-prompts.server";
import { searchWeb, sourcesMarkdown, WebSearchError, type WebSource } from "@/lib/web-search.server";

function friendlyError(err: unknown): { message: string; status: number } {
  if (err instanceof WebSearchError) return { message: err.message, status: err.status };
  if (err instanceof PaymentRequiredError) {
    return { message: "AI usage credits have run out for this workspace. Add credits, then try again.", status: 402 };
  }
  if (err instanceof RateLimitError) {
    return { message: "The AI service is busy right now. Wait a moment, then try again.", status: 429 };
  }
  if (err instanceof GatewayError) {
    console.error("AI gateway error", err.code, err.httpStatus, err.ids);
    return { message: "The AI service could not complete this request. Please try again.", status: 502 };
  }
  console.error("AI route error", err);
  return { message: "Something went wrong while generating the response.", status: 500 };
}

export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return Response.json({ error: "Invalid request." }, { status: 400 });
        }
        const parsed = aiRequestSchema.safeParse(json);
        if (!parsed.success) {
          return Response.json(
            { error: "Some fields are missing or too long. Check your input and try again." },
            { status: 400 },
          );
        }
        const req = parsed.data;
        let sources: WebSource[] = [];
        if (req.tool === "research") {
          try {
            const query = `${req.topic} ${req.focus}`.trim().slice(0, 400);
            sources = await searchWeb(query, req.depth === "Brief" ? 5 : 8);
          } catch (err) {
            const { message, status } = friendlyError(err);
            return Response.json({ error: message }, { status });
          }
        }
        const { instructions, input } = buildPrompt(req, sources);

        let stream;
        try {
          stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions,
            input,
            reasoning: { effort: "low" },
          });
        } catch (err) {
          const { message, status } = friendlyError(err);
          return Response.json({ error: message }, { status });
        }

        const encoder = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              for await (const event of stream) {
                if (event.type === "response.output_text.delta") {
                  controller.enqueue(encoder.encode(event.delta));
                }
              }
              if (sources.length > 0) controller.enqueue(encoder.encode(sourcesMarkdown(sources)));
            } catch (err) {
              // Headers are already sent, so the failure travels inside the stream.
              controller.enqueue(encoder.encode(STREAM_ERROR_MARK + friendlyError(err).message));
            } finally {
              controller.close();
            }
          },
        });
        return new Response(body, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
