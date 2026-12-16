import { z } from 'zod';
import { equipmentSchema, muscleSchema } from './common';

type Muscle = z.infer<typeof muscleSchema>;

export const exerciseSchema = z.object({
  id: z.uuid(),
  /** Set for exercises of the built-in library, empty for the user's own ones. */
  slug: z.string().nullable(),
  name: z.string(),
  primaryMuscles: z.array(muscleSchema),
  secondaryMuscles: z.array(muscleSchema),
  equipment: equipmentSchema,
});

export const exerciseListSchema = z.array(exerciseSchema);

export const createExerciseSchema = z
  .object({
    name: z.string().trim().min(2, 'Введите название').max(80, 'Не больше 80 символов'),
    primaryMuscles: z.array(muscleSchema).min(1, 'Отметьте хотя бы одну мышцу'),
    secondaryMuscles: z.array(muscleSchema),
  })
  .refine(
    ({ primaryMuscles, secondaryMuscles }) =>
      !secondaryMuscles.some((m) => primaryMuscles.includes(m)),
    { message: 'Мышца не может быть сразу основной и вспомогательной', path: ['secondaryMuscles'] },
  );

/** Groups for the filter in the library. An exercise belongs to a group by its main muscles. */
export const muscleGroups = {
  chest: ['chest'],
  back: ['lats', 'traps', 'lowerBack'],
  shoulders: ['frontDelts', 'sideDelts', 'rearDelts'],
  arms: ['biceps', 'triceps', 'forearms'],
  legs: ['quads', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors'],
  core: ['abs', 'obliques'],
} as const satisfies Record<string, readonly Muscle[]>;

export type MuscleGroup = keyof typeof muscleGroups;
