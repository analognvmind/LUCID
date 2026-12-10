import { z } from "zod";

/** Single control character the server writes before an error message inside a text stream. */
export const STREAM_ERROR_MARK = "\u001e";

export const EMAIL_TONES = ["Formal", "Friendly", "Persuasive"] as const;
export type EmailTone = (typeof EMAIL_TONES)[number];

export const PLAN_HORIZONS = ["Daily", "Weekly"] as const;
export type PlanHorizon = (typeof PLAN_HORIZONS)[number];

export const RESEARCH_DEPTHS = ["Brief", "Detailed"] as const;
export type ResearchDepth = (typeof RESEARCH_DEPTHS)[number];

const text = (max: number) => z.string().trim().min(1).max(max);
const optionalText = (max: number) => z.string().trim().max(max);

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: text(8000),
});
export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const aiRequestSchema = z.discriminatedUnion("tool", [
  z.object({
    tool: z.literal("email"),
    tone: z.enum(EMAIL_TONES),
    recipient: optionalText(200),
    purpose: text(4000),
    context: optionalText(4000),
  }),
  z.object({
    tool: z.literal("meeting"),
    notes: text(30000),
  }),
  z.object({
    tool: z.literal("planner"),
    horizon: z.enum(PLAN_HORIZONS),
    tasks: text(10000),
    constraints: optionalText(2000),
    today: text(40),
  }),
  z.object({
    tool: z.literal("research"),
    topic: text(500),
    focus: optionalText(2000),
    depth: z.enum(RESEARCH_DEPTHS),
  }),
  z.object({
    tool: z.literal("chat"),
    messages: z.array(chatMessageSchema).min(1).max(40),
  }),
]);
export type AiRequest = z.infer<typeof aiRequestSchema>;

export const aiErrorSchema = z.object({ error: z.string() });
