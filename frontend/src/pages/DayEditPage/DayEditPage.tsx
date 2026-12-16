import { dayNameSchema } from '@gym-log/shared';
import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  Button,
  EmptyState,
  Icon,
  Input,
  Modal,
  PageHeader,
  QueryState,
  SortableList,
} from '../../components/ui';
import { ExercisePicker } from '../../features/exercises';
import {
  DayAppearance,
  DayExerciseItem,
  useAddDayExercise,
  useDeleteDay,
  useProgram,
  useRemoveDayExercise,
  useReorderDayExercises,
  useUpdateDay,
  useUpdateDayExercise,
} from '../../features/program';
import { plural } from '../../utils/labels';
import styles from './DayEditPage.module.scss';

const exercisesWord: [string, string, string] = ['упражнение', 'упражнения', 'упражнений'];

export function DayEditPage() {
  const { dayId = '' } = useParams();
  const program = useProgram();
  const navigate = useNavigate();

  const updateDay = useUpdateDay(dayId);
  const deleteDay = useDeleteDay();
  const addExercise = useAddDayExercise(dayId);
  const reorder = useReorderDayExercises(dayId);
  const updateExercise = useUpdateDayExercise();
  const removeExercise = useRemoveDayExercise(dayId);

  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [picking, setPicking] = useState(false);
  // After deleting, the day disappears before the screen closes; this hides the "no such day" flash.
  const [leaving, setLeaving] = useState(false);

  const error = [updateDay, deleteDay, addExercise, reorder, updateExercise, removeExercise].find(
    (mutation) => mutation.error,
  )?.error;

  return (
    <QueryState query={program}>
      {(days) => {
        const day = days.find(({ id }) => id === dayId);
        if (!day && leaving) return null;
        if (!day) {
          return (
            <>
              <PageHeader title="Программа" backTo="/program" />
              <EmptyState title="Такого дня нет в программе" />
            </>
          );
        }

        const startRenaming = () => {
          setName(day.name);
          setNameError(undefined);
          setRenaming(true);
        };

        const rename = (event: FormEvent) => {
          event.preventDefault();
          const parsed = dayNameSchema.safeParse(name);
          if (!parsed.success) return setNameError(parsed.error.issues[0]?.message);
          updateDay.mutate({ name: parsed.data });
          setRenaming(false);
        };

        const remove = () => {
          setLeaving(true);
          deleteDay.mutate(day.id, {
            onSuccess: () => void navigate('/program', { replace: true }),
            onError: () => setLeaving(false),
            onSettled: () => setConfirmDelete(false),
          });
        };

        return (
          <>
            {renaming ? (
              <form className={styles.rename} onSubmit={rename} noValidate>
                <Input
                  label="Название дня"
                  value={name}
                  error={nameError}
                  autoFocus
                  onChange={(event) => setName(event.target.value)}
                />
                <div className={styles.renameActions}>
                  <Button type="submit" variant="accent">
                    Сохранить
                  </Button>
                  <Button onClick={() => setRenaming(false)}>Отмена</Button>
                </div>
              </form>
            ) : (
              <PageHeader title={day.name} backTo="/program">
                <button
                  type="button"
                  className={styles.action}
                  aria-label="Переименовать день"
                  onClick={startRenaming}
                >
                  <Icon name="pencil" />
                </button>
                <button
                  type="button"
                  className={styles.action}
                  aria-label="Удалить день"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Icon name="trash" />
                </button>
              </PageHeader>
            )}

            <DayAppearance day={day} onChange={(change) => updateDay.mutate(change)} />

            <h2 className={styles.section}>
              {day.exercises.length} {plural(day.exercises.length, exercisesWord)}
            </h2>
            {day.exercises.length === 0 && (
              <p className={styles.note}>Добавьте упражнения, которые делаете в этот день.</p>
            )}
            <SortableList
              label={`Упражнения дня ${day.name}`}
              items={day.exercises}
              itemName={(item) => item.exercise.name}
              onReorder={(ids) => reorder.mutate(ids)}
              renderItem={(item, handle) => (
                <DayExerciseItem
                  item={item}
                  handle={handle}
                  onSave={(change) => updateExercise.mutate({ id: item.id, ...change })}
                  onRemove={() => removeExercise.mutate(item.id)}
                />
              )}
            />

            {error && (
              <p role="alert" className={styles.error}>
                {error.message}
              </p>
            )}

            <div className={styles.add}>
              <Button variant="accent" wide onClick={() => setPicking(true)}>
                <Icon name="plus" />
                Добавить упражнение
              </Button>
            </div>

            <ExercisePicker
              open={picking}
              title={`Добавить в «${day.name}»`}
              onClose={() => setPicking(false)}
              onPick={(exerciseId) => {
                addExercise.mutate(exerciseId);
                setPicking(false);
              }}
            />

            <Modal
              open={confirmDelete}
              title={`Удалить день «${day.name}»?`}
              description="Прошлые тренировки этого дня останутся в истории."
              onClose={() => setConfirmDelete(false)}
            >
              <div className={styles.confirm}>
                <Button variant="danger" wide disabled={deleteDay.isPending} onClick={remove}>
                  Удалить
                </Button>
                <Button wide onClick={() => setConfirmDelete(false)}>
                  Отмена
                </Button>
              </div>
            </Modal>
          </>
        );
      }}
    </QueryState>
  );
}
