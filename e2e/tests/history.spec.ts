import { expect, test } from '@playwright/test';
import { registerNewUser } from './helpers';

test('a finished workout shows up in the calendar and the stats', async ({ page }) => {
  await registerNewUser(page);
  await page.getByRole('button', { name: 'Начать' }).click();
  await page.getByLabel('Рабочий вес').fill('60');
  await page.getByLabel('Рабочий вес').press('Enter');
  await page.getByRole('button', { name: /^Жим штанги лёжа/, pressed: false }).click();
  await page.getByRole('button', { name: 'Завершить тренировку' }).click();
  await expect(page.getByText('Тренировка «Понедельник» сохранена')).toBeVisible();

  // the calendar marks today and opens what was done
  const today = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long' }).format(new Date());
  await page.getByRole('link', { name: 'Календарь' }).click();
  await expect(
    page.getByRole('button', { name: `${today}, сегодня, Понедельник` }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('link', { name: `Понедельник, ${today}` }).click();
  await expect(page.getByRole('heading', { name: today })).toBeVisible();
  await expect(page.getByText(/^Понедельник\. Выполнено 1 из 8 за/)).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Жим штанги лёжа' })).toContainText(
    '60 кг',
  );
  await page.getByRole('link', { name: 'Назад' }).click();
  await expect(page.getByRole('link', { name: `Понедельник, ${today}` })).toBeVisible();

  // the stats count it
  await page.getByRole('link', { name: 'Статистика' }).click();
  await expect(page.getByText('тренировка за всё время')).toContainText('1');
  await expect(page.getByText('Цель: 3 тренировки в неделю')).toBeVisible();

  // settings are saved and the theme is there right after a reload
  await page.getByRole('link', { name: 'Настройки' }).click();
  const saved = () => page.waitForResponse((response) => response.url().endsWith('/api/settings'));
  await Promise.all([saved(), page.getByText('Светлая').click()]);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await Promise.all([saved(), page.getByRole('button', { name: 'Больше тренировок' }).click()]);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('radio', { name: 'Светлая' })).toBeChecked();
  await expect(page.getByRole('group', { name: 'Цель на неделю' })).toContainText('4тренировки');
});
