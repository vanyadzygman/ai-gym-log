import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { registerNewUser } from './helpers';

/** Checks the screen against WCAG 2.1 A and AA with axe: labels, roles, contrast and more. */
async function expectAccessible(page: Page, screen: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const found = violations.map(
    ({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`,
  );
  expect(found, `${screen}: ${found.join('; ')}`).toEqual([]);
}

// Without motion axe sees the final colours, not a fading screen.
test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

test('sign-in screens are accessible', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('button', { name: 'Войти' })).toBeVisible();
  await expectAccessible(page, 'login');

  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.getByText('Введите пароль')).toBeVisible();
  await expectAccessible(page, 'login with errors');

  await page.goto('/register');
  await expect(page.getByRole('button', { name: 'Создать аккаунт' })).toBeVisible();
  await expectAccessible(page, 'register');
});

for (const theme of ['Тёмная', 'Светлая'] as const) {
  test(`screens of the app are accessible, theme «${theme}»`, async ({ page }) => {
    await registerNewUser(page);
    const nav = page.getByRole('navigation', { name: 'Разделы' });

    if (theme === 'Светлая') {
      await page.goto('/settings');
      const saved = page.waitForResponse((response) => response.url().endsWith('/api/settings'));
      await page.getByText('Светлая').click();
      await saved;
      await page.goto('/');
    }

    await expect(page.getByRole('button', { name: 'Начать' })).toBeVisible();
    await expectAccessible(page, 'home');

    await page.getByRole('button', { name: 'Начать' }).click();
    await expect(page.getByLabel('Рабочий вес')).toBeVisible();
    await expectAccessible(page, 'workout');

    await page.getByRole('button', { name: 'Отдых 2:30' }).click();
    await page.getByRole('button', { name: /^Жим штанги лёжа/, pressed: false }).click();
    await expect(page.getByRole('timer')).toBeVisible();
    await expectAccessible(page, 'workout with a mark and the timer');

    await page.getByRole('button', { name: 'Заменить' }).click();
    await expect(page.getByRole('searchbox')).toBeVisible();
    await expectAccessible(page, 'replacement');
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Завершить тренировку' }).click();
    await expect(page.getByText('Тренировка «Понедельник» сохранена')).toBeVisible();
    await expectAccessible(page, 'home after the workout');

    await nav.getByRole('link', { name: 'Программа' }).click();
    await expect(page.getByRole('link', { name: /^Понедельник/ })).toBeVisible();
    await expectAccessible(page, 'program');

    await page.getByRole('link', { name: /^Понедельник/ }).click();
    await expect(page.getByRole('heading', { name: '8 упражнений' })).toBeVisible();
    await expectAccessible(page, 'day');

    await nav.getByRole('link', { name: 'Упражнения' }).click();
    await expect(page.getByRole('searchbox')).toBeVisible();
    await expectAccessible(page, 'library');

    await page.getByRole('link', { name: /^Жим штанги лёжа/ }).click();
    await expect(page.getByRole('heading', { name: 'Жим штанги лёжа' })).toBeVisible();
    await expectAccessible(page, 'exercise');

    await page.goto('/exercises/new');
    await expect(page.getByLabel('Название')).toBeVisible();
    await expectAccessible(page, 'new exercise');

    await nav.getByRole('link', { name: 'Календарь' }).click();
    await expect(page.getByRole('link', { name: /^Понедельник, / })).toBeVisible();
    await expectAccessible(page, 'calendar');

    await page.getByRole('link', { name: /^Понедельник, / }).click();
    await expect(page.getByText(/^Понедельник\. Выполнено 1 из 8/)).toBeVisible();
    await expectAccessible(page, 'finished workout');

    await nav.getByRole('link', { name: 'Статистика' }).click();
    await expect(page.getByText('тренировка за всё время')).toBeVisible();
    await expectAccessible(page, 'stats');

    await page.getByRole('link', { name: 'Настройки' }).click();
    await expect(page.getByRole('radio', { name: theme })).toBeChecked();
    await expectAccessible(page, 'settings');

    await page.goto('/no-such-page');
    await expect(page.getByRole('heading', { name: 'Нет такой страницы' })).toBeVisible();
    await expectAccessible(page, 'not found');
  });
}
