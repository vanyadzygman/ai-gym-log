import { keepPreviousData, useQuery } from '@tanstack/react-query';
import * as api from '../../api/workouts';

export const historyKey = ['history'];

/** Finished workouts of a month. The previous month stays on screen while the next one loads. */
export const useMonth = (month: string) =>
  useQuery({
    queryKey: [...historyKey, 'month', month],
    queryFn: () => api.getMonth(month),
    placeholderData: keepPreviousData,
  });

export const useWorkout = (id: string) =>
  useQuery({ queryKey: [...historyKey, 'workout', id], queryFn: () => api.getWorkout(id) });
