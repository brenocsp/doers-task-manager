import { describe, expect, it } from "vitest";
import { SAMPLE_BATCH, taskInputSchema } from "@/shared/task-schema";
import { SAMPLE_CONTENT, createSeededRandom, generateSampleSeeds } from "./sample-tasks";

const NOW = new Date("2026-12-08T12:00:00.000Z");
const FOURTEEN_DAYS = 14 * 24 * 60 * 60 * 1000;

describe("generateSampleSeeds (RN-11)", () => {
  it("creates 50 seeds with dates in the last 14 days, all before now", () => {
    const seeds = generateSampleSeeds({ now: NOW, random: createSeededRandom(1) });
    expect(seeds).toHaveLength(SAMPLE_BATCH);
    for (const seed of seeds) {
      expect(seed.createdAt.getTime()).toBeLessThan(NOW.getTime());
      expect(seed.createdAt.getTime()).toBeGreaterThanOrEqual(NOW.getTime() - FOURTEEN_DAYS);
    }
  });

  it("gives the same result for the same random seed (deterministic in tests)", () => {
    const first = generateSampleSeeds({ now: NOW, random: createSeededRandom(7) });
    const second = generateSampleSeeds({ now: NOW, random: createSeededRandom(7) });
    expect(second).toEqual(first);
  });

  it("includes tasks with and without a description", () => {
    const seeds = generateSampleSeeds({ now: NOW, random: createSeededRandom(3) });
    expect(seeds.some((seed) => seed.description === null)).toBe(true);
    expect(seeds.some((seed) => seed.description !== null)).toBe(true);
  });

  // AT-44
  it("every sample title and description passes the task rules", () => {
    for (const item of SAMPLE_CONTENT) {
      expect(taskInputSchema.safeParse(item).success).toBe(true);
    }
  });

  // AT-44 (F-21)
  it("the sample content is fictitious: no e-mails, phone numbers or web addresses", () => {
    const text = SAMPLE_CONTENT.map((item) => `${item.title} ${item.description ?? ""}`).join("\n");
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/); // e-mail
    expect(text).not.toMatch(/\+?\d[\d\s().-]{7,}\d/); // phone number
    expect(text).not.toMatch(/https?:\/\/|www\./i); // web address
  });
});
