# AI agents + skills QA project

Playwright + TypeScript framework driven by Claude Code agents. Rules for writing tests are in `CLAUDE.md`.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values. `.env` is git-ignored; never commit it.

## Commands

| Command | What it does |
|---|---|
| `npm test` | All tests, all projects (Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari) |
| `npm run test:smoke` | `@smoke` tests on Chromium |
| `npx playwright test --grep @scrum-1` | Every test of one Jira story |
| `npm run lint` / `npm run lint:fix` | ESLint (must report 0 problems) |
| `npm run typecheck` | TypeScript strict check (Playwright does not type-check) |

## Structure

Rules are in `CLAUDE.md`. In short: specs in `tests/ui/` (one per feature), page objects and components in
`src/pages/`, fixtures in `src/fixtures/` (specs import `test-fixtures.ts`), JSON test data with zod schemas in `src/data/`, runtime
builders in `src/factories/`, environment access in `src/config/`. `tests/seed.spec.ts` only opens the store for the
planner and generator agents.

The `framework-conventions` skill (`.claude/skills/framework-conventions/SKILL.md`) is the checklist for turning
generated tests into this structure. Each automated test carries its Qase case in a
`{ type: 'QaseID', description: '<number>' }` annotation.

## Test coverage

| Feature | Spec | Story | Page objects | Data |
|---|---|---|---|---|
| Registration | `tests/ui/registration.spec.ts` (24 tests, `TSTORE-1` to `TSTORE-24`) | SCRUM-1 (`@scrum-1`, `@ac1`-`@ac6`) | `registration.page.ts`, `customer-form.component.ts`, `header.component.ts`, `home.page.ts`, `login.page.ts` | `registration.data.json`, `native-messages.data.json` |
| Login | `tests/ui/login.spec.ts` (15 tests, `TSTORE-27` to `TSTORE-41`) | SCRUM-6 (`@scrum-6`, `@login-ac1`-`@login-ac4`); SCRUM-7 (`@scrum-7`, `@purchase-ac1`-`@purchase-ac3`, `@purchase-ac11`): 3 own tests and 4 shared with SCRUM-6 | `login.page.ts`, `my-account.page.ts`, `header.component.ts`, `home.page.ts` | `login.data.json`, `native-messages.data.json`; account from `LOGIN_*` |
| Catalog | `tests/ui/catalog.spec.ts` (4 tests, `TSTORE-42` to `TSTORE-45`) | SCRUM-7 (`@purchase-ac4`) | `category.page.ts` | `catalog.data.json` |
| Cart | `tests/ui/cart.spec.ts` (6 tests, `TSTORE-46` to `TSTORE-51`) | SCRUM-7 (`@purchase-ac5`, `@purchase-ac6`) | `product.page.ts`, `cart.page.ts`, `header.component.ts` | `cart.data.json` |
| Checkout (guest) | `tests/ui/checkout.spec.ts` (21 tests, `TSTORE-53` to `TSTORE-73`) | SCRUM-7 (`@purchase-ac7`-`@purchase-ac10`) | `checkout.page.ts`, `customer-form.component.ts`, `order-confirmation.page.ts` | `checkout.data.json`, `native-messages.data.json` |

