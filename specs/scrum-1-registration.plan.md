# SCRUM-1 Registration Test Plan

## Application Overview

Test plan for Jira SCRUM-1: create an account on the automation test store (PrestaShop), https://teststore.automationtesting.co.uk/index.php. Form URL (confirmed): /index.php?controller=registration, title "Registration", heading "Create an account". All cases share tests/ui/registration.spec.ts. Every case starts signed out with no cookies and uses generated data (email qa.scrum1.<timestamp>@example.com, names "Qa" / "Tester"); no real personal data. Each case has one action per step; the first step is the CASE INFO line (story and AC tags are added elsewhere).

OBSERVED SITE TEXTS (live exploration):
- Labels: "Social title" (radios "Mr." / "Mrs."), "First name", "Last name", "Email", "Password" (accessible name "Password input", with "Show" button), "Birthdate" (placeholder "MM/DD/YYYY", hint "(E.g.: 05/31/1970)", badge "Optional"), "Receive offers from our partners", "I agree to the terms and conditions and the privacy policy", "Sign up for our newsletter", button "Save". Link "Log in instead!" under "Already have an account?". Name hint: "Only letters and the dot (.) character, followed by a space, are allowed."
- Native HTML required on: First name, Last name, Email, Password, terms checkbox. NOT required: Social title radios, Birthdate, offers, newsletter.
- Native messages (Chromium): empty text fields "Please fill out this field."; terms checkbox "Please check this box if you want to proceed."; email without @ "Please include an '@' in the email address. 'qa.scrum1.1example.com' is missing an '@'."; "qa.scrum1.1@" -> "Please enter a part following '@'. 'qa.scrum1.1@' is incomplete."; "@example.com" -> "Please enter a part followed by '@'. '@example.com' is incomplete." (wording is browser specific; outside Chromium assert only that the form is not submitted).
- Server messages (page reloads on /index.php?controller=registration, red alert plus text under field): email "x@example" (no domain dot) -> "Invalid format."; password 5 or 73 chars -> "Password must be between 6 and 72 characters long"; first name with digit ("Qa1") -> "Invalid format."; birthdate 31/05/1970 -> "Format should be 05/31/1970."; existing email -> "The email is already used, please choose another one or sign in".
- Boundaries: password of 5 rejected, 6 accepted, 72 accepted, 73 rejected.
- Success: redirect to /index.php (title "Test Store"); header shows "Sign out" then "Qa Tester" (first and last name) at top-right, replacing "Sign in".
- Not re-verified live: the "No account? Create one here" link text on the Sign in page (form URL was opened directly); the Last name digits error is assumed to match First name.

POSSIBLE DEFECT: AC2 says "Social title" is required, but the site does not enforce it. The radios have no required attribute and a form submitted with no Mr./Mrs. selected (valid data otherwise, birthdate empty) created the account and logged in as "Qa Tester". The case "Social title is required" keeps the story's expected result (submission blocked) and is expected to fail; do not weaken it. Record in README "Known notes".

Notes: the email-domain check is server side ("x@example" is rejected with "Invalid format."), while the native check only covers a missing @ or missing parts around it. Created test accounts cannot be deleted from the UI; use unique emails per run.

## Test Scenarios

### 1. Registration

**Seed:** `tests/seed.spec.ts`

#### 1.1. Creates an account with all fields filled (happy path)

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 1,2,5,6 | Behavior: positive | Type: smoke | Priority: high | Severity: critical | Automation: to-be-automated | Reason: critical flow, stable and deterministic | Tags: smoke | Preconditions: signed out, no cookies, registration page open | Test data: Mr., Qa, Tester, unique email qa.scrum1.<timestamp>@example.com, password Abc123, birthdate 05/31/1970, terms checked
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
    - expect: The form is shown with no values
  3. Select the 'Mr.' radio under 'Social title'
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email qa.scrum1.<timestamp>@example.com
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered (masked)
  8. Fill 'Birthdate' with "05/31/1970"
    - expect: Field shows 05/31/1970
  9. Check 'I agree to the terms and conditions and the privacy policy'
    - expect: Checkbox is checked
  10. Click 'Save'
    - expect: Redirected to /index.php
    - expect: No error alerts shown
    - expect: Header shows 'Sign out' and 'Qa Tester'

