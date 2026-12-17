import { test } from '@playwright/test';

// Seed for playwright-test-planner and playwright-test-generator: opens the store (BASE_URL) so the agents start
// on the application. It is not a test of its own.
test.describe('Test group', () => {
  test('seed', async ({ page }) => {
    await page.goto('/');
  });
});
