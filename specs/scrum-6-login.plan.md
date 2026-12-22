# SCRUM-6 Login Test Plan

## Application Overview

Test plan for SCRUM-6 (log in on the Login page) of https://teststore.automationtesting.co.uk (BASE_URL, PrestaShop store). Seed: tests/seed.spec.ts. The login page is reached with "Sign in" in the header and has the URL BASE_URL/index.php?controller=authentication (title "Login", heading "Log in to your account", fields "Email" and "Password", button "Sign in", links "Forgot your password?" and "No account? Create one here"). Credentials come from LOGIN_EMAIL, LOGIN_PASSWORD, LOGIN_DISPLAY_NAME (.env); values are never written here.

Observed on the real site (Chromium):
- Valid login: URL changes from .../index.php?controller=authentication to https://teststore.automationtesting.co.uk/index.php, title "Test Store". Header (top right) shows "Sign out" and a link with the display name (LOGIN_DISPLAY_NAME) pointing to the my-account page; the "Sign in" link is gone.
- Wrong email or wrong password: stays on .../index.php?controller=authentication, alert "Authentication failed." and the form is shown again empty.
- Empty email or password: native message "Please fill out this field." (no request sent).
- Email "loginuser": native message "Please include an '@' in the email address. 'loginuser' is missing an '@'."
- Email "loginuser@": native message "Please enter a part following '@'. 'loginuser@' is incomplete."
- Password "1234" (4 chars): native message "Please match the requested format." The password input has pattern ".{5,}", no maxlength.
- Browser note: the texts of AC4.1/AC4.2/AC4.3 and the required-field message are the browser's native HTML5 validation messages. The texts written in this plan are the Chromium texts, which are the story's. Other browsers (Firefox, WebKit, Mobile Safari) word them differently; the automated tests take each browser's own wording from src/data/native-messages.data.json. The cases run on every browser.
- AC1.1 URL check: the login page URL itself already contains "https://teststore.automationtesting.co.uk/index.php" (it is index.php?controller=authentication). A "URL contains index.php" assertion alone therefore PASSES on the login page and cannot prove a redirect. The automated check (case 1) must also assert that the URL no longer contains "controller=authentication" (or equals BASE_URL/index.php) AND the page content ("Sign out" and the display name visible, "Sign in" absent).

POSSIBLE DEFECT: AC4.3 says a password outside 6 to 72 characters shows "Please match the requested format.". On the site the password pattern is ".{5,}" and there is no maximum. Observed: a 5-character password (one below the 6 minimum) shows NO format message; the form is submitted and the site answers "Authentication failed." (a 4-character password does show the format message). A 73-character password (one above the 72 maximum) also shows NO format message and the site answers "Authentication failed.". The 5-character and 73-character cases keep the expected result of the story and are expected to FAIL against the current site. A 6-character and a 72-character password are accepted by the format check, as the story says.

Notes: the case writer adds story and acceptance-criterion tags. Cases are independent; each starts from a fresh browser context (not logged in). No test signs out other sessions or changes the account. Wrong values are fixed non-personal strings.

## Test Scenarios

### 1. SCRUM-6 Login

**Seed:** `tests/seed.spec.ts`

#### 1.1. Successful login with valid credentials redirects to the account home

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC1, AC1.1, AC1.2, AC1.3 | Behavior: positive | Type: smoke | Priority: high | Severity: critical | Automation: to-be-automated | Reason: critical flow, stable and deterministic | Tags: smoke, login, redirect | Assumed: step 5 password field is filled and masked; step 6 the new URL does not contain controller=authentication and the title is "Test Store" (observed, not in the criteria); step 6 the "Sign in" link is gone from the header (common sense) | Preconditions: fresh browser, not logged in, account from LOGIN_EMAIL exists | Test data: LOGIN_EMAIL, LOGIN_PASSWORD, LOGIN_DISPLAY_NAME
  2. Open BASE_URL/index.php (home page)
    - expect: Home page is shown with "Sign in" in the header
  3. Click "Sign in" in the header
    - expect: URL is BASE_URL/index.php?controller=authentication
    - expect: Heading "Log in to your account" is shown with fields Email and Password and a "Sign in" button
  4. Fill the Email field with LOGIN_EMAIL
    - expect: Email field contains the typed value
  5. Fill the Password field with LOGIN_PASSWORD
    - expect: Password field is filled and masked
  6. Click the "Sign in" button of the form
    - expect: AC1.1: user is redirected to a new URL that contains https://teststore.automationtesting.co.uk/index.php and is not the login URL (does not contain controller=authentication)
    - expect: AC1.2: the display name (LOGIN_DISPLAY_NAME) is shown at the top-right of the page
    - expect: AC1.3: a "Sign out" button/link is shown on the page
    - expect: The header "Sign in" link is no longer shown