#### 1.2. Creates an account with only the required fields (Birthdate empty)

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 5 | Behavior: positive | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: AC5 optional field, cheap to automate | Tags: birthdate | Preconditions: signed out, registration page open | Test data: Mrs., Qa, Tester, unique email, password Abc123, birthdate empty
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mrs.' radio under 'Social title'
    - expect: 'Mrs.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Leave 'Birthdate' empty (the 'Optional' badge is shown)
    - expect: 'Birthdate' is empty
  9. Check the terms checkbox
    - expect: Checkbox is checked
  10. Click 'Save'
    - expect: Account created and redirected to /index.php
    - expect: Header shows 'Sign out' and 'Qa Tester'

#### 1.3. Shows first and last name at top-right after sign-up

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 6 | Behavior: positive | Type: acceptance | Priority: high | Severity: critical | Automation: to-be-automated | Reason: explicit acceptance criterion | Tags: smoke | Preconditions: signed out, registration page open | Test data: first name Qa, last name Tester, unique email, password Abc123
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
    - expect: Header shows 'Sign in'
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Top-right of the header shows 'Sign out' and the customer name 'Qa Tester'
    - expect: 'Sign in' link is no longer shown

#### 1.4. Registration form is reachable from Sign in -> Create one here

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 1 | Behavior: positive | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: simple navigation check | Tags: navigation | Preconditions: signed out, home page open | Test data: none
  2. Open /index.php
    - expect: Home page is shown
    - expect: Header shows 'Sign in'
  3. Click 'Sign in' in the header
    - expect: Sign in page is shown with the create-account link ('No account? Create one here'; confirm exact text)
  4. Click the create-account link
    - expect: URL contains controller=registration
    - expect: Heading 'Create an account' and the form fields are visible

#### 1.5. Social title is required

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: required-field data row; POSSIBLE DEFECT, site accepts it | Tags: negative | Preconditions: signed out, registration page open | Test data: no Social title selected, other fields valid, unique email
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Leave both 'Social title' radios unselected
    - expect: Neither 'Mr.' nor 'Mrs.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Account is NOT created; a required message is shown for Social title and the user stays on the registration page (observed: site creates the account, see POSSIBLE DEFECT)

#### 1.6. First name is required

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: required-field data row | Tags: negative | Preconditions: signed out, registration page open | Test data: First name empty, other fields valid
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Leave 'First name' empty
    - expect: 'First name' is empty
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Not submitted; native message 'Please fill out this field.' on First name (Chromium)
    - expect: No account created, still on registration page

#### 1.7. Last name is required

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: required-field data row | Tags: negative | Preconditions: signed out, registration page open | Test data: Last name empty, other fields valid
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Leave 'Last name' empty
    - expect: 'Last name' is empty
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Not submitted; 'Please fill out this field.' on Last name (Chromium)
    - expect: Still on registration page

#### 1.8. Email is required

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: required-field data row | Tags: negative, email | Preconditions: signed out, registration page open | Test data: Email empty, other fields valid
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Leave 'Email' empty
    - expect: 'Email' is empty
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Not submitted; 'Please fill out this field.' on Email (Chromium)
    - expect: Still on registration page

#### 1.9. Password is required

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2,3 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: required-field data row | Tags: negative, password | Preconditions: signed out, registration page open | Test data: Password empty, other fields valid
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Leave 'Password' empty
    - expect: 'Password' is empty
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Not submitted; 'Please fill out this field.' on Password (Chromium)
    - expect: Still on registration page

#### 1.10. Terms and conditions agreement is required

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: required-field data row | Tags: negative | Preconditions: signed out, registration page open | Test data: all fields valid, terms unchecked
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Leave 'I agree to the terms and conditions and the privacy policy' unchecked
    - expect: Checkbox is unchecked
  9. Click 'Save'
    - expect: Not submitted; 'Please check this box if you want to proceed.' (Chromium)
    - expect: No account created

