import type { z } from 'zod';
import type { credentialsSchema, userSchema } from '../schemas/auth';
import type {
  dayColorSchema,
  dayCoverSchema,
  equipmentSchema,
  muscleSchema,
  themeSchema,
} from '../schemas/common';
import type { errorResponseSchema } from '../schemas/error';
import type { createExerciseSchema, exerciseSchema } from '../schemas/exercises';
import type { healthResponseSchema } from '../schemas/health';
import type {
  addDayExerciseSchema,
  dayExerciseSchema,
  updateDayExerciseSchema,
  updateDaySchema,
  workoutDaySchema,
} from '../schemas/program';
import type { updateSettingsSchema } from '../schemas/settings';
import type { statsSchema, weekSchema } from '../schemas/stats';
import type {
  exerciseStatusSchema,
  nextWorkoutSchema,
  updateWorkoutExerciseSchema,
  workoutExerciseSchema,
  workoutSchema,
  workoutSummarySchema,
} from '../schemas/workouts';

export type Credentials = z.infer<typeof credentialsSchema>;
export type User = z.infer<typeof userSchema>;
export type UpdateSettings = z.infer<typeof updateSettingsSchema>;

export type Theme = z.infer<typeof themeSchema>;
export type Muscle = z.infer<typeof muscleSchema>;
export type Equipment = z.infer<typeof equipmentSchema>;
export type DayColor = z.infer<typeof dayColorSchema>;
export type DayCover = z.infer<typeof dayCoverSchema>;

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export type Exercise = z.infer<typeof exerciseSchema>;
export type CreateExercise = z.infer<typeof createExerciseSchema>;
export type DayExercise = z.infer<typeof dayExerciseSchema>;
export type WorkoutDay = z.infer<typeof workoutDaySchema>;
export type UpdateDay = z.infer<typeof updateDaySchema>;
export type AddDayExercise = z.infer<typeof addDayExerciseSchema>;
export type UpdateDayExercise = z.infer<typeof updateDayExerciseSchema>;

export type ExerciseStatus = z.infer<typeof exerciseStatusSchema>;
export type WorkoutExercise = z.infer<typeof workoutExerciseSchema>;
export type Workout = z.infer<typeof workoutSchema>;
export type NextWorkout = z.infer<typeof nextWorkoutSchema>;
export type UpdateWorkoutExercise = z.infer<typeof updateWorkoutExerciseSchema>;
export type WorkoutSummary = z.infer<typeof workoutSummarySchema>;

export type Week = z.infer<typeof weekSchema>;
export type Stats = z.infer<typeof statsSchema>;
