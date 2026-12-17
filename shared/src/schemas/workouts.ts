import { z } from 'zod';
import { dayColorSchema, dayCoverSchema } from './common';
import { exerciseSchema } from './exercises';

/** A calendar date in the user's time zone, for example `2026-12-17`. */
export const localDateSchema = z.iso.date();

export const exerciseStatusSchema = z.enum(['pending', 'done', 'skipped']);

export const weightSchema = z
  .number({ error: 'Введите вес числом' })
  .min(0, 'Вес не может быть меньше 0')
  .max(1000, 'Не больше 1000 кг');

export const noteSchema = z.string().trim().max(500, 'Не больше 500 символов');

export const workoutExerciseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  hint: z.string(),
  restSeconds: z.number().int(),
  status: exerciseStatusSchema,
  weightKg: z.number().nullable(),
  /** The weight from the latest finished workout with this exercise. */
  lastWeightKg: z.number().nullable(),
  /** Name of the planned exercise when it was replaced in this workout only. */
  replacedName: z.string().nullable(),
  exercise: exerciseSchema,
});

export const workoutSchema = z.object({
  id: z.uuid(),
  dayId: z.uuid().nullable(),
  dayName: z.string(),
  dayColor: dayColorSchema,
  dayCover: dayCoverSchema,
  date: localDateSchema,
  startedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(),
  note: z.string().nullable(),
  exercises: z.array(workoutExerciseSchema),
});

/** The workout in progress, if there is one. */
export const currentWorkoutSchema = z.object({ workout: workoutSchema.nullable() });

/** What the home screen suggests: the day after the last finished one, and when each day was done. */
export const nextWorkoutSchema = z.object({
  dayId: z.uuid().nullable(),
  lastDates: z.record(z.string(), localDateSchema),
});

export const startWorkoutSchema = z.object({ dayId: z.uuid(), date: localDateSchema });

export const finishWorkoutSchema = z.object({ date: localDateSchema });

export const updateWorkoutSchema = z.object({ note: noteSchema });

export const updateWorkoutExerciseSchema = z
  .object({ status: exerciseStatusSchema, weightKg: weightSchema.nullable() })
  .partial();

export const replaceWorkoutExerciseSchema = z.object({ exerciseId: z.uuid() });

/** A month of the calendar, for example `2026-12`. */
export const monthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Месяц в формате ГГГГ-ММ, например 2026-12');

export const historyQuerySchema = z.object({ month: monthSchema });

/** A finished workout in the calendar: what day it was and how much of it was done. */
export const workoutSummarySchema = z.object({
  id: z.uuid(),
  dayName: z.string(),
  dayColor: dayColorSchema,
  dayCover: dayCoverSchema,
  date: localDateSchema,
  done: z.number().int(),
  total: z.number().int(),
});

export const monthHistorySchema = z.array(workoutSummarySchema);