#### 1.11. Rejects a 5-character password (one below minimum)

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 3 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: boundary data row | Tags: validation, negative, password | Preconditions: signed out, registration page open | Test data: password Abc12 (5 chars), other fields valid
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc12" (5 characters)
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Error 'Password must be between 6 and 72 characters long'
    - expect: No account created

#### 1.12. Accepts a 6-character password (at minimum)

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 3 | Behavior: positive | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: boundary data row | Tags: validation, password | Preconditions: signed out, registration page open | Test data: password Abc123 (6 chars)
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123" (6 characters)
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Account created, header shows 'Qa Tester'

#### 1.13. Accepts a 72-character password (at maximum)

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 3 | Behavior: positive | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: boundary data row | Tags: validation, password | Preconditions: signed out, registration page open | Test data: 72-char password ('Ab1' x 24)
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with the 72-character value 'Ab1' repeated 24 times
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Account created, header shows 'Qa Tester'

#### 1.14. Rejects a 73-character password (one above maximum)

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 3 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: boundary data row | Tags: validation, negative, password | Preconditions: signed out, registration page open | Test data: 73-char password ('Ab1' x 24 + 'c')
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with the 73-character value 'Ab1' repeated 24 times plus 'c'
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Error 'Password must be between 6 and 72 characters long'
    - expect: No account created

#### 1.15. Rejects an email without '@'

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 4 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: format data row | Tags: validation, negative, email | Preconditions: signed out, registration page open | Test data: qa.scrum1.<timestamp>example.com
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with "qa.scrum1.<timestamp>example.com" (no '@')
    - expect: Field shows the value
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Not submitted; Chromium message "Please include an '@' in the email address. '<value>' is missing an '@'."
    - expect: No account created

#### 1.16. Rejects an email with nothing after '@'

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 4 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: format data row | Tags: validation, negative, email | Preconditions: signed out, registration page open | Test data: qa.scrum1.<timestamp>@
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with "qa.scrum1.<timestamp>@"
    - expect: Field shows the value
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Not submitted; Chromium message "Please enter a part following '@'. '<value>' is incomplete."
    - expect: No account created

#### 1.17. Rejects an email without a domain extension

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 4 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: format data row; server-side check | Tags: validation, negative, email | Preconditions: signed out, registration page open | Test data: qa.scrum1.<timestamp>@example
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with "qa.scrum1.<timestamp>@example"
    - expect: Field shows the value
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Page reloads on registration, error 'Invalid format.' under Email
    - expect: No account created

#### 1.18. Rejects an email with nothing before '@'

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 4 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: format data row | Tags: validation, negative, email | Preconditions: signed out, registration page open | Test data: @example.com
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with "@example.com"
    - expect: Field shows @example.com
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Not submitted; Chromium message "Please enter a part followed by '@'. '@example.com' is incomplete."
    - expect: No account created

#### 1.19. Rejects an already registered email

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 1 | Behavior: negative | Type: regression | Priority: medium | Severity: major | Automation: to-be-automated | Reason: deterministic; creates its own account first | Tags: negative, email | Preconditions: an account created in this test with unique email E, then signed out (clear cookies) | Test data: email E reused
  2. Open /index.php?controller=registration with no cookies
    - expect: Heading 'Create an account' is visible
    - expect: Header shows 'Sign in'
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the already registered email E
    - expect: Field shows E
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Error 'The email is already used, please choose another one or sign in'
    - expect: Header still shows 'Sign in' (not logged in)

#### 1.20. Accepts a valid Birthdate (MM/DD/YYYY)

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 5 | Behavior: positive | Type: functional | Priority: low | Severity: minor | Automation: to-be-automated | Reason: cheap data row | Tags: validation, birthdate | Preconditions: signed out, registration page open | Test data: birthdate 05/31/1970
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Fill 'Birthdate' with "05/31/1970"
    - expect: Field shows 05/31/1970
  9. Check the terms checkbox
    - expect: Checkbox is checked
  10. Click 'Save'
    - expect: Account created, header shows 'Qa Tester'

