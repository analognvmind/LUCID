import { z } from "zod";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/perplexity";
const MAX_SNIPPET = 1500;

const resultSchema = z.object({
  title: z.string().catch("Untitled"),
  url: z.url(),
  snippet: z.string().catch(""),
  date: z.string().nullish().catch(null),
});
const responseSchema = z.object({ results: z.array(z.unknown()) });

export type WebSource = { title: string; url: string; snippet: string; date: string | null };

/** A failure whose message is safe to show to the person using the app. */
export class WebSearchError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Live web search through the Perplexity Search API (the only endpoint the managed connection allows). */
export async function searchWeb(query: string, maxResults: number): Promise<WebSource[]> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const perplexityKey = process.env["PERPLEXITY_API_KEY"];
  if (!lovableKey || !perplexityKey) {
    console.error("Web search is not configured: missing LOVABLE_API_KEY or PERPLEXITY_API_KEY");
    throw new WebSearchError("Web search is not set up for this app yet.", 500);
  }
  const res = await fetch(`${GATEWAY_URL}/search`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": perplexityKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, max_results: maxResults }),
  });
  if (!res.ok) {
    console.error(`Perplexity search failed [${res.status}]: ${await res.text()}`);
    if (res.status === 402) {
      throw new WebSearchError("Web search credits have run out for this workspace. Add credits, then try again.", 402);
    }
    if (res.status === 429) {
      throw new WebSearchError("The web search service is busy right now. Wait a moment, then try again.", 429);
    }
    throw new WebSearchError("The web search could not be completed. Please try again.", 502);
  }
  const parsed = responseSchema.safeParse(await res.json().catch(() => null));
  const sources: WebSource[] = [];
  for (const item of parsed.success ? parsed.data.results : []) {
    const r = resultSchema.safeParse(item);
    if (!r.success || !/^https?:\/\//.test(r.data.url)) continue;
    sources.push({
      title: r.data.title.replace(/[[\]\n]/g, " ").trim() || "Untitled",
      url: r.data.url,
      snippet: r.data.snippet.slice(0, MAX_SNIPPET),
      date: r.data.date ?? null,
    });
  }
  if (sources.length === 0) {
    throw new WebSearchError("The web search found no results for this topic. Try rewording it.", 404);
  }
  return sources;
}

/** Markdown list of the searched pages, appended to the briefing so links are never model-written. */
export function sourcesMarkdown(sources: WebSource[]): string {
  const lines = sources.map((s, i) => `${i + 1}. [${s.title}](${s.url.replace(/\(/g, "%28").replace(/\)/g, "%29")})${s.date ? ` — ${s.date}` : ""}`);
  return `\n\n## Sources\n${lines.join("\n")}\n`;
}
