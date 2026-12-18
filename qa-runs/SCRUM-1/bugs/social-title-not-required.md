# Bug draft: Social title is not required at registration

Status: CREATED as SCRUM-8 (https://test-lab-jc.atlassian.net/browse/SCRUM-8) on 2026-12-18. Relates to SCRUM-1; linked to Qase case TSTORE-5.

## Jira fields

| Field | Value |
|---|---|
| Project | SCRUM |
| Issue type | Bug |
| Summary | Registration: account is created without a Social title, although it is a required field |
| Priority | High (from Qase case TSTORE-5) |
| Labels | `qa-pipeline`, `registration`, `scrum-1-ac2` |
| Link | relates to SCRUM-1 |
| Environment | https://teststore.automationtesting.co.uk (PrestaShop demo store); Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari |

## Description

### Expected (SCRUM-1, AC2)
"Social title" is a required field. Saving the registration form without a Social title is blocked: a required message
is shown for Social title, no account is created and the user stays on the registration page.

### Actual
The form is accepted without a Social title. The account is created, the user is redirected to the home page
(`/index.php`) and shown as logged in.

### Steps to reproduce (Qase case TSTORE-5)
1. Open `/index.php?controller=registration` while signed out.
2. Leave both Social title options ("Mr." and "Mrs.") unselected.
3. Fill First name `Qa`, Last name `Tester`, a new unique Email and Password `Abc123`.
4. Check "I agree to the terms and conditions and the privacy policy".
5. Click **Save**.

### Frequency
Always: 15 of 15 attempts in CI run "CI main #1" (5 browser projects x 3 attempts) and every local run on
Chromium, Firefox and Mobile Chrome.

### Evidence
- Qase run "CI main #1" (project TSTORE, run 1), case TSTORE-5: screenshot (`test-failed-1.png`), Playwright trace
  and error context on each failed result.
- GitHub Actions run: https://github.com/jrojas7/playwright-agentic-ai-agents-skills/actions/runs/50181484442
  (artifact `playwright-report`).
- Automated test: `tests/ui/registration.spec.ts`, "requires a Social title".

### Traceability
- Story: SCRUM-1, acceptance criterion AC2.
- Qase case: TSTORE-5 (linked).