#### 1.21. Rejects a Birthdate in the wrong format

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 5 | Behavior: negative | Type: functional | Priority: low | Severity: minor | Automation: to-be-automated | Reason: cheap data row | Tags: validation, negative, birthdate | Preconditions: signed out, registration page open | Test data: birthdate 31/05/1970
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Fill 'Birthdate' with "31/05/1970"
    - expect: Field shows 31/05/1970
  9. Check the terms checkbox
    - expect: Checkbox is checked
  10. Click 'Save'
    - expect: Error 'Format should be 05/31/1970.' under Birthdate
    - expect: No account created

#### 1.22. Rejects a First name with digits

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: negative | Type: regression | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: data row; site rule beyond the story (name hint) | Tags: validation, negative | Preconditions: signed out, registration page open | Test data: First name Qa1
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa1"
    - expect: Field shows Qa1
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Error 'Invalid format.' under First name
    - expect: No account created

#### 1.23. Rejects a Last name with digits

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: negative | Type: regression | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: data row; site rule beyond the story | Tags: validation, negative | Preconditions: signed out, registration page open | Test data: Last name Tester1 (expected 'Invalid format.', verify on first run)
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester1"
    - expect: Field shows Tester1
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Error 'Invalid format.' under Last name
    - expect: No account created

#### 1.24. Optional checkboxes (offers, newsletter) are not required

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: positive | Type: regression | Priority: low | Severity: minor | Automation: to-be-automated | Reason: cheap check that only the listed fields are required | Tags: optional-fields | Preconditions: signed out, registration page open | Test data: offers and newsletter unchecked
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "Qa"
    - expect: Field shows Qa
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Leave 'Receive offers from our partners' and 'Sign up for our newsletter' unchecked
    - expect: Both checkboxes are unchecked
  9. Check the terms checkbox
    - expect: Checkbox is checked
  10. Click 'Save'
    - expect: Account created, header shows 'Qa Tester'

#### 1.25. Script in First name is not executed or stored as markup

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 2 | Behavior: negative | Type: security | Priority: low | Severity: normal | Automation: manual | Reason: exploratory security probing, results need human judgement | Tags: security, negative | Preconditions: signed out, registration page open | Test data: First name <script>alert(1)</script>, other fields valid
  2. Open /index.php?controller=registration
    - expect: Heading 'Create an account' is visible
  3. Select the 'Mr.' radio
    - expect: 'Mr.' is selected
  4. Fill 'First name' with "<script>alert(1)</script>"
    - expect: Field shows the text as plain text
  5. Fill 'Last name' with "Tester"
    - expect: Field shows Tester
  6. Fill 'Email' with the unique email
    - expect: Field shows the email
  7. Fill 'Password' with "Abc123"
    - expect: Password is entered
  8. Check the terms checkbox
    - expect: Checkbox is checked
  9. Click 'Save'
    - expect: Rejected with 'Invalid format.' and no script executes (no dialog)

#### 1.26. Registration form layout and Password Show button usability

**File:** `tests/ui/registration.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Registration | AC: 1,3 | Behavior: positive | Type: usability | Priority: low | Severity: minor | Automation: manual | Reason: visual and UX judgement (labels, hints, 'Optional' badge, mobile layout) | Tags: usability | Preconditions: signed out, registration page open, desktop and mobile viewports | Test data: none
  2. Open /index.php?controller=registration on a desktop viewport
    - expect: Labels, name hints and the 'Optional' badge on Birthdate are readable and aligned
  3. Fill 'Password' with "Abc123"
    - expect: Characters are masked
  4. Click 'Show' next to Password
    - expect: Password text is visible and the button toggles to hide it again
  5. Switch to a mobile viewport
    - expect: Layout is readable and fields are not clipped
  6. Submit with an invalid email domain (for example "qa.scrum1.<timestamp>@example") after filling the other fields
    - expect: Values already typed are retained after the server-side error
