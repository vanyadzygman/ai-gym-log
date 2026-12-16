import type { Exercise } from '@gym-log/shared';
import { MuscleMap } from '../MuscleMap';
import { figureBySlug, figures } from './figures';
import styles from './ExerciseFigure.module.scss';

interface ExerciseFigureProps {
  exercise: Pick<Exercise, 'slug' | 'name' | 'primaryMuscles' | 'secondaryMuscles'>;
  className?: string;
}

/** Schematic drawing of the exercise, or the front muscle map when there is no drawing. */
export function ExerciseFigure({ exercise, className }: ExerciseFigureProps) {
  const figure = exercise.slug ? figureBySlug[exercise.slug] : undefined;
  const classes = [styles.figure, className].filter(Boolean).join(' ');

  if (!figure) {
    return (
      <div className={`${classes} ${styles.fallback}`}>
        <MuscleMap
          primary={exercise.primaryMuscles}
          secondary={exercise.secondaryMuscles}
          view="front"
        />
      </div>
    );
  }

  return (
    <svg className={classes} viewBox="0 0 144 120" role="img" aria-label={exercise.name}>
      <rect width={144} height={120} fill="var(--figure-bg)" />
      {figures[figure]}
    </svg>
  );
}
