import { defineConfig } from '@playwright/test';
import { REALWORLD } from './tests/utils/env';

/**
 * Stage 3 — RealWorld (Conduit). Runs the same TCs against different implementations of one spec to check resilience to DOM differences.
 * Read-only TCs only; no accounts are created.
 * Run: npm run test:realworld
 */
export default defineConfig({
  testDir: './tests/specs/realworld',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: 1,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }], ['./reporters/tc-result-reporter.ts', { suite: 'realworld' }]],
  use: {
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
  },
  projects: [
    { name: 'angular-demo', use: { baseURL: REALWORLD.angularDemo } },
    { name: 'bondar-academy', use: { baseURL: REALWORLD.bondar } },
  ],
});
