import { aiErrorSchema, STREAM_ERROR_MARK, type AiRequest } from "./ai-tools";

const GENERIC = "The request failed. Check your connection and try again.";

/** Streams a LUCID AI answer; calls onText with the full text so far and resolves with the final text. */
export async function streamAi(
  payload: AiRequest,
  onText: (full: string) => void,
  signal: AbortSignal,
): Promise<string> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!res.ok || !res.body) {
    const parsed = aiErrorSchema.safeParse(await res.json().catch(() => null));
    throw new Error(parsed.success ? parsed.data.error : GENERIC);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    full += decoder.decode(value, { stream: true });
    const mark = full.indexOf(STREAM_ERROR_MARK);
    if (mark >= 0) throw new Error(full.slice(mark + 1) || GENERIC);
    onText(full);
  }
  if (!full.trim()) throw new Error("The AI returned an empty response. Please try again.");
  return full;
}

export function isAbort(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}
