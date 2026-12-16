import { muscleGroups, type Exercise, type MuscleGroup } from '@gym-log/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../../api/exercises';

export const exercisesKey = ['exercises'];

export const useExercises = () =>
  useQuery({ queryKey: exercisesKey, queryFn: api.getExercises, staleTime: 5 * 60_000 });

export function useCreateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createExercise,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: exercisesKey }),
  });
}

// "Ё" and "е" are the same letter for search: people rarely type "ё".
const normalize = (text: string) => text.toLowerCase().replaceAll('ё', 'е').trim();

/** Filters by words of the name and by a muscle group of the main muscles. */
export function filterExercises(exercises: Exercise[], search: string, group: MuscleGroup | null) {
  const words = normalize(search).split(/\s+/).filter(Boolean);
  const muscles: readonly string[] | null = group ? muscleGroups[group] : null;
  return exercises.filter(
    ({ name, primaryMuscles }) =>
      words.every((word) => normalize(name).includes(word)) &&
      (!muscles || primaryMuscles.some((muscle) => muscles.includes(muscle))),
  );
}
