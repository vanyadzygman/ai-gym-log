import { z } from 'zod';
import { localDateSchema } from './workouts';

/** Today on the user's phone: the month and the current week depend on it. */
export const statsQuerySchema = z.object({ date: localDateSchema });

/** A week from Monday and the number of workouts finished in it. */
export const weekSchema = z.object({ start: localDateSchema, count: z.number().int() });

export const statsSchema = z.object({
  /** Workouts in the current month. */
  month: z.number().int(),
  total: z.number().int(),
  /** Weeks in a row with the weekly goal reached. */
  streak: z.number().int(),
  weeklyGoal: z.number().int(),
  /** The last weeks, the current one at the end. */
  weeks: z.array(weekSchema),
});
