import { expect, test } from '@playwright/test';
import { registerNewUser } from './helpers';

test('the owner edits a day of the program and the changes stay after reload', async ({ page }) => {
  await registerNewUser(page);
  await page.getByRole('link', { name: 'Программа' }).click();
  await expect(page.getByRole('list', { name: 'Дни программы' }).getByRole('link')).toHaveCount(3);

  await page.getByRole('link', { name: /Понедельник/ }).click();

  // rename and recolour the day
  await page.getByRole('button', { name: 'Переименовать день' }).click();
  await page.getByLabel('Название дня').fill('Грудь и спина');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await page.getByRole('radio', { name: 'Голубой' }).click();

  // add an exercise from the library
  await page.getByRole('button', { name: 'Добавить упражнение' }).click();
  await page.getByRole('searchbox').fill('планка');
  await page.getByRole('button', { name: 'Выбрать: Планка' }).click();
  const exercises = page.getByRole('list', { name: /Упражнения дня/ });
  await expect(exercises.getByRole('listitem')).toHaveCount(9);

  // move the first exercise one place down with the keyboard; the list listens to the arrows
  // a moment after the drag starts, so each step waits for what a screen reader would hear
  const announcement = page.getByRole('status').filter({ hasText: /место/ });
  await page.getByRole('button', { name: 'Переместить: Жим штанги лёжа' }).focus();
  await page.keyboard.press('Space');
  await expect(announcement).toHaveText('Новое место: 1');
  await page.keyboard.press('ArrowDown');
  await expect(announcement).toHaveText('Новое место: 2');
  await page.keyboard.press('Space');
  await expect(announcement).toHaveText('Перемещено на место 2');

  // change the rest of an exercise
  await page.getByRole('button', { name: 'Изменить: Планка' }).click();
  await page.getByLabel('Отдых, секунд').fill('45');
  await page.getByLabel('Подсказка').click();

  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Грудь и спина' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Голубой' })).toBeChecked();
  const names = exercises.getByRole('listitem').locator('span').filter({ hasNotText: 'отдых' });
  await expect(names.nth(0)).toHaveText('Тяга верхнего блока широким хватом');
  await expect(names.nth(1)).toHaveText('Жим штанги лёжа');
  await expect(page.getByText('4 × 10–12, отдых 0:45')).toBeVisible();
});

test('a user creates an own exercise and finds it in the library', async ({ page }) => {
  await registerNewUser(page);
  await page.getByRole('link', { name: 'Упражнения' }).click();
  await page.getByRole('link', { name: 'Своё' }).click();

  await page.getByLabel('Название').fill('Жим Арнольда');
  await page
    .getByRole('group', { name: 'Основные мышцы' })
    .getByRole('button', { name: 'передняя дельта' })
    .click();
  await page.getByRole('button', { name: 'Создать упражнение' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Жим Арнольда' })).toBeVisible();

  await page.getByRole('link', { name: 'Назад' }).click();
  await page.getByRole('searchbox', { name: 'Найти упражнение' }).fill('арнольд');
  await expect(page.getByRole('link', { name: /Жим Арнольда/ })).toBeVisible();
});
