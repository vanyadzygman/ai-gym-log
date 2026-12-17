import type { DayColor, Equipment, Muscle, MuscleGroup } from '@gym-log/shared';

export const muscleNames: Record<Muscle, string> = {
  chest: 'грудь',
  frontDelts: 'передняя дельта',
  sideDelts: 'средняя дельта',
  rearDelts: 'задняя дельта',
  biceps: 'бицепс',
  triceps: 'трицепс',
  forearms: 'предплечья',
  traps: 'трапеции',
  lats: 'широчайшие',
  lowerBack: 'поясница',
  abs: 'пресс',
  obliques: 'косые мышцы живота',
  glutes: 'ягодицы',
  quads: 'квадрицепсы',
  hamstrings: 'бицепс бедра',
  adductors: 'приводящие мышцы бедра',
  abductors: 'отводящие мышцы бедра',
  calves: 'икры',
};

export const groupNames: Record<MuscleGroup, string> = {
  chest: 'Грудь',
  back: 'Спина',
  shoulders: 'Плечи',
  arms: 'Руки',
  legs: 'Ноги',
  core: 'Пресс',
};

export const equipmentNames: Record<Equipment, string> = {
  barbell: 'Штанга',
  dumbbell: 'Гантели',
  machine: 'Тренажёр',
  smith: 'Тренажёр Смита',
  cable: 'Блок',
  bodyweight: 'Свой вес',
  cardio: 'Кардио',
  other: 'Своё упражнение',
};

export const colorNames: Record<DayColor, string> = {
  mint: 'Мятный',
  yellow: 'Жёлтый',
  violet: 'Фиолетовый',
  coral: 'Коралловый',
  sky: 'Голубой',
  pink: 'Розовый',
  sand: 'Песочный',
};

/** "грудь, трицепс" → "Грудь, трицепс" */
export function listMuscles(muscles: readonly Muscle[]) {
  const text = muscles.map((muscle) => muscleNames[muscle]).join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** 90 → "1:30" */
export function formatRest(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** 62.5 → "62,5 кг" */
export const formatWeight = (kg: number) => `${String(kg).replace('.', ',')} кг`;

/** Russian plural: plural(5, ['упражнение', 'упражнения', 'упражнений']) → "упражнений" */
export function plural(count: number, [one, few, many]: [string, string, string]) {
  const tens = count % 100;
  const units = count % 10;
  if (tens >= 11 && tens <= 14) return many;
  if (units === 1) return one;
  if (units >= 2 && units <= 4) return few;
  return many;
}

export const workoutWords: [string, string, string] = ['тренировка', 'тренировки', 'тренировок'];
