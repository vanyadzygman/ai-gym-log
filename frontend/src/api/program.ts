import {
  programSchema,
  type AddDayExercise,
  type UpdateDay,
  type UpdateDayExercise,
} from '@gym-log/shared';
import { request } from './client';

// Every change answers with the whole saved program.
const program = (method: string, path: string, body?: unknown) =>
  request(programSchema, method, `/program${path}`, body);

export const getProgram = () => program('GET', '');
export const addDay = () => program('POST', '/days');
export const updateDay = (dayId: string, data: UpdateDay) =>
  program('PATCH', `/days/${dayId}`, data);
export const deleteDay = (dayId: string) => program('DELETE', `/days/${dayId}`);
export const reorderDays = (ids: string[]) => program('PUT', '/order', { ids });

export const addDayExercise = (dayId: string, data: AddDayExercise) =>
  program('POST', `/days/${dayId}/exercises`, data);
export const reorderDayExercises = (dayId: string, ids: string[]) =>
  program('PUT', `/days/${dayId}/order`, { ids });
export const updateDayExercise = (id: string, data: UpdateDayExercise) =>
  program('PATCH', `/exercises/${id}`, data);
export const removeDayExercise = (id: string) => program('DELETE', `/exercises/${id}`);
