import { screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { finishedWorkout } from '../../test/fixtures';
import { errorReply, renderApp } from '../../test/render-app';

it('shows marks, weights, replacements and the note', async () => {
  renderApp(`/calendar/${finishedWorkout.id}`, {
    [`GET /api/workouts/${finishedWorkout.id}`]: [200, finishedWorkout],
  });

  expect(await screen.findByRole('heading', { name: '11 декабря' })).toBeVisible();
  expect(screen.getByText('Пятница. Выполнено 2 из 3 за 1 ч 13 мин')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Назад' })).toHaveAttribute(
    'href',
    '/calendar?month=2026-12&date=2026-12-11',
  );

  const [bench, replaced, skipped] = screen.getAllByRole('listitem');
  expect(bench).toHaveTextContent('Выполнено: Жим штанги лёжа4 × 6–880 кг');
  expect(replaced).toHaveTextContent('Вместо «Тяга верхнего блока широким хватом»');
  expect(replaced).toHaveTextContent('24 кг');
  expect(skipped).toHaveTextContent('ПланкаПропущено');

  const note = within(screen.getByRole('heading', { name: 'Заметка' }).parentElement!);
  expect(note.getByText('Плечо немного тянуло, в Смите снизил вес.')).toBeVisible();
});

it('explains when the workout is not found', async () => {
  renderApp(`/calendar/${finishedWorkout.id}`, {
    [`GET /api/workouts/${finishedWorkout.id}`]: errorReply(
      404,
      'NOT_FOUND',
      'Тренировка не найдена',
    ),
  });
  expect(await screen.findByText('Тренировка не найдена')).toBeVisible();
});
