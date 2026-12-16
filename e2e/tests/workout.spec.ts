import { expect, test } from '@playwright/test';
import { registerNewUser } from './helpers';

test('a workout goes from start to finish and the next day follows', async ({ page }) => {
  await registerNewUser(page);

  await expect(page.getByText('Следующая тренировка')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Понедельник' })).toBeVisible();
  await page.getByRole('button', { name: 'Начать' }).click();

  // the first exercise is open: weight and rest
  const progress = page.getByRole('progressbar', { name: 'Выполнено упражнений' });
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await page.getByLabel('Рабочий вес').fill('62,5');
  await page.getByLabel('Рабочий вес').press('Enter');
  await page.getByRole('button', { name: 'Отдых 2:30' }).click();
  await expect(page.getByRole('timer')).toBeVisible();

  // mark one exercise, skip another, replace a third
  await page.getByRole('button', { name: /^Жим штанги лёжа/, pressed: false }).click();
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('button', { name: 'Развернуть: Жим в Смите, скамья 30°' }).click();
  await page.getByRole('button', { name: 'Пропустить', exact: true }).first().click();
  await expect(page.getByText('Пропущено')).toBeVisible();
  await page.getByRole('button', { name: 'Заменить' }).click();
  await page.getByRole('searchbox').fill('гантелей лёжа');
  await page.getByRole('button', { name: 'Выбрать: Жим гантелей лёжа' }).click();
  await expect(page.getByText(/по программе: Жим в Смите/)).toBeVisible();

  // nothing is lost after a reload, the rest timer goes on
  await page.reload();
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
  await expect(page.getByRole('timer')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Жим штанги лёжа.*62,5 кг/ })).toBeVisible();

  await page.getByRole('button', { name: 'Заметка' }).click();
  await page.getByLabel('Самочувствие, что изменить в следующий раз').fill('Хорошо');
  await page.getByRole('button', { name: 'Сохранить' }).click();

  await page.getByRole('button', { name: 'Завершить тренировку' }).click();
  await expect(page.getByText('Тренировка «Понедельник» сохранена')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Среда' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Понедельник/ })).toContainText('в прошлый раз');

  // the weight is shown the next time
  await page.getByRole('button', { name: /Понедельник/ }).click();
  await page.getByRole('button', { name: 'Начать' }).click();
  await expect(page.getByText('в прошлый раз: 62,5 кг')).toBeVisible();
});
