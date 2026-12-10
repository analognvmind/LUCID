import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Segmented } from "@/components/lucid/segmented";
import { Field, ToolPage } from "@/components/lucid/tool-page";
import { useAiTool } from "@/hooks/use-ai-tool";
import { PLAN_HORIZONS, type PlanHorizon } from "@/lib/ai-tools";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Task Planner — LUCID" },
      { name: "description", content: "Organise tasks by priority and deadline into a daily or weekly schedule with AI." },
      { property: "og:title", content: "AI Task Planner — LUCID" },
      { property: "og:description", content: "Organise tasks by priority and deadline into a daily or weekly schedule with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PlannerPage,
});

function PlannerPage() {
  const ai = useAiTool();
  const [horizon, setHorizon] = useState<PlanHorizon>("Daily");
  const [tasks, setTasks] = useState("");
  const [constraints, setConstraints] = useState("");
  const submit = () => {
    const today = new Date().toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    ai.run({ tool: "planner", horizon, tasks, constraints, today });
  };
  return (
    <ToolPage
      icon={CalendarCheck}
      title="AI Task Planner"
      description="List your tasks with any priorities and deadlines. LUCID orders them into a daily or weekly schedule."
      ai={ai}
      canSubmit={tasks.trim().length > 0}
      submitLabel="Build schedule"
      onSubmit={submit}
      outputTitle="Schedule"
      emptyHint="Add your tasks, one per line, to get a prioritised schedule."
    >
      <Segmented label="Schedule type" options={PLAN_HORIZONS} value={horizon} onChange={setHorizon} />
      <Field id="tasks" label="Tasks">
        <Textarea id="tasks" required value={tasks} onChange={(e) => setTasks(e.target.value)} maxLength={10000} rows={9} placeholder={"One task per line, e.g.\nFinish Q3 report — high priority, due Friday\nReview vendor contract — due Wednesday"} />
      </Field>
      <Field id="constraints" label="Working hours and constraints" hint="(optional)">
        <Textarea id="constraints" value={constraints} onChange={(e) => setConstraints(e.target.value)} maxLength={2000} rows={3} placeholder="e.g. 9:00–17:30, meetings Tuesday 14:00–16:00" />
      </Field>
    </ToolPage>
  );
}
