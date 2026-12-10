import type { FormEvent, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Loader2, Sparkles, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AiTool } from "@/hooks/use-ai-tool";
import { OutputPanel } from "./output-panel";

export function PageHeader({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <h1 className="font-display text-xl font-semibold sm:text-2xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  ai: AiTool;
  canSubmit: boolean;
  submitLabel: string;
  onSubmit: () => void;
  outputTitle: string;
  emptyHint: string;
  children: ReactNode;
};

/** Shared layout for every one-shot AI tool: input form on the left, editable output on the right. */
export function ToolPage(props: Props) {
  const { ai } = props;
  const busy = ai.status === "loading" || ai.status === "streaming";
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (props.canSubmit && !busy) props.onSubmit();
  };
  return (
    <>
      <PageHeader icon={props.icon} title={props.title} description={props.description} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <form onSubmit={submit} className="h-fit space-y-5 rounded-xl border bg-card p-4 sm:p-5">
          {props.children}
          <div className="flex gap-2">
            <Button type="submit" className="flex-1" disabled={!props.canSubmit || busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {busy ? "Generating…" : props.submitLabel}
            </Button>
            {busy && (
              <Button type="button" variant="outline" onClick={ai.stop}>
                <Square /> Stop
              </Button>
            )}
          </div>
        </form>
        <OutputPanel ai={ai} title={props.outputTitle} emptyHint={props.emptyHint} />
      </div>
    </>
  );
}

export function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {hint && <span className="ml-1.5 font-normal text-muted-foreground">{hint}</span>}
      </label>
      {children}
    </div>
  );
}
