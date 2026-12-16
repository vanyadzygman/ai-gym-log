import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { exercises, monday, plank, program, wednesday } from '../../test/fixtures';
import { errorReply, renderApp } from '../../test/render-app';

const day = `/api/program/days/${monday.id}`;
const open = (replies: Parameters<typeof renderApp>[1] = {}) =>
  renderApp(`/program/${monday.id}`, { 'GET /api/program': [200, program], ...replies });

describe('day editing', () => {
  it('shows the exercises with their hint and rest', async () => {
    open();
    expect(await screen.findByRole('heading', { level: 1, name: 'Понедельник' })).toBeVisible();
    expect(screen.getByText('4 × 6–8, отдых 2:30')).toBeVisible();
    expect(screen.getByRole('heading', { name: '2 упражнения' })).toBeVisible();
  });

  it('renames the day', async () => {
    const { sentBody } = open({
      [`PATCH ${day}`]: [200, [{ ...monday, name: 'Грудь' }, wednesday]],
    });
    await userEvent.click(await screen.findByRole('button', { name: 'Переименовать день' }));
    const field = screen.getByLabelText('Название дня');
    await userEvent.clear(field);
    await userEvent.type(field, '  Грудь {Enter}');

    expect(await screen.findByRole('heading', { level: 1, name: 'Грудь' })).toBeVisible();
    expect(sentBody(`PATCH ${day}`)).toEqual({ name: 'Грудь' });
  });

  it('changes the colour of the day', async () => {
    const { sentBody } = open({
      [`PATCH ${day}`]: [200, [{ ...monday, color: 'sky' }, wednesday]],
    });
    await userEvent.click(await screen.findByRole('radio', { name: 'Голубой' }));
    expect(screen.getByRole('radio', { name: 'Голубой' })).toBeChecked();
    expect(sentBody(`PATCH ${day}`)).toEqual({ color: 'sky' });
  });

  it('saves a new rest time and refuses a wrong one', async () => {
    const item = monday.exercises[0]!;
    const { sentBody } = open({ [`PATCH /api/program/exercises/${item.id}`]: [200, program] });
    await userEvent.click(await screen.findByRole('button', { name: 'Изменить: Жим штанги лёжа' }));

    const rest = screen.getByLabelText('Отдых, секунд');
    await userEvent.clear(rest);
    await userEvent.type(rest, 'abc');
    await userEvent.tab();
    expect(rest).toHaveAccessibleDescription('Введите число секунд');

    await userEvent.clear(rest);
    await userEvent.type(rest, '120');
    await userEvent.tab();
    expect(sentBody(`PATCH /api/program/exercises/${item.id}`)).toEqual({ restSeconds: 120 });
  });

  it('adds an exercise from the library', async () => {
    const withPlank = {
      ...monday,
      exercises: [
        ...monday.exercises,
        {
          id: '0193c0de-0000-7000-8000-000000000013',
          hint: '4 × 10–12',
          restSeconds: 90,
          exercise: plank,
        },
      ],
    };
    const { sentBody } = open({
      'GET /api/exercises': [200, exercises],
      [`POST ${day}/exercises`]: [200, [withPlank, wednesday]],
    });
    await userEvent.click(await screen.findByRole('button', { name: 'Добавить упражнение' }));
    await userEvent.type(screen.getByRole('searchbox'), 'план');
    await userEvent.click(await screen.findByRole('button', { name: 'Выбрать: Планка' }));

    expect(sentBody(`POST ${day}/exercises`)).toEqual({ exerciseId: plank.id });
    expect(await screen.findByText('Планка')).toBeVisible();
  });

  it('removes an exercise at once and brings it back if saving fails', async () => {
    const item = monday.exercises[1]!;
    open({
      [`DELETE /api/program/exercises/${item.id}`]: errorReply(
        500,
        'INTERNAL_ERROR',
        'Что-то сломалось на сервере',
      ),
    });
    await userEvent.click(
      await screen.findByRole('button', { name: `Изменить: ${item.exercise.name}` }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Убрать из дня' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Что-то сломалось на сервере');
    expect(screen.getByText(item.exercise.name)).toBeVisible();
  });

  it('deletes the day after confirmation', async () => {
    open({ [`DELETE ${day}`]: [200, [wednesday]] });
    await userEvent.click(await screen.findByRole('button', { name: 'Удалить день' }));
    expect(screen.getByText('Прошлые тренировки этого дня останутся в истории.')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Программа' })).toBeVisible();
  });
});
