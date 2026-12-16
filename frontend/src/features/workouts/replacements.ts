import type { Exercise } from '@gym-log/shared';

/**
 * Exercises for the same main muscles, the closest first. The owner of the product will send a
 * list of recommended replacements later; until then this is the suggestion.
 */
export function sameMuscles(target: Exercise, exercises: Exercise[], limit = 8) {
  const shared = (exercise: Exercise) =>
    exercise.primaryMuscles.filter((muscle) => target.primaryMuscles.includes(muscle)).length;

  return exercises
    .filter((exercise) => exercise.id !== target.id && shared(exercise) > 0)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, limit);
}