`TSTORE-25` (script in First name) and `TSTORE-26` (layout and usability) are manual cases. Last manual run
(Qase run 7, 2026-12-19): `TSTORE-25` passed; `TSTORE-26` failed on its last step: after an error in another field, Birthdate comes back
as `1990-05-31` instead of `05/31/1990` ([SCRUM-9](https://test-lab-jc.atlassian.net/browse/SCRUM-9)).
`TSTORE-52` (a new guest's cart has only what the customer added) is manual too: it failed on 2026-12-30 (Qase run 24,
[SCRUM-11](https://test-lab-jc.atlassian.net/browse/SCRUM-11)).

## Known notes

These tests fail because the site does not match the story. They are defects; do not weaken them. Once logged in
Jira, each one is marked `test.fail(true, '<bug key>: ...')`, so CI stays green while the defect exists and the test
turns red ("expected to fail, but passed") when it is fixed: then remove the marker and re-test the bug.

| Qase case | Story / AC | Bug | Test | What the site does |
|---|---|---|---|---|
| `TSTORE-5` | SCRUM-1 AC2 | [SCRUM-8](https://test-lab-jc.atlassian.net/browse/SCRUM-8) | `requires a Social title` | Creates the account when no Social title is selected; the story says it is required. |
| `TSTORE-32`, `TSTORE-36` | SCRUM-6 AC4 | [SCRUM-10](https://test-lab-jc.atlassian.net/browse/SCRUM-10) | `blocks the submit when the password has 5 characters` / `73 characters` | The login password field only requires 5 characters (`pattern=".{5,}"`) and has no maximum, so 5- and 73-character passwords are sent and the store answers "Authentication failed."; the story says 6 to 72 characters are enforced with "Please match the requested format." |

**Every run of the purchase test (`TSTORE-71`) creates a real, unpaid order in the public store.** It runs on desktop
Chromium only and is part of `npm run test:smoke`; do not run it in loops.

A new guest's cart gets products nobody chose, or loses the first product (SCRUM-11). The `cleanCart` fixture
(`src/fixtures/cart-api-fixtures.ts`) empties the cart through the store's own requests before each cart and checkout test, so
this defect does not make them fail; the products it removed are listed in the test's `SCRUM-11` annotation.

The successful login test (`TSTORE-27`) and the sign-out test (`TSTORE-41`) are skipped on Mobile Chrome and Mobile
Safari: after login the mobile header shows only an account icon, with no "Sign out" link and no name text, while the story describes the desktop header.
Whether that is a defect is an open question for the story owner.

The browsers' own validation texts (`native-messages.data.json`) are confirmed on all five projects by CI run
"CI main #1", except the two that SCRUM-7 added (list selection and too-short value), not yet confirmed on WebKit. On the Windows machine where these tests were written, Playwright's WebKit does not start (missing
`harfbuzz-icu.dll`), so WebKit and Mobile Safari only run in CI (Linux).

## Environment variables

| Variable | Used by | Where it is set |
|---|---|---|
| `BASE_URL` | Playwright `baseURL` | `.env` locally, GitHub variable in CI |
| `LOGIN_EMAIL`, `LOGIN_PASSWORD`, `LOGIN_DISPLAY_NAME` | Login tests | `.env` locally, GitHub secrets in CI |
| `QASE_API_TOKEN` | Qase MCP server (Claude Code) | Windows user environment variable (see below) |
| `QASE_API_TOKEN` (secret) | Qase reporter in CI: sends results to a run in project `TSTORE` | GitHub secret; the workflow passes it as `QASE_TESTOPS_API_TOKEN`. Local runs never report to Qase. |
| `SLACK_WEBHOOK_URL` (secret) | Slack alert when the scheduled CI run does not pass | GitHub secret only. Anyone who has this URL can post in the channel; never commit it. |

## CI

`.github/workflows/playwright.yml` runs on every push and pull request to `main`/`master`, on demand, and from Monday
to Friday at 12:17 UTC (08:17 in UTC-4), because the store can change when our code does not: lint, type-check, then
all tests on the five projects, one parallel job per project. The last job, `test`, passes only when all the others
passed; the branch rule `Protect main` requires a check with that name, so do not rename it. All jobs send their results
to one Qase run; after "Re-run failed jobs", each repeated job creates its own run. The workflow needs, in the repository's Settings -> Secrets and variables -> Actions: the
variable `BASE_URL`, the secrets `LOGIN_EMAIL`, `LOGIN_PASSWORD` and `LOGIN_DISPLAY_NAME` (login tests), the secret
`QASE_API_TOKEN` for Qase results, and the secret `SLACK_WEBHOOK_URL` for the alert below. Each project's HTML
report is kept as an artifact, `playwright-report-<project>`.

When the scheduled run does not pass, `.github/workflows/slack-alert.yml` posts a message with a link to the run in
`#qa-pipeline`. To check the webhook, run that workflow by hand: Actions -> Slack alert -> Run workflow. GitHub turns off
scheduled runs in a public repository after 60 days without activity; turn them on again from the Actions page.

**The `LOGIN_*` account must be a throwaway one:** a made-up `@example.com` email and a password used nowhere else. The
HTML report records every typed value, so anyone who can download the artifact can read this login.

## QA process (`/qa-story <JIRA-KEY>`)

The `qa-story` skill (`.claude/skills/qa-story/SKILL.md`) runs the QA process for one Jira story, for example `/qa-story SCRUM-1`.

| Step | What happens | Done by | Status |
|---|---|---|---|
| 1 | Read the story, number its acceptance criteria and check the story for problems (credentials, contradictions, weak checks) before planning | `qa-story` skill (Atlassian MCP) | Built |
| 2 | Test plan saved to `specs/<key>-<feature>.plan.md`; the user reviews it, with every expected result the story does not state, before step 3 | `playwright-test-planner` agent | Built |
| 3 | Cases created in Qase project `TSTORE`, one suite per feature, linked to the story | `qase-case-writer` agent | Built |
| 4 | Manual cases run in the browser; video, a screenshot per step and results in a Qase run `Manual <KEY> <date>` | `manual-test-runner` agent (Playwright script + Qase MCP), checked by `qa-story` | Built |
| 5 | Failures drafted as Jira bugs, created after the user confirms, linked to the story and the Qase case, with a screenshot attached | `qa-story` skill (Atlassian MCP) | Built |
| 6 | Automated tests in `tests/ui/`, one per automated Qase case | `playwright-test-generator` agent + `framework-conventions` skill | Built |
| 7 | Branch, commit and pull request, after the user confirms | `qa-story` skill | Built |
| 8 | CI result checked, every retried test listed; results in a Qase run; cases set to *Automated* after the merge | `qa-story` skill + GitHub Actions + Qase reporter | Built |
| 9 | Failures classified; test problems healed after the user confirms, real defects never healed | `playwright-test-healer` agent, with the rules in `qa-story` | Built |
| 10 | QA report page per story in Confluence (space `QA`), created or updated after the user confirms; draft in `qa-runs/<KEY>/report.html` | `qa-story` skill (Atlassian MCP) | Built |
| 0 | A message with a story key in Slack `#qa-pipeline` starts the process; progress is posted in its thread | `qa-slack-trigger` skill (Slack connector) | Built |

`/qa-story <BUG-KEY>` re-tests a fixed bug: it runs the bug's case again and, after the user confirms, closes the bug in Jira.

Run files are kept in `qa-runs/<KEY>/`: `story.md` (the story as read), `state.json` (Qase suite, case IDs, manual runs and bugs, so a re-run does not create duplicates) `report.html` (the Confluence page as published) and `bugs/` (bug drafts). Screenshots and videos of manual runs stay in `evidence/`, which is git-ignored; the copies to share are in Qase.

### Start from Slack (`/qa-slack-trigger`)

Post a message with one story key (for example `SCRUM-6`) in `#qa-pipeline`. The `qa-slack-trigger` skill
(`.claude/skills/qa-slack-trigger/SKILL.md`) takes only the key, and only from allowed Slack user IDs. It reacts
👀 when it starts, ✅ when the run ends and ❌ when it stops on an error, and posts progress in the message's thread.

- Approvals (Qase cases, bugs, push, healing, Confluence report) are given in Claude Code, never by replying in Slack.
- It runs when `/qa-slack-trigger` is typed in Claude Code, or from a scheduled task in the Claude desktop app, which
  only runs while the app is open and the computer is on.
- Nothing secret is posted in Slack. Credentials in a story are never copied anywhere; the tests read them from `.env`.

## MCP servers (`.mcp.json`)

| Server | Purpose |
|---|---|
| `playwright-test` | Playwright planner, generator and healer agents |
| `qase` | Official Qase MCP server ([`@qase/mcp-server`](https://github.com/qase-tms/qase-mcp-server)): creates test cases, runs, results and attachments in Qase |

### Qase MCP server

Runs locally with `npx` (needs Node.js 20+), so it works on every Qase plan, including Free. The hosted Qase connector does not work on the Free plan.

1. Create an API token in Qase: <https://app.qase.io/user/api/token> (EU workspaces: <https://app-eu.qase.io/user/api/token>).
2. Set it as a Windows user environment variable. Claude Code fills `${QASE_API_TOKEN}` in `.mcp.json` from the system environment, not from `.env`:

   ```powershell
   [Environment]::SetEnvironmentVariable('QASE_API_TOKEN', '<your token>', 'User')
   ```

3. Fully restart the Claude app so it picks up the variable, and approve the `qase` project server if asked.
4. EU workspace (`app-eu.qase.io`): add `"QASE_API_DOMAIN": "api-eu.qase.io"` to the `qase` server's `env` in `.mcp.json`.

Free plan note: Qase keeps test history for 30 days, so execution evidence older than that is removed.
