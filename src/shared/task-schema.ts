import { z } from "zod";

/*
 * Business limits and validation rules shared by the form (browser) and the API (server).
 * One schema, used in both places, so the rules can never drift apart (RN-08, ADR-007).
 */

/** RN-01: maximum length of a title. */
export const TITLE_MAX = 120;
/** RN-02: maximum length of a description. */
export const DESCRIPTION_MAX = 1000;
/** RN-07: tasks per page in the list. */
export const PAGE_SIZE = 10;
/** Largest page a client may ask for (api-contract: limit 1..50). */
export const PAGE_SIZE_MAX = 50;
/** RN-11: sample tasks created per click. */
export const SAMPLE_BATCH = 50;
/** RN-14: maximum number of tasks in memory, deleted ones included. */
export const STORE_MAX_TASKS = 1000;
/** RN-13: log entries kept in memory. */
export const LOG_BUFFER_SIZE = 500;

/** RN-01: required, spaces at the ends removed, 1..120 characters. */
export const titleSchema = z
  .string({ error: "Title is required." })
  .trim()
  .min(1, "Title is required.")
  .max(TITLE_MAX, `Title must have at most ${TITLE_MAX} characters.`);

/** RN-02: optional, spaces at the ends removed, up to 1,000 characters; empty becomes null. */
export const descriptionSchema = z
  .string()
  .trim()
  .max(DESCRIPTION_MAX, "Description must have at most 1,000 characters.")
  .nullish()
  .transform((value) => (value ? value : null));

export const taskIdSchema = z.uuid({ error: "Invalid task id." });

/** Input of task.create, and of the form. */
export const taskInputSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
});

/** Input of task.update: the same rules plus the id of the task. */
export const taskUpdateSchema = taskInputSchema.extend({
  id: taskIdSchema,
});

export const taskIdInputSchema = z.object({ id: taskIdSchema });

/** Input of task.list (ADR-005). The cursor is opaque: the server checks it. */
export const listInputSchema = z.object({
  cursor: z.string().max(200).nullish(),
  limit: z.number().int().min(1).max(PAGE_SIZE_MAX).optional(),
});

/** What the user types (before trim and null conversion). */
export type TaskFormValues = z.input<typeof taskInputSchema>;
/** What the server receives after validation. */
export type TaskInput = z.output<typeof taskInputSchema>;
export type ListInput = z.output<typeof listInputSchema>;
