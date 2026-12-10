import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Loader2, MessageSquare, RotateCw, Send, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/lucid/copy-button";
import { Markdown } from "@/components/lucid/markdown";
import { PageHeader } from "@/components/lucid/tool-page";
import { isAbort, streamAi } from "@/lib/ai-client";
import type { ChatMessage } from "@/lib/ai-tools";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chat — LUCID" },
      { name: "description", content: "Chat with an AI workplace assistant about writing, planning, meetings and productivity." },
      { property: "og:title", content: "AI Chat — LUCID" },
      { property: "og:description", content: "Chat with an AI workplace assistant about writing, planning, meetings and productivity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "How do I run a shorter, more focused weekly team meeting?",
  "Help me prioritise when everything feels urgent.",
  "How should I give feedback on a colleague's report?",
];

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [partial, setPartial] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement | null>(null);

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, partial, busy]);

  const ask = (history: ChatMessage[]) => {
    const ac = new AbortController();
    controller.current = ac;
    setMessages(history);
    setError(null);
    setPartial("");
    setBusy(true);
    let latest = "";
    const finish = () => {
      if (latest.trim()) setMessages([...history, { role: "assistant", content: latest }]);
      setPartial("");
      setBusy(false);
    };
    streamAi(
      { tool: "chat", messages: history.slice(-40) },
      (full) => {
        latest = full;
        setPartial(full);
      },
      ac.signal,
    )
      .then(finish)
      .catch((err: unknown) => {
        finish();
        if (!isAbort(err)) setError(err instanceof Error ? err.message : "Something went wrong.");
      });
  };

  const send = (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    setDraft("");
    ask([...messages, { role: "user", content }]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(draft);
    }
  };
  const clear = () => {
    controller.current?.abort();
    setMessages([]);
    setError(null);
  };
  const lastIsUser = messages.at(-1)?.role === "user";

  return (
    <>
      <PageHeader
        icon={MessageSquare}
        title="AI Chat"
        description="An interactive workplace assistant for questions about writing, planning, meetings and getting work done."
      />
      <section aria-label="Conversation" className="flex h-[calc(100svh-19rem)] min-h-96 flex-col rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b px-4 py-2.5">
          <h2 className="font-display text-sm font-semibold">Conversation</h2>
          <Button type="button" variant="ghost" size="sm" onClick={clear} disabled={messages.length === 0 && !busy}>
            <Trash2 /> Clear
          </Button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
          {messages.length === 0 && !busy && (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <MessageSquare className="size-6 text-primary" />
              <p className="text-sm font-medium">Start a conversation</p>
              <p className="max-w-sm text-sm text-muted-foreground">Ask a question below, or try one of these.</p>
              <div className="flex max-w-xl flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full border px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary hover:text-foreground">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[85%] min-w-0 rounded-xl px-3.5 py-2.5", m.role === "user" ? "bg-primary text-primary-foreground" : "border bg-background")}>
                {m.role === "user" ? (
                  <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                ) : (
                  <>
                    <Markdown>{m.content}</Markdown>
                    <div className="mt-1 -ml-2">
                      <CopyButton text={m.content} />
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex justify-start">
              <div className="max-w-[85%] min-w-0 rounded-xl border bg-background px-3.5 py-2.5">
                {partial ? (
                  <Markdown>{partial}</Markdown>
                ) : (
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin text-primary" /> LUCID is thinking…
                  </span>
                )}
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <p className="min-w-0 flex-1 text-muted-foreground">{error}</p>
              {lastIsUser && (
                <Button type="button" variant="outline" size="sm" onClick={() => ask(messages)}>
                  <RotateCw /> Retry
                </Button>
              )}
            </div>
          )}
          <div ref={bottom} />
        </div>

        <form onSubmit={onSubmit} className="flex items-end gap-2 border-t p-3">
          <Textarea aria-label="Message" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} maxLength={8000} rows={1} placeholder="Ask about your work…" className="max-h-40 min-h-10 flex-1 resize-none" />
          {busy ? (
            <Button type="button" variant="outline" onClick={() => controller.current?.abort()}>
              <Square /> Stop
            </Button>
          ) : (
            <Button type="submit" disabled={!draft.trim()}>
              <Send /> Send
            </Button>
          )}
        </form>
      </section>
    </>
  );
}
