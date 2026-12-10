import { CalendarCheck, LayoutDashboard, Mail, MessageSquare, NotebookPen, Search } from "lucide-react";

export const TOOLS = [
  {
    to: "/email",
    title: "Email Generator",
    description: "Draft professional emails in a Formal, Friendly or Persuasive tone.",
    icon: Mail,
  },
  {
    to: "/meetings",
    title: "Meeting Summarizer",
    description: "Turn raw notes into a summary with decisions, action items and deadlines.",
    icon: NotebookPen,
  },
  {
    to: "/planner",
    title: "Task Planner",
    description: "Organise tasks by priority and deadline into a daily or weekly schedule.",
    icon: CalendarCheck,
  },
  {
    to: "/research",
    title: "Research Assistant",
    description: "Explore a topic and get summarised findings with structured insights.",
    icon: Search,
  },
  {
    to: "/chat",
    title: "AI Chat",
    description: "Ask a workplace assistant anything about getting work done.",
    icon: MessageSquare,
  },
] as const;

export const NAV = [{ to: "/", title: "Dashboard", icon: LayoutDashboard }, ...TOOLS] as const;
