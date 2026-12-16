import type { Exercise, Workout, WorkoutDay } from '@gym-log/shared';

const id = (n: number) => `0193c0de-0000-7000-8000-${String(n).padStart(12, '0')}`;

export const benchPress: Exercise = {
  id: id(101),
  slug: 'bench-press',
  name: 'Жим штанги лёжа',
  primaryMuscles: ['chest'],
  secondaryMuscles: ['triceps', 'frontDelts'],
  equipment: 'barbell',
};
export const pulldown: Exercise = {
  id: id(102),
  slug: 'lat-pulldown-wide',
  name: 'Тяга верхнего блока широким хватом',
  primaryMuscles: ['lats'],
  secondaryMuscles: ['biceps'],
  equipment: 'cable',
};
export const plank: Exercise = {
  id: id(103),
  slug: 'plank',
  name: 'Планка',
  primaryMuscles: ['abs'],
  secondaryMuscles: ['obliques'],
  equipment: 'bodyweight',
};
export const exercises = [benchPress, plank, pulldown];

export const monday: WorkoutDay = {
  id: id(1),
  name: 'Понедельник',
  color: 'mint',
  cover: 'bench',
  exercises: [
    { id: id(11), hint: '4 × 6–8', restSeconds: 150, exercise: benchPress },
    { id: id(12), hint: '4 × 8–10', restSeconds: 90, exercise: pulldown },
  ],
};
export const wednesday: WorkoutDay = {
  id: id(2),
  name: 'Среда',
  color: 'yellow',
  cover: 'rack',
  exercises: [],
};
export const program = [monday, wednesday];

export const dumbbellPress: Exercise = {
  id: id(104),
  slug: 'dumbbell-bench-press',
  name: 'Жим гантелей лёжа',
  primaryMuscles: ['chest'],
  secondaryMuscles: ['triceps', 'frontDelts'],
  equipment: 'dumbbell',
};

/** Monday started from the program: the bench press has a weight from the last time. */
export const mondayWorkout: Workout = {
  id: id(50),
  dayId: monday.id,
  dayName: 'Понедельник',
  dayColor: 'mint',
  dayCover: 'bench',
  date: '2026-12-17',
  startedAt: '2026-12-17T15:00:00.000Z',
  finishedAt: null,
  note: null,
  exercises: [
    {
      id: id(51),
      name: benchPress.name,
      hint: '4 × 6–8',
      restSeconds: 150,
      status: 'pending',
      weightKg: null,
      lastWeightKg: 60,
      replacedName: null,
      exercise: benchPress,
    },
    {
      id: id(52),
      name: pulldown.name,
      hint: '4 × 8–10',
      restSeconds: 90,
      status: 'pending',
      weightKg: null,
      lastWeightKg: null,
      replacedName: null,
      exercise: pulldown,
    },
  ],
};
