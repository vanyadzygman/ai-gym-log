import type { WorkoutDay } from '@gym-log/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../../api/program';

export const programKey = ['program'];

export const useProgram = () => useQuery({ queryKey: programKey, queryFn: api.getProgram });

/**
 * A change of the program. The answer of the server replaces the cached program. With `preview`
 * the screen changes at once and rolls back if the server refuses.
 */
function useProgramChange<T>(
  change: (variables: T) => Promise<WorkoutDay[]>,
  preview?: (days: WorkoutDay[], variables: T) => WorkoutDay[],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onMutate: async (variables) => {
      if (!preview) return {};
      await queryClient.cancelQueries({ queryKey: programKey });
      const before = queryClient.getQueryData<WorkoutDay[]>(programKey);
      if (before) queryClient.setQueryData(programKey, preview(before, variables));
      return { before };
    },
    onError: (_error, _variables, context) => {
      if (context?.before) queryClient.setQueryData(programKey, context.before);
    },
    onSuccess: (days) => queryClient.setQueryData(programKey, days),
  });
}

const byIds = <Item extends { id: string }>(items: Item[], ids: string[]) =>
  ids.map((id) => items.find((item) => item.id === id)).filter((item) => item !== undefined);

const mapDay = (days: WorkoutDay[], dayId: string, change: (day: WorkoutDay) => WorkoutDay) =>
  days.map((day) => (day.id === dayId ? change(day) : day));

export const useAddDay = () => useProgramChange(api.addDay);

export const useUpdateDay = (dayId: string) =>
  useProgramChange(
    (data: Parameters<typeof api.updateDay>[1]) => api.updateDay(dayId, data),
    (days, data) => mapDay(days, dayId, (day) => ({ ...day, ...data })),
  );

export const useDeleteDay = () => useProgramChange(api.deleteDay);

export const useReorderDays = () => useProgramChange(api.reorderDays, byIds);

export const useAddDayExercise = (dayId: string) =>
  useProgramChange((exerciseId: string) => api.addDayExercise(dayId, { exerciseId }));

export const useReorderDayExercises = (dayId: string) =>
  useProgramChange(
    (ids: string[]) => api.reorderDayExercises(dayId, ids),
    (days, ids) => mapDay(days, dayId, (day) => ({ ...day, exercises: byIds(day.exercises, ids) })),
  );

export const useUpdateDayExercise = () =>
  useProgramChange(({ id, ...data }: { id: string; hint?: string; restSeconds?: number }) =>
    api.updateDayExercise(id, data),
  );

export const useRemoveDayExercise = (dayId: string) =>
  useProgramChange(api.removeDayExercise, (days, id) =>
    mapDay(days, dayId, (day) => ({
      ...day,
      exercises: day.exercises.filter((item) => item.id !== id),
    })),
  );
