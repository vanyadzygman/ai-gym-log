import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('a new user registers, stays signed in, signs out and signs in again', async ({ page }) => {
  const email = `e2e-${randomUUID()}@example.com`;
  const navigation = page.getByRole('navigation', { name: 'Разделы' });

  await page.goto('/');
  await expect(page).toHaveURL('/login');
  await page.getByRole('link', { name: 'Создать аккаунт' }).click();

  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Пароль').fill('123');
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await expect(page.getByText('Нужно хотя бы 4 символа, сейчас 3')).toBeVisible();

  await page.getByLabel('Пароль').fill('1234');
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await expect(navigation).toBeVisible();

  await page.reload();
  await expect(navigation).toBeVisible();

  await page.getByRole('link', { name: 'Настройки' }).click();
  await expect(page.getByText(email)).toBeVisible();
  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page).toHaveURL('/login');

  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Пароль').fill('wrong');
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(page.getByRole('alert')).toHaveText('Неверный email или пароль');

  await page.getByLabel('Пароль').fill('1234');
  await page.getByRole('button', { name: 'Войти' }).click();
  await expect(navigation).toBeVisible();
});
