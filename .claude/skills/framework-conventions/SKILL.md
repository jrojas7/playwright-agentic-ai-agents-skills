---
name: framework-conventions
description: Turn raw Playwright tests (from playwright-test-generator, the healer or by hand) into this framework's structure - page objects, fixtures, JSON test data with zod schemas, data tables, tags and Qase IDs. Use when adding or fixing automated tests in tests/ui, or after the generator writes a test.
---

# Framework conventions for automated tests

`CLAUDE.md` holds the rules; this skill is the checklist for applying them to generated code. Read `CLAUDE.md`
first. When the two disagree, `CLAUDE.md` wins.

## Inputs

- The raw test(s), usually in `tests/generated/` (written by `playwright-test-generator`, which writes one standalone
  test per file with locators and data inline). Treat them as a record of what works on the site: the locators and
  the order of actions. They are deleted once converted.
- The plan (`specs/<key>-<feature>.plan.md`) and the run state (`qa-runs/<KEY>/state.json`) for Qase IDs,
  acceptance criteria and automation status.

## Where each part goes

| Raw test contains | Goes to |
|---|---|
| `page.getBy...` / `page.locator(...)` | `readonly` property (or a method, when parameterised) of a page object in `src/pages/<screen>.page.ts`, or a component (`<name>.component.ts`) when it appears on several screens (header, footer) |
| A sequence of actions (fill form, click Save) | A page-object method named after the user action (`register(user)`, `submit()`) |
| A check reused by several tests (logged in as X) | A page-object `expect*()` method (`expectLoggedIn(name)`) |
| `page.goto(...)` before the steps | A fixture in `src/fixtures/test-fixtures.ts` that returns the page object already opened, with a relative URL |
| Fixed values (names, messages, invalid inputs) | `src/data/<feature>.data.json` + zod schema in `src/data/schemas.ts` + loader `src/data/<feature>.data.ts` |
| Values that must be unique (emails) | A builder in `src/factories/` |
| Values from `.env` | `requireEnv(...)` in a loader or factory, never in a spec |
| The test itself | `tests/ui/<feature>.spec.ts`, one file per feature, importing `test`/`expect` from `src/fixtures/test-fixtures.ts` |

## Locators

Keep a working locator from the raw test only if it follows the priority in `CLAUDE.md` (`getByRole` → `getByLabel`
→ `getByPlaceholder` / `getByText` → `getByTitle` / `getByTestId` → CSS with a comment). Replace XPath and long CSS
chains. Scope locators to a region when the same element appears twice (header vs footer).

## Data tables

Cases that run the same flow with different data are one test generated from a table: one `test()` per row, the
row's values in the test name, never a loop inside a single test. Each row carries:

- `name` - the behaviour, used in the test title
- the values that make the row different (usually `overrides` on a valid user)
- the expected outcome (`message`, `invalidField`...)
- `qaseId` - the Qase case number (`5` for `TSTORE-5`)
- `tags` - the row's story, criterion and type tags

## Traceability (every test)

- **Qase ID:** an annotation `{ type: 'QaseID', description: '<number>' }`. Set it in the test details
  (`test(title, { tag, annotation }, ...)`), not in the body, so it is kept even when a fixture fails. One Qase case
  = one test (or one data row). Take the number from `qa-runs/<KEY>/state.json`.
- **Tags** (`{ tag: [...] }`, never in the title): `@scrum-<n>`, the story's criterion tags (`@ac<n>` for SCRUM-1,
  `@login-ac<n>` SCRUM-6, `@purchase-ac<n>` SCRUM-7; a new story picks a new prefix and it is added to `CLAUDE.md`),
  `@smoke` only for the critical flows, and type tags (`@validation`, `@negative`, plus a topic such as `@password`).

## Browser differences

Messages from the browser itself ("Please fill out this field.") are Chromium's wording. Assert the exact text only
on Chromium-based projects; on others assert that the form was not submitted, and skip with a reason
(`test.skip(({ browserName }) => browserName !== 'chromium', 'Native validation text differs per browser')`), or keep
per-browser texts in data.

## Expected results

Keep the expected result from the plan and the story. A test that fails because the site does not match the story is
a possible defect: never weaken the assertion. Note it in the README's "Known notes" with the Qase ID.

Once the defect is logged in Jira, mark the test as an expected failure as the first line of its body, with the bug
key as the reason: `test.fail(true, '<BUG-KEY>: <what the site does>')`. The assertions stay unchanged. Never use
`test.skip` for a defect. A test marked this way is not broken: do not "heal" it. If it starts passing ("expected to
fail, but passed"), the defect may be fixed: report it, so the marker is removed and the bug re-tested.

## Done when

- [ ] No locators, `page.` calls or literal test data in `tests/ui/`
- [ ] Every automated Qase case maps to exactly one test or data row with its `QaseID` annotation
- [ ] `npx playwright test --list --grep @scrum-<n>` lists every test of the story
- [ ] `npm run lint` and `npm run typecheck` pass with 0 problems
- [ ] The spec passes on chromium (except tests of known defects), then on the other projects
- [ ] `tests/generated/` is empty; README updated (pages, data files, tags, known notes)
