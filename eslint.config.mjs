import eslint from '@eslint/js';
import playwright from 'eslint-plugin-playwright';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['node_modules', 'playwright-report', 'test-results', 'blob-report', 'qa-runs/*/evidence/']),
  eslint.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
  },
  {
    files: ['tests/**/*.ts'],
    // The seed is not a test: playwright-test-planner and playwright-test-generator run it to open a browser.
    ignores: ['tests/seed.spec.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/expect-expect': ['error', { assertFunctionPatterns: ['^expect[A-Z].*'] }],
      'playwright/no-focused-test': 'error',
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-skipped-test': ['error', { allowConditional: true }],
      'playwright/prefer-web-first-assertions': 'error',
      'playwright/no-raw-locators': 'error',
      'no-restricted-imports': ['error', { paths: [{ name: '@playwright/test', message: 'Import from src/fixtures/test-fixtures.' }] }],
    },
  },
);
