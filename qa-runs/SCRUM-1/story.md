# SCRUM-1 - Create an account in the "automation test store" site.

- **URL:** https://test-lab-jc.atlassian.net/browse/SCRUM-1
- **Type / status:** Story / In Progress
- **Sprint:** SCRUM Sprint 0
- **Linked issues:** blocks SCRUM-6 (login)
- **Read on:** 2026-12-17

## Acceptance criteria (numbered for traceability)

- **AC1** - Any user can create an account at https://teststore.automationtesting.co.uk/index.php.
- **AC2** - Required fields: "Social title", "First name", "Last name", "Email", "Password",
  "I agree to the terms and conditions and the privacy policy".
- **AC3** - A valid password has between 6 and 72 characters.
- **AC4** - A valid email has an "@", content after the "@", and a domain.
- **AC5** - The "Birthdate" field is optional.
- **AC6** - Once the account is created, the user is shown as logged in, with first name and last name at the
  top-right of the page.

## Description as read from Jira

Acceptance criteria for the testing:

* Any user should be able to create an account in the following URL: [Test Store](https://teststore.automationtesting.co.uk/index.php)
* The "Social title", "First name", "Last name", "Email", "Password", "I agree to the terms and conditions and the privacy policy" should be required fields.
* A valid password should have between 6 and 72 characters
* A valid email should have an "@" and also content after the "@", finally a domain too.
* The "Birthdate" field should be optional.
* Once the account is created, the user should be displayed logged, and the "first name" and "last name" should be displayed at the top-right side of the page.

## Notes

- The story gives no exact error message texts: the planner records what the site shows.
