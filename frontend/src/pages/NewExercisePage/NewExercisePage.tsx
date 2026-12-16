import { zodResolver } from '@hookform/resolvers/zod';
import {
  createExerciseSchema,
  muscleSchema,
  type CreateExercise,
  type Muscle,
} from '@gym-log/shared';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { MuscleMap } from '../../components/illustrations';
import { Button, Input, PageHeader } from '../../components/ui';
import { useCreateExercise } from '../../features/exercises';
import { muscleNames } from '../../utils/labels';
import styles from './NewExercisePage.module.scss';

type MuscleField = 'primaryMuscles' | 'secondaryMuscles';

export function NewExercisePage() {
  const create = useCreateExercise();
  const navigate = useNavigate();
  const { register, handleSubmit, control, setValue, formState } = useForm<CreateExercise>({
    resolver: zodResolver(createExerciseSchema),
    defaultValues: { name: '', primaryMuscles: [], secondaryMuscles: [] },
  });

  const primary = useWatch({ control, name: 'primaryMuscles' });
  const secondary = useWatch({ control, name: 'secondaryMuscles' });

  // A muscle is either main or helping: choosing it in one list removes it from the other.
  const toggle = (field: MuscleField, muscle: Muscle) => {
    const other: MuscleField = field === 'primaryMuscles' ? 'secondaryMuscles' : 'primaryMuscles';
    const list = field === 'primaryMuscles' ? primary : secondary;
    const next = list.includes(muscle) ? list.filter((m) => m !== muscle) : [...list, muscle];
    setValue(field, next, { shouldValidate: formState.isSubmitted });
    setValue(
      other,
      (other === 'primaryMuscles' ? primary : secondary).filter((m) => m !== muscle),
      { shouldValidate: formState.isSubmitted },
    );
  };

  const submit = (data: CreateExercise) =>
    create.mutate(data, {
      onSuccess: (exercise) => void navigate(`/exercises/${exercise.id}`, { replace: true }),
    });

  const muscleGroup = (field: MuscleField, legend: string, selected: Muscle[], error?: string) => (
    <fieldset className={styles.muscles} aria-describedby={error ? `${field}-error` : undefined}>
      <legend>{legend}</legend>
      <div>
        {muscleSchema.options.map((muscle) => (
          <button
            key={muscle}
            type="button"
            aria-pressed={selected.includes(muscle)}
            onClick={() => toggle(field, muscle)}
          >
            {muscleNames[muscle]}
          </button>
        ))}
      </div>
      {error && (
        <p id={`${field}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </fieldset>
  );

  return (
    <>
      <PageHeader title="Новое упражнение" backTo="/exercises" />
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) => void handleSubmit(submit)(event)}
      >
        <Input label="Название" error={formState.errors.name?.message} {...register('name')} />
        <MuscleMap primary={primary} secondary={secondary} className={styles.map} />
        {muscleGroup(
          'primaryMuscles',
          'Основные мышцы',
          primary,
          formState.errors.primaryMuscles?.message,
        )}
        {muscleGroup(
          'secondaryMuscles',
          'Помогают',
          secondary,
          formState.errors.secondaryMuscles?.message,
        )}
        {create.error && (
          <p role="alert" className={styles.error}>
            {create.error.message}
          </p>
        )}
        <Button type="submit" variant="accent" wide disabled={create.isPending}>
          Создать упражнение
        </Button>
      </form>
    </>
  );
}
