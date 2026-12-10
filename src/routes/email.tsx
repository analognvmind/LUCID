import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Segmented } from "@/components/lucid/segmented";
import { Field, ToolPage } from "@/components/lucid/tool-page";
import { useAiTool } from "@/hooks/use-ai-tool";
import { EMAIL_TONES, type EmailTone } from "@/lib/ai-tools";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — LUCID" },
      { name: "description", content: "Generate professional emails in a Formal, Friendly or Persuasive tone with AI." },
      { property: "og:title", content: "Smart Email Generator — LUCID" },
      { property: "og:description", content: "Generate professional emails in a Formal, Friendly or Persuasive tone with AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EmailPage,
});

function EmailPage() {
  const ai = useAiTool();
  const [tone, setTone] = useState<EmailTone>("Formal");
  const [recipient, setRecipient] = useState("");
  const [purpose, setPurpose] = useState("");
  const [context, setContext] = useState("");
  return (
    <ToolPage
      icon={Mail}
      title="Smart Email Generator"
      description="Describe what you need to say and LUCID drafts a ready-to-send email in the tone you choose."
      ai={ai}
      canSubmit={purpose.trim().length > 0}
      submitLabel="Generate email"
      onSubmit={() => ai.run({ tool: "email", tone, recipient, purpose, context })}
      outputTitle="Email draft"
      emptyHint="Fill in the purpose of your email and choose a tone to get a draft."
    >
      <Segmented label="Tone" options={EMAIL_TONES} value={tone} onChange={setTone} />
      <Field id="recipient" label="Recipient" hint="(optional)">
        <Input id="recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} maxLength={200} placeholder="e.g. Head of Procurement at a supplier" />
      </Field>
      <Field id="purpose" label="Purpose and key points">
        <Textarea id="purpose" required value={purpose} onChange={(e) => setPurpose(e.target.value)} maxLength={4000} rows={5} placeholder="What should this email achieve? List the points to cover." />
      </Field>
      <Field id="context" label="Extra context" hint="(optional)">
        <Textarea id="context" value={context} onChange={(e) => setContext(e.target.value)} maxLength={4000} rows={3} placeholder="Background, previous messages, names, dates…" />
      </Field>
    </ToolPage>
  );
}
