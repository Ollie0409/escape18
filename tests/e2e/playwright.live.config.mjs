// Live mode (wedstrijdmodus) e2e: only the live specs, in Chromium, Firefox and WebKit (PLAN v3 LE1, IF1, 8.3).
// Same global setup, trap proxy and laptop viewport as playwright.config.mjs; unlike that config there is no @cross filter,
// so every live spec runs in all three browsers. The relay (relay/dev-server.mjs) starts inside each test.
// Run from tests/e2e: npx playwright test -c playwright.live.config.mjs --project=chromium
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E18_PORT || 8018), TRAP = Number(process.env.E18_TRAP || 8019);
process.env.E18_SITE = `http://127.0.0.1:${PORT}/escape18/`;
const proxy = { server: `http://127.0.0.1:${TRAP}`, bypass: '127.0.0.1,localhost' };
const chromebook = { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 };

export default defineConfig({
  testDir: './specs',
  testMatch: /[\/]wedstrijd[^\/]*\.spec\.mjs$/,
  timeout: 120000,
  expect: { timeout: 10000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'test-results/live-results.json' }], ['html', { open: 'never', outputFolder: 'playwright-report/live' }]],
  globalSetup: './lib/global-setup.mjs',
  use: { locale: 'nl-NL', timezoneId: 'Europe/Amsterdam', proxy, screenshot: 'only-on-failure', trace: 'retain-on-failure', ...chromebook },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...chromebook, proxy } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], ...chromebook, proxy } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], ...chromebook, proxy } }
  ]
});
