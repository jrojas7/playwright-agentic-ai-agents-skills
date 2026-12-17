# CLAUDE.md

Rules for working in this Playwright + TypeScript framework. Follow them when adding or changing tests.
See `README.md` for setup, commands and test coverage.

## Project structure

| Folder | What goes there | What never goes there |
|---|---|---|
| `tests/ui/` | Spec files only (`*.spec.ts`), **one per feature** (login, catalog, cart, checkout...). | Locators, helpers, data tables, a second copy of a test that already exists for another story. |
| `src/pages/` | Page objects (`<name>.page.ts`) and reusable components (`<name>.component.ts`). | Assertions about test data, test logic. |
| `src/fixtures/` | `test.extend(...)`: ready-to-use page objects and other setup/teardown. | Plain utility functions. |
| `src/helpers/` | Shared logic used by several page objects or specs (e.g. `submitForm`). | Test data, config, env access. |
| `src/data/` | Static, non-secret test data per feature as JSON (`<feature>.data.json`), its loader (`<feature>.data.ts`) and the zod schemas (`schemas.ts`). | Secrets, generated data. |
| `src/factories/` | Builders that create data at runtime (`buildUser`, `uniqueEmail`). | Fixed values. |
| `src/config/` | Environment access (`requireEnv`). The only code that reads `process.env` for test data. | Anything else. |
| `src/types/` | Shared types (`UserData`, `Credentials`). | Runtime code. |

## 1. Page objects

- One class per screen in `src/pages/`; parts repeated across screens (header, footer, modals) are components.
- Locators are `readonly` properties assigned in the constructor. Parameterised locators are methods (e.g. `customerLink(fullName)`).
- **No locators in specs.** Specs talk to page objects only (`loginPage.email`, never `page.getByRole(...)`).
- Page objects expose user actions (`login`, `register`, `submit`) and reusable checks (`expectLoggedIn`). Checks that belong to one test stay in that test.
- Locator priority: `getByRole` → `getByLabel` → `getByPlaceholder` / `getByText` → `getByTitle` / `getByTestId` → CSS (only when nothing else works, with a comment explaining why). No XPath, no long CSS chains.
- Scope locators to a region when the same element appears more than once (e.g. the header vs the footer "Sign out").

## 2. Fixtures and hooks

- Reusable preconditions go in **fixtures**, not in `beforeEach`. Example: `loginPage` and `registrationPage` arrive already opened.
- Teardown goes after `await use(...)` in the fixture, so it runs even when the test fails.
- Specs import `test` and `expect` from `src/fixtures/test-fixtures.ts`, never from `@playwright/test`.
- Use `test.beforeEach` only for setup that belongs to one `describe` block and is not reused anywhere else.
- Never use `beforeAll` to share UI state between tests.
- When API fixtures are added, keep them in their own file and combine them with `mergeTests`.
- For tests that need a logged-in user but do not test the login itself, use a setup project that saves `storageState`, plus a fixture that reuses it. Login tests keep logging in through the UI.

## 3. Helpers

- Add a helper only when the same logic is repeated in two or more places. No speculative helpers.
- Helpers are plain, typed functions with no hidden state. They do not read `process.env` directly (use `requireEnv`).

## 4. Test data

- **No data written inside specs.** Fixed values go in `src/data/<feature>.data.json`; generated values come from `src/factories/`.
- Team convention (not a Playwright rule): static data lives in **JSON** so anyone can edit it and other tools can read it. Each feature has three parts:
  1. `<feature>.data.json`: the data. Notes go in a top-level `"$comment"` (JSON has no comments).
  2. A zod schema in `src/data/schemas.ts`. Objects are `.strict()`, so a misspelled key fails on load.
  3. `<feature>.data.ts`: loads the JSON with `parseData` (`src/helpers/parse-data.ts`) and exports named constants. Specs import from this loader, never from the `.json` file, so they only ever see validated data.
