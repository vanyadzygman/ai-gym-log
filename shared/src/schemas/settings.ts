import { z } from 'zod';
import { themeSchema } from './common';

export const WEEKLY_GOAL_MIN = 1;
export const WEEKLY_GOAL_MAX = 7;

export const weeklyGoalSchema = z
  .number()
  .int()
  .min(WEEKLY_GOAL_MIN, `Не меньше ${WEEKLY_GOAL_MIN}`)
  .max(WEEKLY_GOAL_MAX, `Не больше ${WEEKLY_GOAL_MAX}`);

export const updateSettingsSchema = z
  .object({ theme: themeSchema, weeklyGoal: weeklyGoalSchema })
  .partial();
