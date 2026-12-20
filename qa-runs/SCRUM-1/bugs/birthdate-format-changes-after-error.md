# Bug draft: Birthdate changes format after a validation error

Status: CREATED as SCRUM-9 (https://test-lab-jc.atlassian.net/browse/SCRUM-9) on 2026-12-20. Relates to SCRUM-1; linked to Qase case TSTORE-26.

## Jira fields

| Field | Value |
|---|---|
| Project | SCRUM |
| Issue type | Bug |
| Summary | Registration: Birthdate changes from MM/DD/YYYY to YYYY-MM-DD after an error in another field |
| Priority | Low (visual and confusing; does not block the registration) |
| Labels | `qa-pipeline`, `registration`, `scrum-1-ac5` |
| Link | relates to SCRUM-1 |
| Environment | https://teststore.automationtesting.co.uk (PrestaShop demo store); Chromium, desktop 1280x900 and emulated mobile 390x844 |

## Description

### Expected (Qase case TSTORE-26, step 5)
When the store rejects the form because of one field, the values already typed in the other fields stay as the user
typed them. SCRUM-1 does not state this; it only says Birthdate is optional (AC5). The expectation comes from the test
case and from the form itself, which asks for `MM/DD/YYYY`.

### Actual
After an "Invalid format." error on Email, the form comes back with Birthdate rewritten from `05/31/1990` to
`1990-05-31`, next to the hint "(E.g.: 05/31/1970)".

### Steps to reproduce
1. Open `/index.php?controller=registration` while signed out.
2. Select "Mr.", fill First name `Qa`, Last name `Tester`, Password `Abc123`.
3. Fill Email with an address without a domain extension, for example `qa.scrum1.<timestamp>@example`.
4. Fill Birthdate with `05/31/1990` and check "I agree to the terms and conditions and the privacy policy".
5. Click **Save** and look at Birthdate.

### Impact
The field shows a date in a format the form says is wrong, so the user may think they made a mistake. The user is not
blocked: after correcting Email and typing the password again, the account is created, and the account page shows the
right date (`05/31/1990`).

### Frequency
Always: 6 of 6 attempts (3 desktop, 3 mobile). Firefox and WebKit were not checked.

### Evidence
- Qase run 7 "Manual SCRUM-1 2026-12-19" (project TSTORE), case TSTORE-26: video, and step 5 screenshots before and
  after Save.

### Traceability
- Story: SCRUM-1 (nearest acceptance criterion: AC5).
- Qase case: TSTORE-26.
