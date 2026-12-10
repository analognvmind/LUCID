import { useCallback, useEffect, useRef, useState } from "react";
import { isAbort, streamAi } from "@/lib/ai-client";
import type { AiRequest } from "@/lib/ai-tools";

export type AiStatus = "idle" | "loading" | "streaming" | "done" | "error";

export type AiTool = {
  output: string;
  setOutput: (value: string) => void;
  status: AiStatus;
  error: string | null;
  run: (payload: AiRequest) => void;
  retry: () => void;
  stop: () => void;
};

/** One-shot AI generation with streaming text, an editable result, and explicit stop. */
export function useAiTool(): AiTool {
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<AiStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const last = useRef<AiRequest | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const run = useCallback((payload: AiRequest) => {
    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;
    last.current = payload;
    setOutput("");
    setError(null);
    setStatus("loading");
    let received = false;
    streamAi(
      payload,
      (full) => {
        received = true;
        setOutput(full);
        setStatus("streaming");
      },
      ac.signal,
    )
      .then(() => setStatus("done"))
      .catch((err: unknown) => {
        if (controller.current !== ac) return;
        if (isAbort(err)) {
          setStatus(received ? "done" : "idle");
          return;
        }
        setError(err instanceof Error ? err.message : "Something went wrong.");
        setStatus("error");
      });
  }, []);

  const retry = useCallback(() => {
    if (last.current) run(last.current);
  }, [run]);

  const stop = useCallback(() => controller.current?.abort(), []);

  return { output, setOutput, status, error, run, retry, stop };
}
