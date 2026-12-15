import type { DayColor, DayCover } from '@gym-log/shared';
import type { ExerciseSlug } from '../exercises/exercise-library';

interface StarterExercise {
  slug: ExerciseSlug;
  hint: string;
  restSeconds: number;
}

interface StarterDay {
  name: string;
  color: DayColor;
  cover: DayCover;
  exercises: StarterExercise[];
}

const exercise = (slug: ExerciseSlug, hint: string, restSeconds: number): StarterExercise => ({
  slug,
  hint,
  restSeconds,
});

/** Full body program that every new user gets. Based on the owner's own plan. */
export const starterProgram: StarterDay[] = [
  {
    name: 'Понедельник',
    color: 'mint',
    cover: 'bench',
    exercises: [
      exercise('bench-press', '4 × 6–8', 150),
      exercise('lat-pulldown-wide', '4 × 8–10', 90),
      exercise('smith-incline-press-30', '4 × 8–10', 120),
      exercise('seated-cable-row', '4 × 8–10', 90),
      exercise('dumbbell-lateral-raise', '4 × 12–15', 60),
      exercise('cable-curl', '4 × 10–12', 60),
      exercise('triceps-pushdown', '4 × 10–12', 60),
      exercise('hyperextension', '4 × 12–15', 60),
    ],
  },
  {
    name: 'Среда',
    color: 'yellow',
    cover: 'rack',
    exercises: [
      exercise('barbell-squat', '4 × 6–8', 150),
      exercise('smith-incline-press-45', '4 × 8–10', 120),
      exercise('one-arm-machine-row', '4 × 8–10', 90),
      exercise('dumbbell-incline-press-30', '4 × 8–10', 90),
      exercise('hammer-curl', '4 × 10–12', 60),
      exercise('skull-crusher', '4 × 10–12', 60),
      exercise('calf-raise', '4 × 12–15', 60),
      exercise('treadmill', '15 мин', 60),
    ],
  },
  {
    name: 'Пятница',
    color: 'violet',
    cover: 'cable',
    exercises: [
      exercise('bench-press', '4 × 6–8', 150),
      exercise('lat-pulldown-narrow', '4 × 8–10', 90),
      exercise('smith-incline-press-30', '4 × 8–10', 120),
      exercise('seated-cable-row', '4 × 8–10', 90),
      exercise('reverse-pec-deck', '4 × 12–15', 60),
      exercise('cable-curl', '4 × 10–12', 60),
      exercise('triceps-pushdown', '4 × 10–12', 60),
      exercise('hyperextension', '4 × 12–15', 60),
    ],
  },
];
