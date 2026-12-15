import type { z } from 'zod';
import type {
  dayColorSchema,
  dayCoverSchema,
  equipmentSchema,
  muscleSchema,
  themeSchema,
} from '../schemas/common';
import type { errorResponseSchema } from '../schemas/error';
import type { healthResponseSchema } from '../schemas/health';

export type Theme = z.infer<typeof themeSchema>;
export type Muscle = z.infer<typeof muscleSchema>;
export type Equipment = z.infer<typeof equipmentSchema>;
export type DayColor = z.infer<typeof dayColorSchema>;
export type DayCover = z.infer<typeof dayCoverSchema>;

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
export type HealthResponse = z.infer<typeof healthResponseSchema>;