#### 1.2. Wrong email with a valid password shows Authentication failed

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC2 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: key negative flow, cheap to automate | Tags: negative, email, authentication | Assumed: step 4 password field is filled and masked; step 5 the user is not logged in (no "Sign out" in the header) | Preconditions: fresh browser, not logged in | Test data: email incorrectUser@test.com, password LOGIN_PASSWORD
  2. Open BASE_URL/index.php?controller=authentication (login page, as reached by "Sign in" in the header)
    - expect: Login page is shown with heading "Log in to your account"
  3. Fill the Email field with incorrectUser@test.com
    - expect: Email field contains incorrectUser@test.com
  4. Fill the Password field with LOGIN_PASSWORD
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Alert shows exactly "Authentication failed."
    - expect: Header still shows "Sign in" and no "Sign out"

#### 1.3. Valid email with a wrong password shows Authentication failed

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC3 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: key negative flow, cheap to automate | Tags: negative, password, authentication | Assumed: step 4 password field is filled and masked; step 5 the user is not logged in (no "Sign out" in the header) | Preconditions: fresh browser, not logged in, account from LOGIN_EMAIL exists | Test data: LOGIN_EMAIL, password incorrectPassword
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with LOGIN_EMAIL
    - expect: Email field contains the typed value
  4. Fill the Password field with incorrectPassword
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Alert shows exactly "Authentication failed."
    - expect: Header still shows "Sign in" and no "Sign out"

#### 1.4. Email without @ is rejected with the native format message

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4.1 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: validation case, cheap as a data row; runs on every browser, each browser's own message wording comes from src/data/native-messages.data.json | Tags: validation, negative, email | Assumed: step 4 password field is filled and masked; step 5 no server alert "Authentication failed." is shown because the browser blocks the submit (observed) | Preconditions: fresh browser, not logged in | Test data: email loginuser, password LOGIN_PASSWORD
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with loginuser
    - expect: Email field contains loginuser
  4. Fill the Password field with LOGIN_PASSWORD
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Email field validation message is exactly "Please include an '@' in the email address. 'loginuser' is missing an '@'." (Chromium text; other browsers use their own wording)
    - expect: No "Authentication failed." alert is shown

#### 1.5. Email with nothing after @ is rejected with the native format message

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4.2 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: validation case, cheap as a data row; runs on every browser, each browser's own message wording comes from src/data/native-messages.data.json | Tags: validation, negative, email | Assumed: step 4 password field is filled and masked; step 5 no server alert "Authentication failed." is shown because the browser blocks the submit (observed) | Preconditions: fresh browser, not logged in | Test data: email loginuser@, password LOGIN_PASSWORD
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with loginuser@
    - expect: Email field contains loginuser@
  4. Fill the Password field with LOGIN_PASSWORD
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Email field validation message is exactly "Please enter a part following '@'. 'loginuser@' is incomplete." (Chromium text; other browsers use their own wording)
    - expect: No "Authentication failed." alert is shown

#### 1.6. Rejects a 5-character password (one below the 6-character minimum)

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4.3 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: boundary case from the Definition of Done, cheap as a data row; expected to FAIL (possible defect, see overview); message wording per browser from src/data/native-messages.data.json | Tags: validation, negative, password, boundary | Assumed: step 4 password field is filled and masked | Preconditions: fresh browser, not logged in | Test data: email LOGIN_EMAIL, password 12345 (5 characters)
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with LOGIN_EMAIL
    - expect: Email field contains the typed value
  4. Fill the Password field with 12345
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Password field validation message is exactly "Please match the requested format." (Chromium text; other browsers use their own wording)
    - expect: No "Authentication failed." alert is shown (OBSERVED on site: form is submitted and "Authentication failed." appears instead)

