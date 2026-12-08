import "server-only";
import {
  PAGE_SIZE,
  listInputSchema,
  taskIdInputSchema,
  taskInputSchema,
  taskUpdateSchema,
} from "@/shared/task-schema";
import { generateSampleSeeds } from "@/server/tasks/sample-tasks";
import { runDomain } from "../domain-errors";
import { publicProcedure, router } from "../init";

/**
 * Task operations (api-contract.md). Every input is validated by Zod before it reaches the
 * repository (RN-08, RNF-07); the repository applies the business rules.
 */
export const taskRouter = router({
  /** RF-TSK-02, RF-TSK-07: one page of active tasks, newest first. */
  list: publicProcedure
    .input(listInputSchema)
    .query(({ ctx, input }) =>
      runDomain(() =>
        ctx.repository.list({ cursor: input.cursor ?? null, limit: input.limit ?? PAGE_SIZE }),
      ),
    ),

  /** RF-TSK-05 */
  byId: publicProcedure
    .input(taskIdInputSchema)
    .query(({ ctx, input }) => runDomain(() => ctx.repository.getById(input.id))),

  /** RF-TSK-01 */
  create: publicProcedure
    .input(taskInputSchema)
    .mutation(({ ctx, input }) => runDomain(() => ctx.repository.create(input))),

  /** RF-TSK-03 */
  update: publicProcedure
    .input(taskUpdateSchema)
    .mutation(({ ctx, input: { id, ...fields } }) =>
      runDomain(() => ctx.repository.update(id, fields)),
    ),

  /** RF-TSK-04: soft delete (RN-10, ADR-004). */
  delete: publicProcedure
    .input(taskIdInputSchema)
    .mutation(({ ctx, input }) => runDomain(() => ctx.repository.softDelete(input.id))),

  /** RF-TSK-08: 50 fictitious tasks, all or none (RN-11, RN-14). */
  generateSamples: publicProcedure.mutation(({ ctx }) =>
    runDomain(() => {
      const seeds = generateSampleSeeds({ now: new Date(), random: Math.random });
      const created = ctx.repository.createMany(seeds);
      return { created: created.length, totalActive: ctx.repository.countActive() };
    }),
  ),
});
