# SCRUM-6 - As a user, I want to log in on the Login page so I can access my account

- **URL:** https://test-lab-jc.atlassian.net/browse/SCRUM-6
- **Type / status:** Story / In Progress, priority Medium, 3 story points
- **Sprint:** SCRUM Sprint 0
- **Linked issues:** is blocked by SCRUM-1 (create an account, In Progress)
- **Read on:** 2026-12-21
- **Started from:** Slack `#qa-pipeline`

## Credentials removed

When first read, the Jira description had a valid email and password in plain text. They were never copied here: this
repository is public. On 2026-12-22, with the user's yes, they were replaced in Jira with `LOGIN_EMAIL` /
`LOGIN_PASSWORD`. The values are in `.env` and in GitHub secrets. Jira's issue history may still show the old text.

## Acceptance criteria (numbered for traceability)

- **AC1** - Successful login with valid credentials (`LOGIN_EMAIL`, `LOGIN_PASSWORD`) from the login page:
  - AC1.1 redirected to a new URL that contains `https://teststore.automationtesting.co.uk/index.php`;
  - AC1.2 the user is shown at the top-right of the new page;
  - AC1.3 a "Sign out" button is shown on the new page.
- **AC2** - Wrong email (for example `incorrectUser@test.com`) with a valid password: the user stays on the login page
  and sees exactly "Authentication failed."
- **AC3** - Valid email with a wrong password (for example `incorrectPassword`): the user stays on the login page and
  sees exactly "Authentication failed."
- **AC4** - Wrong formats; the user stays on the login page:
  - AC4.1 email without "@" (the story uses the local part of `LOGIN_EMAIL`): exactly
    "Please include an '@' in the email address. '<typed value>' is missing an '@'."
  - AC4.2 email with nothing after "@": exactly "Please enter a part following '@'. '<typed value>' is incomplete."
  - AC4.3 password outside 6 to 72 characters: exactly "Please match the requested format."

## Definition of Done (from the story)

- The 6 scenarios are automated and pass in CI (story's test cases 1-6: positive login, wrong email, wrong password,
  email without "@", email without content after "@", password shorter than 6 characters).
- Error messages are checked by exact text, not only visibility.
- The redirect after login is checked by URL and by page content.

## Description as read from Jira (credentials replaced)

Source: https://teststore.automationtesting.co.uk/index.php

User story: as a user of the site, I want to enter my email and password in the login form and press "Sign in", so
that I can access my account and be redirected to the "my store" page, with the user displayed at the top-right, or
otherwise receive the error "Authentication failed."

Context observed on the page: text fields "Email" and "Password", a "SIGN IN" button, and an error message hidden by
default that shows when the credentials are invalid.

"Reference valid credentials: Email `[removed: LOGIN_EMAIL in .env]` / Password `[removed: LOGIN_PASSWORD in .env]`."

The acceptance criteria are above as numbered. In the original, AC1 and AC3 use the valid email, and AC2 and AC4 use
the valid password, written in plain text.

## Notes for the plan

- AC4.1 and AC4.2 quote Chromium's own validation messages; Firefox and WebKit word them differently (see
  `src/data/native-messages.data.json` from SCRUM-1).
- AC4's "correct password" differs by one character from the one in AC1-AC3: likely a typo (not copied here, as it
  is almost the real password). The valid password is `LOGIN_PASSWORD`.
- AC4.3 does not say which side of the limit the story's test case 6 uses beyond "less than 6 characters"; 72/73
  characters is not in the story's test case list.
- AC1.1: the login page's own URL may also contain `index.php`, so the URL check alone may not prove a redirect.
  Checked once on 2026-12-21: after login the store showed its home page with no query string.
- Not in the criteria: empty fields, signing out, whether the password field hides the text.
