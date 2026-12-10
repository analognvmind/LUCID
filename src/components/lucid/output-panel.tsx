import { useState } from "react";
import { AlertTriangle, Eye, Loader2, Pencil, RotateCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { AiTool } from "@/hooks/use-ai-tool";
import { CopyButton } from "./copy-button";
import { Markdown } from "./markdown";

type Props = { ai: AiTool; title: string; emptyHint: string };

export function OutputPanel({ ai, title, emptyHint }: Props) {
  const [editing, setEditing] = useState(false);
  const busy = ai.status === "loading" || ai.status === "streaming";
  const hasOutput = ai.output.length > 0;

  return (
    <section aria-label={title} className="flex min-h-80 flex-col rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
        <h2 className="flex items-center gap-2 font-display text-sm font-semibold">
          {title}
          {ai.status === "streaming" && (
            <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
              <Loader2 className="size-3 animate-spin" /> Writing…
            </span>
          )}
        </h2>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!hasOutput || busy}
            onClick={() => setEditing((v) => !v)}
          >
            {editing ? <Eye /> : <Pencil />}
            {editing ? "Preview" : "Edit"}
          </Button>
          <CopyButton text={ai.output} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4" aria-live="polite">
        {ai.status === "error" && (
          <div role="alert" className="mb-4 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
            <div className="min-w-0 flex-1">
              <p className="font-medium">Couldn't generate a response</p>
              <p className="mt-0.5 text-muted-foreground">{ai.error}</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={ai.retry}>
              <RotateCw /> Retry
            </Button>
          </div>
        )}

        {ai.status === "loading" && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="size-6 animate-spin text-primary" />
            LUCID is thinking…
          </div>
        )}

        {!hasOutput && (ai.status === "idle" || ai.status === "done") && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
            <Sparkles className="size-6 text-primary" />
            <p className="text-sm font-medium">Nothing here yet</p>
            <p className="max-w-xs text-sm text-muted-foreground">{emptyHint}</p>
          </div>
        )}

        {hasOutput &&
          (editing && !busy ? (
            <Textarea
              aria-label={`Edit ${title.toLowerCase()}`}
              value={ai.output}
              onChange={(e) => ai.setOutput(e.target.value)}
              className="min-h-96 flex-1 resize-y font-mono text-sm leading-relaxed"
            />
          ) : (
            <Markdown>{ai.output}</Markdown>
          ))}
      </div>
    </section>
  );
}
