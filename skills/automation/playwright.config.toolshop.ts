import { defineConfig } from '@playwright/test';
import type { Options } from './tests/fixtures/base.fixture';
import { TOOLSHOP } from './tests/utils/env';

/**
 * Stage 2 — Toolshop (Practice Software Testing). Runs the same TCs against the normal and the buggy version.
 * Run: npm run test:toolshop  (normal only: npm run test:toolshop:normal)
 */
export default defineConfig<Options>({
  testDir: './tests/specs/toolshop',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: 1,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }], ['./reporters/tc-result-reporter.ts', { suite: 'toolshop' }]],
  use: {
    testIdAttribute: 'data-test',
    viewport: { width: 1280, height: 720 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
  },
  projects: [
    { name: 'normal', use: { baseURL: TOOLSHOP.normal.baseURL, hashRouting: TOOLSHOP.normal.hashRouting } },
    { name: 'with-bugs', use: { baseURL: TOOLSHOP.withBugs.baseURL, hashRouting: TOOLSHOP.withBugs.hashRouting } },
  ],
});
