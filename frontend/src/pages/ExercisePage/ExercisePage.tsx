import { useParams } from 'react-router';
import { ExerciseFigure, MuscleMap } from '../../components/illustrations';
import { EmptyState, PageHeader, QueryState } from '../../components/ui';
import { useExercises } from '../../features/exercises';
import { equipmentNames, listMuscles } from '../../utils/labels';
import styles from './ExercisePage.module.scss';

export function ExercisePage() {
  const { exerciseId } = useParams();
  const exercises = useExercises();

  return (
    <>
      <PageHeader backTo="/exercises" />
      <QueryState query={exercises}>
        {(all) => {
          const exercise = all.find(({ id }) => id === exerciseId);
          if (!exercise) return <EmptyState title="Упражнение не найдено" />;

          return (
            <article className={styles.exercise}>
              {exercise.slug && <ExerciseFigure exercise={exercise} className={styles.figure} />}
              <h1>{exercise.name}</h1>
              <p className={styles.equipment}>{equipmentNames[exercise.equipment]}</p>
              <MuscleMap
                primary={exercise.primaryMuscles}
                secondary={exercise.secondaryMuscles}
                className={styles.map}
              />
              <ul className={styles.legend}>
                <li className={styles.primary}>
                  {listMuscles(exercise.primaryMuscles)} <span>основная работа</span>
                </li>
                {exercise.secondaryMuscles.length > 0 && (
                  <li className={styles.secondary}>
                    {listMuscles(exercise.secondaryMuscles)} <span>помогают</span>
                  </li>
                )}
              </ul>
            </article>
          );
        }}
      </QueryState>
    </>
  );
}
