import { randomUUID } from 'node:crypto';
import { expect, type Page } from '@playwright/test';

/** Registers a new user through the interface and waits for the app to open. */
export async function registerNewUser(page: Page) {
  const email = `e2e-${randomUUID()}@example.com`;
  await page.goto('/register');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Пароль').fill('1234');
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await expect(page.getByRole('navigation', { name: 'Разделы' })).toBeVisible();
  return email;
}
