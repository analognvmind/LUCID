import { describe, expect, it } from "vitest";
import { aiRequestSchema } from "@/lib/ai-tools";
import { buildPrompt } from "@/lib/ai-prompts.server";

describe("email generator", () => {
  const base = { tool: "email", recipient: "", purpose: "Ask for a meeting", context: "" };

  it("accepts the Formal, Friendly and Persuasive tones", () => {
    for (const tone of ["Formal", "Friendly", "Persuasive"]) {
      expect(aiRequestSchema.safeParse({ ...base, tone }).success).toBe(true);
    }
  });

  it("rejects any other tone", () => {
    expect(aiRequestSchema.safeParse({ ...base, tone: "Angry" }).success).toBe(false);
  });
});

describe("task planner", () => {
  const base = { tool: "planner", tasks: "Write report", constraints: "", today: "Monday" };

  it("offers daily and weekly schedules only", () => {
    expect(aiRequestSchema.safeParse({ ...base, horizon: "Daily" }).success).toBe(true);
    expect(aiRequestSchema.safeParse({ ...base, horizon: "Weekly" }).success).toBe(true);
    expect(aiRequestSchema.safeParse({ ...base, horizon: "Monthly" }).success).toBe(false);
  });
});

describe("meeting summarizer", () => {
  it("asks for decisions, action items and deadlines", () => {
    const { instructions } = buildPrompt({ tool: "meeting", notes: "We met." });
    for (const section of ["## Key decisions", "## Action items", "## Deadlines"]) {
      expect(instructions).toContain(section);
    }
  });
});
