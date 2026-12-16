import { z } from 'zod';
import { dayColorSchema, dayCoverSchema } from './common';
import { exerciseSchema } from './exercises';

export const MAX_DAYS = 7;

export const dayNameSchema = z
  .string()
  .trim()
  .min(1, 'Введите название')
  .max(40, 'Не больше 40 символов');
export const hintSchema = z.string().trim().max(40, 'Не больше 40 символов');
export const restSecondsSchema = z
  .number({ error: 'Введите число секунд' })
  .int('Только целое число секунд')
  .min(0, 'Не меньше 0')
  .max(900, 'Не больше 15 минут');

export const dayExerciseSchema = z.object({
  id: z.uuid(),
  hint: z.string(),
  restSeconds: z.number().int(),
  exercise: exerciseSchema,
});

export const workoutDaySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  color: dayColorSchema,
  cover: dayCoverSchema,
  exercises: z.array(dayExerciseSchema),
});

export const programSchema = z.array(workoutDaySchema);

export const updateDaySchema = z
  .object({ name: dayNameSchema, color: dayColorSchema, cover: dayCoverSchema })
  .partial();

export const addDayExerciseSchema = z.object({
  exerciseId: z.uuid(),
  hint: hintSchema.optional(),
  restSeconds: restSecondsSchema.optional(),
});

export const updateDayExerciseSchema = z
  .object({ hint: hintSchema, restSeconds: restSecondsSchema })
  .partial();

/** New order of days or of exercises in a day: every id exactly once. */
export const orderSchema = z.object({
  ids: z
    .array(z.uuid())
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length, 'Повторяются элементы'),
});
