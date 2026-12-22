# Bug draft: Login does not enforce the 6 to 72 character password format

Status: CREATED as SCRUM-10 (https://test-lab-jc.atlassian.net/browse/SCRUM-10) on 2026-12-22. Relates to SCRUM-6; linked to Qase cases TSTORE-32 and TSTORE-36.

## Jira fields

| Field | Value |
|---|---|
| Project | SCRUM |
| Issue type | Bug |
| Summary | Login: 5- and 73-character passwords are not blocked with "Please match the requested format." (6 to 72 characters required) |
| Priority | Medium (format validation only; the login itself stays secure, the store still rejects the wrong password) |
| Labels | `qa-pipeline`, `login`, `scrum-6-ac4` |
| Link | relates to SCRUM-6 |
| Environment | https://teststore.automationtesting.co.uk (PrestaShop demo store); Chromium, Firefox, Mobile Chrome (observed locally); WebKit and Mobile Safari not checked yet |

## Description

### Expected (SCRUM-6, AC4)
A password that is not between 6 and 72 characters is blocked on the login page with the exact message
"Please match the requested format.", and the user stays on the login page without submitting.

### Actual
The password field accepts any value of 5 characters or more (`pattern=".{5,}"`, no `maxlength`). With 5 or 73
characters the browser shows no message: the form is submitted, the page reloads with an empty password field and
the store answers "Authentication failed.". Passwords of 4 characters or fewer are blocked as expected.

The registration page (SCRUM-1) enforces 6 to 72 characters, so the two pages disagree.

### Steps to reproduce (Qase cases TSTORE-32 and TSTORE-36)
1. Open `/index.php?controller=authentication` while signed out.
2. Fill Email with any well-formed address (for example `incorrectUser@test.com`).
3. Fill Password with `12345` (5 characters), or with 73 characters (for example 73 times `a`).
4. Click **Sign in**.

### Frequency
Always: every run of TSTORE-32 and TSTORE-36 on Chromium, Firefox and Mobile Chrome on 2026-12-21 (6 of 6).

### Evidence
- Screenshots to attach (made-up email, no account data):
  `evidence/2026-12-21/bug-password-5-chars-before-submit.png` (5-character password shown with "Show", no message)
  and `evidence/2026-12-21/bug-password-5-chars-after-submit.png` (form submitted, "Authentication failed.").
- Field attributes read on the page: `pattern=".{5,}"`, no `maxlength`; `validationMessage` empty with 5 and 73
  characters.
- Automated tests: `tests/ui/login.spec.ts`, "blocks the submit when the password has 5 characters (one below the
  6-character minimum)" and "... 73 characters (one above the 72-character maximum)".
- Not checked: whether the server itself rejects 73+ character passwords for other reasons.

### Traceability
- Story: SCRUM-6, acceptance criterion AC4 (sub-check AC4.3).
- Qase cases: TSTORE-32 (5 characters), TSTORE-36 (73 characters).
