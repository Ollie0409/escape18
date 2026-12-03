// Escape 18 e2e suite. Run from tests/e2e: npx playwright test (see README.md).
// The site is served from the repo root at http://127.0.0.1:8018/escape18/. Every browser uses a trap proxy, so a request that
// escapes the Google mock can never reach the internet; global-teardown fails the run if anything tried.
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E18_PORT || 8018), TRAP = Number(process.env.E18_TRAP || 8019);
process.env.E18_SITE = `http://127.0.0.1:${PORT}/escape18/`;
const proxy = { server: `http://127.0.0.1:${TRAP}`, bypass: '127.0.0.1,localhost' };
const chromebook = { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 };

export default defineConfig({
  testDir: './specs',
  timeout: 120000,
  expect: { timeout: 10000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  globalSetup: './lib/global-setup.mjs',
  use: { locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', proxy, screenshot: 'only-on-failure', trace: 'retain-on-failure', ...chromebook },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...chromebook, proxy } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], ...chromebook, proxy }, grep: /@cross/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'], ...chromebook, proxy }, grep: /@cross/ }
  ]
});
