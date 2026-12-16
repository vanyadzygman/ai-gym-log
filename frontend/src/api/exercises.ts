import { exerciseListSchema, exerciseSchema, type CreateExercise } from '@gym-log/shared';
import { request } from './client';

export const getExercises = () => request(exerciseListSchema, 'GET', '/exercises');
export const createExercise = (data: CreateExercise) =>
  request(exerciseSchema, 'POST', '/exercises', data);
