import path from 'node:path';
import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import dotenv from 'dotenv';
import { requireEnv } from './src/config/env';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

// Results go to a Qase run (project TSTORE) only from CI, so local runs do not create runs in Qase.
const qaseToken = process.env.CI ? process.env.QASE_TESTOPS_API_TOKEN : undefined;
// The CI workflow creates one run for all its browser jobs and completes it at the end.
const sharedRunId = Number(process.env.QASE_SHARED_RUN_ID) || undefined;
const qaseReporter: ReporterDescription[] = qaseToken
  ? [
      [
        'playwright-qase-reporter',
        {
          mode: 'testops',
          testops: {
            api: { token: qaseToken },
            project: 'TSTORE',
            uploadAttachments: true,
            run: sharedRunId
              ? { id: sharedRunId, complete: false }
              : { title: `CI ${process.env.GITHUB_REF_NAME ?? ''} #${process.env.GITHUB_RUN_NUMBER ?? ''}`, complete: true },
          },
        },
      ],
    ]
  : [];

export default defineConfig({
  testDir: './tests',
  // The seed only opens the store for the planner and generator agents, which run locally.
  testIgnore: process.env.CI ? '**/seed.spec.ts' : undefined,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  // On CI 'list' prints a summary that names the flaky tests (passed only on a retry); Qase alone prints none.
  reporter: [['html'], ...(process.env.CI ? [['list'] as const] : []), ...qaseReporter],
  timeout: 90_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: requireEnv('BASE_URL'),
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 12'] } },
  ],
});