- When adding or changing a JSON field, update its schema in the same change. Never cast JSON with `as`: validate it.
- Use `null` in JSON for "leave this field empty/unselected" (JSON has no `undefined`).
- Values that need code (reading `.env`, computed values) stay in the `.ts` loader or in `src/factories/`, not in JSON.
- **Secrets and per-environment values** (credentials, emails, URLs) live in `.env` locally and in GitHub Actions variables/secrets in CI. They are read with `requireEnv` and never committed. Add every new variable to `.env.example`, the README and `.github/workflows/playwright.yml`.
- Cases that differ only in data are written once and generated from a data table: **one test per row**, with the row's values in the test name. Do not loop over rows inside a single test (the first failure hides the other rows).
- Each test creates the data it needs (e.g. a unique email) so tests never collide.

## 5. Writing tests

- A test reads like a test case: **preconditions** (fixtures), **steps** (page object actions), **expected result** (assertions). Separate the three with a blank line.
- Test names state the behaviour: `rejects a 5-character password (one below the 6-character minimum)`.
- Group with `test.describe` per feature and per behaviour (`Checkout` → `Address validation`); stories are traced with tags, not with spec files.
- **Before writing tests for a new story, check which of its scenarios existing tests already prove.** Do not duplicate them: add the new story's tags to those tests (or to a data row with its `tags` field) and write only the missing cases.
- New preconditions go into fixtures that build on existing ones (e.g. `cartWithProducts` → `guestAtAddresses`), not into copied setup steps.
- Tests are independent: no shared state, no required order, safe to run in parallel.
- Use web-first assertions (`await expect(locator).toBeVisible()`, `toHaveText`, `toHaveURL`), which retry on their own.
- **No fixed waits** (`waitForTimeout`). Wait for a real event (response, URL, element state) instead.
- Assert on what the user sees and on the outcome of the action, not on implementation details.
- If a check only applies to one browser or layout, skip it explicitly with a reason: `test.skip(isMobile, 'reason')` or `test.skip(({ browserName }) => browserName !== 'chromium', 'reason')`.
- A test that fails because the site does not match the story is a possible defect: do not weaken the assertion to make it pass. Note it in the README's "Known notes".

## 6. Tags

- Tag with `{ tag: [...] }` on `test.describe` and `test`, never in the title text.
- `@smoke`: the critical flows only (successful account creation, successful login). Keep the set small and fast.
- Story and criterion tags: `@scrum-<n>` for the story, plus one criterion tag per story (`@ac<n>` SCRUM-1, `@login-ac<n>` SCRUM-6, `@purchase-ac<n>` SCRUM-7; new stories pick a new prefix). A test shared by several stories carries the tags of each.
- `--grep @scrum-<n>` must select every test of that story; check it with `npx playwright test --list --grep @scrum-<n>` after adding tags.
- Type tags: `@validation` (format/boundary checks), `@negative` (rejected actions), plus a topic tag (`@password`, `@email`, ...).

## 7. Configuration (`playwright.config.ts`)

- `baseURL` comes from `BASE_URL` (`.env` locally, a GitHub variable in CI). Navigate with relative paths; never hard-code the host.
- `fullyParallel: true`.
- Projects: desktop Chromium, Firefox, WebKit, plus Mobile Chrome and Mobile Safari.
- `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`.
- `forbidOnly` and `retries` are enabled on CI only. Do not add retries to hide flaky tests: fix the cause.
- Timeouts are set once in the config, not per test, unless a test has a documented reason.

## Before finishing a change

- Lint: `npm run lint` must pass with 0 problems (`npm run lint:fix` fixes the automatic ones). Do not disable a rule inline to make it pass; fix the code. The config (`eslint.config.mjs`) enforces many rules in this file: no floating promises / missing `await`, no `waitForTimeout`, no `test.only`, only conditional skips, every test asserts (page-object `expect*()` methods count), web-first assertions.
- Type-check: `npm run typecheck` must pass (`tsconfig.json` is strict and flags unused code). Playwright strips types without checking them, so this is the only type check; CI runs it before the tests.
- Run the affected spec and `npm run test:smoke`. If the change touches the header, layouts or config, also run the smoke tests on `--project="Mobile Chrome"`.
- Update `README.md` when you add a page, data file, env variable, tag or npm script.
