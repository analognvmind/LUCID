import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { TOOLS } from "@/lib/nav";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LUCID — Think clearly. Work smarter." },
      { name: "description", content: "AI workplace assistant: email generator, meeting summarizer, task planner, research assistant and chat." },
      { property: "og:title", content: "LUCID — Think clearly. Work smarter." },
      { property: "og:description", content: "AI workplace assistant: email generator, meeting summarizer, task planner, research assistant and chat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  return (
    <>
      <div className="mb-8 max-w-2xl">
        <p className="font-display text-xs font-semibold tracking-[0.25em] text-primary">LUCID</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Think clearly. Work smarter.
        </h1>
        <p className="mt-3 text-muted-foreground">
          Your AI workspace for everyday knowledge work. Pick a tool to draft, summarise, plan,
          research or ask a question.
        </p>
      </div>
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">Tools</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <li key={tool.to}>
            <Link to={tool.to} className="group flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-ring">
              <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                <tool.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold">{tool.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{tool.description}</p>
              <span className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                Open
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
