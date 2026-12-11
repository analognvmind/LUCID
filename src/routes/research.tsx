import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Segmented } from "@/components/lucid/segmented";
import { Field, ToolPage } from "@/components/lucid/tool-page";
import { useAiTool } from "@/hooks/use-ai-tool";
import { RESEARCH_DEPTHS, type ResearchDepth } from "@/lib/ai-tools";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant — LUCID" },
      { name: "description", content: "Research a topic with a live web search and get summarised findings with linked sources." },
      { property: "og:title", content: "AI Research Assistant — LUCID" },
      { property: "og:description", content: "Research a topic with a live web search and get summarised findings with linked sources." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResearchPage,
});

function ResearchPage() {
  const ai = useAiTool();
  const [topic, setTopic] = useState("");
  const [focus, setFocus] = useState("");
  const [depth, setDepth] = useState<ResearchDepth>("Brief");
  return (
    <ToolPage
      icon={Search}
      title="AI Research Assistant"
      description="Get a structured briefing on a topic. LUCID searches the live web, then summarises what it finds with numbered links to the sources. Check key facts in the originals."
      ai={ai}
      canSubmit={topic.trim().length > 0}
      submitLabel="Research topic"
      onSubmit={() => ai.run({ tool: "research", topic, focus, depth })}
      outputTitle="Research briefing"
      emptyHint="Enter a topic to search the web and get an overview, key findings and linked sources."
    >
      <Field id="topic" label="Topic">
        <Input id="topic" required value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={500} placeholder="e.g. Four-day work week in professional services" />
      </Field>
      <Field id="focus" label="Focus or questions" hint="(optional)">
        <Textarea id="focus" value={focus} onChange={(e) => setFocus(e.target.value)} maxLength={2000} rows={4} placeholder="What do you specifically want to understand or decide?" />
      </Field>
      <Segmented label="Depth" options={RESEARCH_DEPTHS} value={depth} onChange={setDepth} />
    </ToolPage>
  );
}
