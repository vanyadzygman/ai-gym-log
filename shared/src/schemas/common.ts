import { z } from 'zod';

// The same values are declared as enums in backend/prisma/schema.prisma.

export const themeSchema = z.enum(['dark', 'light', 'system']);

export const muscleSchema = z.enum([
  'chest',
  'frontDelts',
  'sideDelts',
  'rearDelts',
  'biceps',
  'triceps',
  'forearms',
  'traps',
  'lats',
  'lowerBack',
  'abs',
  'obliques',
  'glutes',
  'quads',
  'hamstrings',
  'adductors',
  'abductors',
  'calves',
]);

export const equipmentSchema = z.enum([
  'barbell',
  'dumbbell',
  'machine',
  'smith',
  'cable',
  'bodyweight',
  'cardio',
  'other',
]);

export const dayColorSchema = z.enum(['mint', 'yellow', 'violet', 'coral', 'sky', 'pink', 'sand']);

export const dayCoverSchema = z.enum(['bench', 'rack', 'cable']);
