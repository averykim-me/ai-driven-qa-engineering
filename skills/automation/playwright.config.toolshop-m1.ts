import { defineConfig, devices } from '@playwright/test';
import type { M1Options } from './tests/fixtures/toolshop-m1.fixture';

/**
 * Toolshop M1 release QA — campaign config (skills/results/toolshop-m1-release).
 * Kept separate from playwright.config.toolshop.ts, which the research layer (scoring) uses.
 *
 * RC = with-bugs build, one project per environment column of TC_Web_Toolshop_M1.xlsx:
 *   rc-chrome → PC Chrome · rc-safari → Mac Safari (WebKit) · rc-android → Android (emulation) · rc-ios → iOS (emulation)
 * live-* = normal build in the same 4 environments, the LIVE baseline.
 *
 * Run: npm run m1            (all)        npm run m1:live (baseline only)
 * Then: python skills/results/toolshop-m1-release/_build/fill_results.py  → fills the sheet
 *
 * retries: 0 — the first result is the result, and the shared-account login (TC-24) must not be retried.
 */
const desktop = { viewport: { width: 1280, height: 720 } };

export default defineConfig<M1Options>({
  testDir: './tests/specs/toolshop-m1',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: 0,
  workers: 2,
  outputDir: './test-results',
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report-toolshop-m1' }],
    ['json', { outputFile: '../results/toolshop-m1-release/_build/last-run.json' }],
  ],
  use: {
    testIdAttribute: 'data-test',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
  },
  projects: [
    { name: 'rc-chrome', use: { ...devices['Desktop Chrome'], ...desktop, build: 'rc' } },
    { name: 'rc-safari', use: { ...devices['Desktop Safari'], ...desktop, build: 'rc' } },
    { name: 'rc-android', use: { ...devices['Pixel 7'], build: 'rc' } },
    { name: 'rc-ios', use: { ...devices['iPhone 15'], build: 'rc' } },
    { name: 'live-chrome', use: { ...devices['Desktop Chrome'], ...desktop, build: 'live' } },
    { name: 'live-safari', use: { ...devices['Desktop Safari'], ...desktop, build: 'live' } },
    { name: 'live-android', use: { ...devices['Pixel 7'], build: 'live' } },
    { name: 'live-ios', use: { ...devices['iPhone 15'], build: 'live' } },
  ],
});
