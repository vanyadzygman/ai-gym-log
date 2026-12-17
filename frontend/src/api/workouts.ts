import {
  currentWorkoutSchema,
  monthHistorySchema,
  nextWorkoutSchema,
  workoutSchema,
  type UpdateWorkoutExercise,
} from '@gym-log/shared';
import { command, request } from './client';

// Every change answers with the whole saved workout.
const workout = (method: string, path: string, body?: unknown) =>
  request(workoutSchema, method, `/workouts${path}`, body);

export const getCurrentWorkout = async () =>
  (await request(currentWorkoutSchema, 'GET', '/workouts/current')).workout;
export const getNextWorkout = () => request(nextWorkoutSchema, 'GET', '/workouts/next');

/** Finished workouts of a month, `2026-12`. */
export const getMonth = (month: string) =>
  request(monthHistorySchema, 'GET', `/workouts?month=${month}`);
export const getWorkout = (id: string) => workout('GET', `/${id}`);

export const startWorkout = (dayId: string, date: string) => workout('POST', '', { dayId, date });
export const updateNote = (id: string, note: string) => workout('PATCH', `/${id}`, { note });
export const finishWorkout = (id: string, date: string) =>
  workout('POST', `/${id}/finish`, { date });
export const deleteWorkout = (id: string) => command('DELETE', `/workouts/${id}`);

export const updateWorkoutExercise = (id: string, data: UpdateWorkoutExercise) =>
  workout('PATCH', `/exercises/${id}`, data);
export const replaceWorkoutExercise = (id: string, exerciseId: string) =>
  workout('POST', `/exercises/${id}/replace`, { exerciseId });
