import "server-only";
import { SAMPLE_BATCH } from "@/shared/task-schema";
import type { TaskSeed } from "./task-repository";

/*
 * Fictitious sample tasks (RN-11, QA-09). All titles and descriptions are made up: no real
 * people, companies, e-mails or phone numbers (F-21). About one in four has no description, so
 * both kinds of card appear.
 */

export const SAMPLE_CONTENT: ReadonlyArray<{ title: string; description: string | null }> = [
  {
    title: "Prepare the quarterly review",
    description:
      "Collect the numbers from the sales dashboard and write three key messages for the team.",
  },
  { title: "Book a room for the workshop", description: null },
  {
    title: "Review the onboarding checklist",
    description: "Check that every step still matches the current tools.",
  },
  {
    title: "Update the project roadmap",
    description: "Move the delayed items to next quarter and add the new requests.",
  },
  {
    title: "Write the release notes",
    description: "Summarize the three main changes in plain language.",
  },
  { title: "Plan the team lunch", description: null },
  {
    title: "Clean up the shared drive",
    description: "Archive folders that were not opened this year.",
  },
  {
    title: "Draft the customer survey",
    description: "Ten questions at most; keep it under five minutes.",
  },
  { title: "Fix the typo on the landing page", description: null },
  {
    title: "Prepare slides for the monthly meeting",
    description: "Use the new template and keep it to eight slides.",
  },
  {
    title: "Test the new expense form",
    description: "Try a normal expense, a foreign currency expense and an empty form.",
  },
  { title: "Read the design system update", description: null },
  {
    title: "Schedule interviews for the analyst role",
    description: "Three slots per day, Tuesday to Thursday.",
  },
  { title: "Order new notebooks for the office", description: null },
  {
    title: "Map the current sales process",
    description: "Draw each step from first contact to signed contract.",
  },
  {
    title: "Compare two dashboard tools",
    description: "Price, learning curve and data connectors.",
  },
  {
    title: "Reply to the partnership proposal",
    description: "Ask for a short call before giving an answer.",
  },
  { title: "Back up the team calendar", description: null },
  {
    title: "Write the FAQ for the new feature",
    description: "Start with the five questions support hears most.",
  },
  {
    title: "Organize the knowledge base",
    description: "Group articles by topic and remove duplicates.",
  },
  {
    title: "Prepare the budget proposal",
    description: "Include a low, a medium and a high scenario.",
  },
  {
    title: "Check the accessibility of the forms",
    description: "Labels, keyboard use and error messages.",
  },
  { title: "Rename the files in the reports folder", description: null },
  {
    title: "Collect feedback from the pilot users",
    description: "Short interviews, fifteen minutes each.",
  },
  { title: "Update the team wiki", description: "Add the new on-call rotation and contact rules." },
  { title: "Archive last year's projects", description: null },
  {
    title: "Plan the data migration test",
    description: "Run it first on a copy with fictitious records.",
  },
  { title: "Write the meeting minutes", description: "Decisions, owners and dates only." },
  { title: "Review the pull request for the login page", description: null },
  {
    title: "Prepare the welcome kit for new hires",
    description: "Laptop setup guide, first-week agenda and a mug.",
  },
  {
    title: "Estimate the effort for the new report",
    description: "Break it into tasks of at most one day.",
  },
  { title: "Set up the weekly status email", description: null },
  {
    title: "Measure the page load time",
    description: "Compare the list page before and after the change.",
  },
  {
    title: "Clean up old feature flags",
    description: "Remove flags that have been on for more than three months.",
  },
  {
    title: "Prepare the demo for Friday",
    description: "Show create, edit and delete with sample data.",
  },
  { title: "Review the contract template", description: null },
  { title: "Translate the help page", description: "Start with the most visited sections." },
  {
    title: "Run the quarterly security checklist",
    description: "Passwords, access reviews and software updates.",
  },
  {
    title: "Write a short guide for the new tool",
    description: "One page, with screenshots of the three main screens.",
  },
  { title: "Plan the next team offsite", description: null },
];

const DAY = 24 * 60 * 60 * 1000;
/** RN-11: sample dates are spread over the last 14 days. */
const SPREAD_DAYS = 14;

/**
 * Creates `count` sample seeds with creation dates in the last 14 days (D-2). `random` returns
 * a number in [0, 1); tests pass a seeded one so the result is always the same.
 */
export function generateSampleSeeds({
  now,
  random,
  count = SAMPLE_BATCH,
}: {
  now: Date;
  random: () => number;
  count?: number;
}): TaskSeed[] {
  return Array.from({ length: count }, () => {
    const content =
      SAMPLE_CONTENT[Math.floor(random() * SAMPLE_CONTENT.length)] ?? SAMPLE_CONTENT[0]!;
    const ageInMilliseconds = Math.floor(random() * SPREAD_DAYS * DAY) + 1; // always in the past
    return {
      title: content.title,
      description: content.description,
      createdAt: new Date(now.getTime() - ageInMilliseconds),
    };
  });
}

/** Small deterministic random generator (mulberry32), for tests. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
