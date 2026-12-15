import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:5173';

export default defineConfig({
  testDir: 'tests',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, locale: 'ru-RU', trace: 'retain-on-failure' },
  // Safari on iPhone is the main target. Chromium with the same screen is for computers where
  // WebKit does not start, for example Windows with Smart App Control.
  projects: [
    { name: 'webkit', use: { ...devices['iPhone 15'] } },
    { name: 'chromium', use: { ...devices['iPhone 15'], browserName: 'chromium' } },
  ],
  webServer: {
    command: 'docker compose up --build',
    cwd: '..',
    url: `${baseURL}/api/health`,
    reuseExistingServer: true,
    timeout: 300_000,
  },
});