#### 1.7. Rejects a 4-character password (below the minimum)

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4.3 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: validation case, cheap as a data row (passes on the site today); message wording per browser from src/data/native-messages.data.json | Tags: validation, negative, password, boundary | Assumed: step 4 password field is filled and masked | Preconditions: fresh browser, not logged in | Test data: email LOGIN_EMAIL, password 1234 (4 characters)
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with LOGIN_EMAIL
    - expect: Email field contains the typed value
  4. Fill the Password field with 1234
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Password field validation message is exactly "Please match the requested format." (Chromium text; other browsers use their own wording)
    - expect: No "Authentication failed." alert is shown

#### 1.8. Accepts a 6-character password format (at the minimum) and fails authentication on a wrong value

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4.3 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: boundary case, cheap as a data row | Tags: validation, password, boundary | Assumed: step 4 password field is filled and masked; step 5 a 6-character password passes the format check so the server answers "Authentication failed." (the criteria say only that lengths outside 6-72 are rejected; the wrong value is not the account password) | Preconditions: fresh browser, not logged in | Test data: email LOGIN_EMAIL, password abcdef (6 characters, wrong value)
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with LOGIN_EMAIL
    - expect: Email field contains the typed value
  4. Fill the Password field with abcdef
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: No "Please match the requested format." message on the password field
    - expect: User stays on the login page and the alert shows exactly "Authentication failed."

#### 1.9. Accepts a 72-character password format (at the maximum) and fails authentication on a wrong value

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4.3 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: boundary case, cheap as a data row | Tags: validation, password, boundary | Assumed: step 4 password field is filled and masked; step 5 a 72-character password passes the format check so the server answers "Authentication failed." (not stated in the criteria) | Preconditions: fresh browser, not logged in | Test data: email LOGIN_EMAIL, password of 72 times the letter a (wrong value)
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with LOGIN_EMAIL
    - expect: Email field contains the typed value
  4. Fill the Password field with 72 times the letter a
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: No "Please match the requested format." message on the password field
    - expect: User stays on the login page and the alert shows exactly "Authentication failed."

#### 1.10. Rejects a 73-character password (one above the 72-character maximum)

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4.3 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: boundary case, cheap as a data row; expected to FAIL (possible defect, see overview); message wording per browser from src/data/native-messages.data.json | Tags: validation, negative, password, boundary | Assumed: step 4 password field is filled and masked | Preconditions: fresh browser, not logged in | Test data: email LOGIN_EMAIL, password of 73 times the letter a
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with LOGIN_EMAIL
    - expect: Email field contains the typed value
  4. Fill the Password field with 73 times the letter a
    - expect: Password field is filled and masked
  5. Click the "Sign in" button
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Password field validation message is exactly "Please match the requested format." (Chromium text; other browsers use their own wording)
    - expect: No "Authentication failed." alert is shown (OBSERVED on site: form is submitted and "Authentication failed." appears instead)

#### 1.11. Empty email is blocked as a required field

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required-field validation, cheap as a data row; runs on every browser, each browser's own message wording comes from src/data/native-messages.data.json | Tags: validation, negative, email, required | Assumed: the whole case is not in the acceptance criteria (empty fields are an extra the user accepted); step 3 password field is filled and masked; step 4 the required message "Please fill out this field." is the browser's native text (observed in Chromium) and the user stays on the login page | Preconditions: fresh browser, not logged in | Test data: email empty, password LOGIN_PASSWORD
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Password field with LOGIN_PASSWORD
    - expect: Password field is filled and masked
  4. Click the "Sign in" button with the Email field empty
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Email field validation message is exactly "Please fill out this field." (Chromium text; other browsers use their own wording)
    - expect: No "Authentication failed." alert is shown

#### 1.12. Empty password is blocked as a required field

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC4 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required-field validation, cheap as a data row; runs on every browser, each browser's own message wording comes from src/data/native-messages.data.json | Tags: validation, negative, password, required | Assumed: the whole case is not in the acceptance criteria (empty fields are an extra the user accepted); no step fills the password field, so masking does not apply; step 4 the required message "Please fill out this field." is the browser's native text (observed in Chromium) and the user stays on the login page | Preconditions: fresh browser, not logged in | Test data: email LOGIN_EMAIL, password empty
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Login page is shown
  3. Fill the Email field with LOGIN_EMAIL
    - expect: Email field contains the typed value
  4. Click the "Sign in" button with the Password field empty
    - expect: User stays on the login page (URL contains controller=authentication)
    - expect: Password field validation message is exactly "Please fill out this field." (Chromium text; other browsers use their own wording)
    - expect: No "Authentication failed." alert is shown
