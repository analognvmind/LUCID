import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { NotebookPen } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Field, ToolPage } from "@/components/lucid/tool-page";
import { useAiTool } from "@/hooks/use-ai-tool";

export const Route = createFileRoute("/meetings")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer — LUCID" },
      { name: "description", content: "Summarise meeting notes and extract decisions, action items and deadlines with AI." },
      { property: "og:title", content: "Meeting Notes Summarizer — LUCID" },
      { property: "og:description", content: "Summarise meeting notes and extract decisions, action items and deadlines with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MeetingsPage,
});

function MeetingsPage() {
  const ai = useAiTool();
  const [notes, setNotes] = useState("");
  return (
    <ToolPage
      icon={NotebookPen}
      title="Meeting Notes Summarizer"
      description="Paste raw notes or a transcript. LUCID extracts the summary, decisions, action items and deadlines."
      ai={ai}
      canSubmit={notes.trim().length > 0}
      submitLabel="Summarise notes"
      onSubmit={() => ai.run({ tool: "meeting", notes })}
      outputTitle="Meeting summary"
      emptyHint="Paste your meeting notes to get decisions, action items and deadlines."
    >
      <Field id="notes" label="Meeting notes">
        <Textarea id="notes" required value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={30000} rows={14} placeholder="Paste notes or a transcript here…" />
      </Field>
    </ToolPage>
  );
}
