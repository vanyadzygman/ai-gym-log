import type { UpdateWorkoutExercise, Workout } from '@gym-log/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../../api/workouts';
import { localDate } from '../../utils/date';
import { historyKey } from '../history/queries';
import { statsKey } from '../stats/queries';
import { useRestTimer } from './timer';

export const currentWorkoutKey = ['workouts', 'current'];
export const nextWorkoutKey = ['workouts', 'next'];

export const useCurrentWorkout = () =>
  useQuery({ queryKey: currentWorkoutKey, queryFn: api.getCurrentWorkout });

export const useNextWorkout = () =>
  useQuery({ queryKey: nextWorkoutKey, queryFn: api.getNextWorkout });

export function useStartWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dayId: string) => api.startWorkout(dayId, localDate()),
    onSuccess: (workout) => queryClient.setQueryData(currentWorkoutKey, workout),
    // Another tab may have started one already: show it instead.
    onError: () => queryClient.invalidateQueries({ queryKey: currentWorkoutKey }),
  });
}

/**
 * A change of the workout in progress. The answer of the server replaces the cached workout.
 * With `preview` the screen changes at once and rolls back if the server refuses.
 */
function useWorkoutChange<T>(
  change: (variables: T) => Promise<Workout>,
  preview?: (workout: Workout, variables: T) => Workout,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onMutate: async (variables) => {
      if (!preview) return {};
      await queryClient.cancelQueries({ queryKey: currentWorkoutKey });
      const before = queryClient.getQueryData<Workout | null>(currentWorkoutKey);
      if (before) queryClient.setQueryData(currentWorkoutKey, preview(before, variables));
      return { before };
    },
    onError: (_error, _variables, context) => {
      if (context?.before) queryClient.setQueryData(currentWorkoutKey, context.before);
    },
    onSuccess: (workout) => queryClient.setQueryData(currentWorkoutKey, workout),
  });
}

type ExerciseChange = UpdateWorkoutExercise & { id: string };

export const useUpdateWorkoutExercise = () =>
  useWorkoutChange(
    ({ id, ...data }: ExerciseChange) => api.updateWorkoutExercise(id, data),
    (workout, { id, ...data }) => ({
      ...workout,
      exercises: workout.exercises.map((item) => (item.id === id ? { ...item, ...data } : item)),
    }),
  );

export const useReplaceWorkoutExercise = () =>
  useWorkoutChange(({ id, exerciseId }: { id: string; exerciseId: string }) =>
    api.replaceWorkoutExercise(id, exerciseId),
  );

export const useUpdateNote = (id: string) =>
  useWorkoutChange(
    (note: string) => api.updateNote(id, note),
    (workout, note) => ({ ...workout, note: note.trim() || null }),
  );

/**
 * The finished workout stays in the cache, marked finished, until the screen leaves for home:
 * so the workout screen does not jump away first and home does not show it as still going.
 */
export function useFinishWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.finishWorkout(id, localDate()),
    onSuccess: (workout) => {
      useRestTimer.getState().stop();
      queryClient.setQueryData(currentWorkoutKey, workout);
      void queryClient.invalidateQueries({ queryKey: currentWorkoutKey, refetchType: 'none' });
      void queryClient.invalidateQueries({ queryKey: nextWorkoutKey });
      void queryClient.invalidateQueries({ queryKey: historyKey });
      void queryClient.invalidateQueries({ queryKey: statsKey });
    },
  });
}

export function useCancelWorkout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteWorkout,
    onSuccess: () => {
      useRestTimer.getState().stop();
      queryClient.setQueryData(currentWorkoutKey, null);
    },
  });
}

/** A workout that is started and not finished yet. */
export const inProgress = (workout: Workout | null | undefined): workout is Workout =>
  Boolean(workout && !workout.finishedAt);
