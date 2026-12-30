# SCRUM-7 Purchase Test Plan

## Application Overview

Test plan for SCRUM-7 (buy products in the Test Store) on https://teststore.automationtesting.co.uk (BASE_URL, PrestaShop store). Seed: tests/seed.spec.ts. Source of the criteria: qa-runs/SCRUM-7/story.md. Explored on 2026-12-30 with Chromium. 35 cases: Login 3, Catalog 4, Cart 7, Checkout 21; 34 to be automated and 1 manual.

User decisions applied: AC4 compares the whole list of 7 products; the completed purchase (AC9) runs automated on desktop Chromium only; AC8 and the other cases run on every browser project (except AC11 on mobile, see that case); checkout is tested as a guest only.

SHARED WITH SCRUM-6 (no cases written here; add this story's tags to the existing tests): AC1 = TSTORE-27; AC2.1 = TSTORE-28; AC2.2 = TSTORE-29; AC2.4 = TSTORE-30. Empty email alone (TSTORE-37) and empty password alone (TSTORE-38) also exist. Only AC2.3 (both empty) is new.

NOT COVERED: purchase as a logged-in customer (user decision: guest only). Sort options outside AC4 ("Sales, highest to lowest", "Relevance", "Reference, A to Z", "Reference, Z to A"). Checks on fields the criteria do not list as validated (email format on the guest form, digits in Last name, maximum lengths). An empty Country cannot be tested: its "Please choose" option is disabled and "United States" is preselected.

POSSIBLE DEFECT: a new guest cart contains products nobody added. It appeared on the first "Add to cart" in 6 of 6 fresh sessions where the cart was checked; the header showed "Cart (0)" just before the click.
1) Added "Mug The best is yet to come" from its product page: the modal said "There are 2 items in your cart.", subtotal $46.90; extra line "Pack Mug + Framed poster" $35.00.
2) Added the mug: header "Cart (3)", subtotal $50.14; extra line "Hummingbird printed t-shirt" (quantity 2 by the amounts, $19.12 each). Adding the cushion then gave "Cart (4)".
3, 4, 5) Three separate new browser contexts, mug added: "There are 2 items in your cart." each time; extra line "Hummingbird printed t-shirt" $19.12 (Size M / White once, Size S / Black twice).
6) Mug added: "There are 2 items in your cart." (extra product not inspected).
The reviewer repeated the defect on 2026-12-30 in 4 of 4 new sessions (2 Chromium, 2 Firefox; extra line "Hummingbird printed t-shirt", quantity 1 each time).
Workaround seen to work once, in session 6: delete every line (header "Cart (0)") and add the mug again: "There is 1 item in your cart.", only the mug. The cart preconditions below use it (CLEAN CART). The automation must record every occurrence (test annotation) instead of hiding it. AC5.1 done literally on a brand-new session would fail on the current site; case 3.7 (manual) targets the defect itself.

SITE COMPARED WITH THE STORY: all product prices, shipping $7.00, subtotal $30.80, totals $37.80 and $40.07 and "Taxes: $2.27" match. Differences and details:
- Headings and buttons are upper-cased on screen ("SHOPPING CART", "PLACE ORDER", "YOUR ORDER IS CONFIRMED"); compare case-insensitively or by DOM text.
- "Sort by:" has 8 options; AC4 describes 4.
- AC7.5 full Chromium text: "Please lengthen this text to 5 characters or more (you are currently using 4 characters).". The field has minlength 5 and maxlength 12.
- AC10.2: the reopened step keeps Social title, First name, Last name and Email, but the terms and privacy checkbox is unchecked again and Password is empty.
- AC11: at 393 px width the header showed no name and no "Sign out" (only cart and search were in its text). The mobile user icon was not confirmed.

OBSERVED TEXTS AND PAGES:
- Redirect (AC3): /index.php?controller=authentication&back=my-account, heading "Log in to your account", no message.
- Server messages on Addresses (red alert on the step, repeated under the field): Invalid postcode - should look like "NNNNN" (for ABCDE, 331011 and 33101-1234); "Invalid name" (digit in First name or Last name).
- Browser messages (Chromium): "Please fill out this field.", "Please select an item in the list.", "Please check this box if you want to proceed.". Firefox and WebKit word them differently (src/data/native-messages.data.json has the required field and checkbox; texts for the list selection and the too-short value still have to be added).
- Guest form "Personal Information": "Order as a guest | Sign in"; Social title (Mr., Mrs.), First name, Last name (help: "Only letters and the dot (.) character, followed by a space, are allowed."), Email, Password (Optional), Birthdate (Optional), "Receive offers from our partners", "I agree to the terms and conditions and the privacy policy", "Sign up for our newsletter", button "Continue".
- Addresses: note "The selected address will be used both as your personal address (for invoice) and as your delivery address."; First name and Last name are prefilled; fields Company (Optional), Address, Address Complement (Optional), City, State (placeholder "Please choose", disabled), Zip/Postal Code, Country (France, United States), Phone (Optional), "Use this address for invoice too" (checked), button "Continue".
- Shipping Method: "My carrier", "Delivery next day!", "$7.00", button "Continue".
- Payment: "Pay by bank wire", "Pay by Check", "I agree to the terms of service and will adhere to them unconditionally.", "Place order".
- Confirmation: /index.php?controller=order-confirmation&..., title "Order confirmation", "Your order is confirmed", "Payment method: Payments by check".
- The checkout header has the logo and "Contact us" only (no cart link).
- Product names on category cards are cut with "..."; the full name is the image's alt text and the product page title.

SETUP BLOCKS used in Preconditions:
- CLEAN CART: fresh browser, not logged in. Open the mug page, click "Add to cart", open BASE_URL/index.php?controller=cart&action=show and delete every line until the header shows "Cart (0)".
- TWO-PRODUCT CART: CLEAN CART, then add "Mug The best is yet to come" from its product page and "Brown bear cushion" (default Color: White) from its product page, quantity 1 each. Header "Cart (2)".

Product pages: mug BASE_URL/index.php?id_product=6&rewrite=mug-the-best-is-yet-to-come&controller=product; cushion BASE_URL/index.php?id_product=10&id_product_attribute=24&rewrite=brown-bear-cushion&controller=product.

One real order was placed during exploration. The case writer adds story and acceptance-criterion tags.

## Test Scenarios

### 1. Login

**Seed:** `tests/seed.spec.ts`

#### 1.1. Both login fields empty are blocked by the required message on Email

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC2.3 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: validation case, cheap as one more data row of the existing blocked-by-browser table | Tags: validation, negative, email, password, required | Assumed: step 2 both fields are empty on opening; step 3 the Email field (first empty field) receives the message and focus and no 'Authentication failed.' alert appears (the criteria give only the text and that the customer stays on the page) | Preconditions: fresh browser, not logged in | Test data: email empty, password empty
  2. Open BASE_URL/index.php?controller=authentication
    - expect: Heading 'Log in to your account' is shown with empty Email and Password fields
  3. Click the 'Sign in' button with both fields empty
    - expect: The customer stays on the login page (URL contains controller=authentication)
    - expect: The Email field is focused and its browser message is exactly 'Please fill out this field.' (Chromium text; other browsers use their own wording)
    - expect: No 'Authentication failed.' alert is shown

#### 1.2. My account without a session redirects to the login page

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC3 | Behavior: negative | Type: security | Priority: high | Severity: major | Automation: to-be-automated | Reason: access control check, one navigation, stable | Tags: security, negative, redirect | Assumed: none | Preconditions: fresh browser, not logged in (no session cookies) | Test data: BASE_URL/index.php?controller=my-account
  2. Open BASE_URL/index.php?controller=my-account
    - expect: The URL contains controller=authentication and back=my-account
    - expect: Heading 'Log in to your account' is shown
    - expect: No error message is shown

#### 1.3. Sign out returns the header to Sign in

**File:** `tests/ui/login.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Login | AC: AC11 | Behavior: positive | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: core session flow; skip on the mobile projects with the reason that the header there has only a user icon | Tags: logout, authentication | Assumed: step 2 'Sign out' and the display name disappear (the criteria only say 'Sign in' is shown again) | Preconditions: desktop browser, logged in with LOGIN_EMAIL / LOGIN_PASSWORD through the login page, header shows LOGIN_DISPLAY_NAME and 'Sign out'; nothing is added to this account | Test data: LOGIN_EMAIL, LOGIN_PASSWORD, LOGIN_DISPLAY_NAME
  2. Click 'Sign out' in the header
    - expect: The header shows 'Sign in' again
    - expect: 'Sign out' and LOGIN_DISPLAY_NAME are no longer in the header

### 2. Catalog

**Seed:** `tests/seed.spec.ts`

#### 2.1. Sort Art by Name, A to Z lists the 7 full names in order

**File:** `tests/ui/catalog.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Catalog | AC: AC4.1 | Behavior: positive | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: data row of the sort table; exact list comparison is tedious by hand | Tags: sorting, catalog | Assumed: step 2 the page shows 'There are 7 products.' and the sort button reads 'Relevance'; step 3 the list of options opens; step 4 the sort button shows the chosen option | Preconditions: fresh browser, not logged in | Test data: Art category
  2. Open BASE_URL/index.php?id_category=9&controller=category
    - expect: The Art category shows 'There are 7 products.' and 'Sort by:' with 'Relevance'
  3. Click the 'Sort by:' dropdown
    - expect: The list of sort options is shown, including 'Name, A to Z'
  4. Select 'Name, A to Z'
    - expect: The sort button shows 'Name, A to Z'
    - expect: The 7 full names are, in order: Brown bear - Vector graphics; Hummingbird - Vector graphics; Mountain fox - Vector graphics; Pack Mug + Framed poster; The adventure begins Framed poster; The best is yet to come' Framed poster; Today is a good day Framed poster

#### 2.2. Sort Art by Name, Z to A lists the 7 full names in reverse order

**File:** `tests/ui/catalog.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Catalog | AC: AC4.2 | Behavior: positive | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: data row of the sort table | Tags: sorting, catalog | Assumed: step 2 the page shows 'There are 7 products.' and the sort button reads 'Relevance'; step 3 the list of options opens; step 4 the sort button shows the chosen option | Preconditions: fresh browser, not logged in | Test data: Art category
  2. Open BASE_URL/index.php?id_category=9&controller=category
    - expect: The Art category shows 'There are 7 products.' and 'Sort by:' with 'Relevance'
  3. Click the 'Sort by:' dropdown
    - expect: The list of sort options is shown, including 'Name, Z to A'
  4. Select 'Name, Z to A'
    - expect: The sort button shows 'Name, Z to A'
    - expect: The 7 full names are, in order: Today is a good day Framed poster; The best is yet to come' Framed poster; The adventure begins Framed poster; Pack Mug + Framed poster; Mountain fox - Vector graphics; Hummingbird - Vector graphics; Brown bear - Vector graphics

#### 2.3. Sort Art by Price, low to high never goes down in price

**File:** `tests/ui/catalog.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Catalog | AC: AC4.3 | Behavior: positive | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: data row of the sort table | Tags: sorting, price, catalog | Assumed: step 2 the page shows 'There are 7 products.' and the sort button reads 'Relevance'; step 3 the list of options opens; step 4 the sort button shows the chosen option | Preconditions: fresh browser, not logged in | Test data: Art category
  2. Open BASE_URL/index.php?id_category=9&controller=category
    - expect: The Art category shows 'There are 7 products.' and 'Sort by:' with 'Relevance'
  3. Click the 'Sort by:' dropdown
    - expect: The list of sort options is shown, including 'Price, low to high'
  4. Select 'Price, low to high'
    - expect: The sort button shows 'Price, low to high'
    - expect: The 7 prices are, in order: $9.00, $9.00, $9.00, $29.00, $29.00, $29.00, $35.00 (names of same-price products are not checked)
    - expect: The last product is Pack Mug + Framed poster ($35.00)

#### 2.4. Sort Art by Price, high to low never goes up in price

**File:** `tests/ui/catalog.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Catalog | AC: AC4.4 | Behavior: positive | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: data row of the sort table | Tags: sorting, price, catalog | Assumed: step 2 the page shows 'There are 7 products.' and the sort button reads 'Relevance'; step 3 the list of options opens; step 4 the sort button shows the chosen option | Preconditions: fresh browser, not logged in | Test data: Art category
  2. Open BASE_URL/index.php?id_category=9&controller=category
    - expect: The Art category shows 'There are 7 products.' and 'Sort by:' with 'Relevance'
  3. Click the 'Sort by:' dropdown
    - expect: The list of sort options is shown, including 'Price, high to low'
  4. Select 'Price, high to low'
    - expect: The sort button shows 'Price, high to low'
    - expect: The 7 prices are, in order: $35.00, $29.00, $29.00, $29.00, $9.00, $9.00, $9.00 (names of same-price products are not checked)
    - expect: The first product is Pack Mug + Framed poster ($35.00)

### 3. Cart

**Seed:** `tests/seed.spec.ts`

#### 3.1. Adding the mug confirms one item in the cart

**File:** `tests/ui/cart.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Cart | AC: AC5.1 | Behavior: positive | Type: functional | Priority: high | Severity: critical | Automation: to-be-automated | Reason: entry point of the purchase flow | Tags: cart | Assumed: step 2 the product page shows the name, the price $11.90 and 'Add to cart' | Preconditions: CLEAN CART (fresh browser, not logged in; add the mug once, delete every cart line until 'Cart (0)'; record any product nobody added) | Test data: Mug The best is yet to come, $11.90, quantity 1
  2. Open the mug product page
    - expect: 'Mug The best is yet to come', $11.90 and the 'Add to cart' button are shown; header shows 'Cart (0)'
  3. Click 'Add to cart'
    - expect: A modal titled 'Product successfully added to your shopping cart' is shown
    - expect: The modal says 'There is 1 item in your cart.'
    - expect: The header shows 'Cart (1)'

#### 3.2. Adding the cushion after the mug shows two items

**File:** `tests/ui/cart.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Cart | AC: AC5.2 | Behavior: positive | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: core cart behaviour, stable after the cart is cleaned | Tags: cart | Assumed: step 2 the product page shows the name, the price $18.90 and 'Color: White'; step 3 the modal title is the same as for the first product | Preconditions: CLEAN CART, then the mug added once from its product page (header 'Cart (1)') | Test data: Brown bear cushion, $18.90, default Color: White, quantity 1
  2. Open the cushion product page
    - expect: 'Brown bear cushion', $18.90 and Color 'White' are shown; header shows 'Cart (1)'
  3. Click 'Add to cart'
    - expect: The modal 'Product successfully added to your shopping cart' says 'There are 2 items in your cart.'
    - expect: The header shows 'Cart (2)'

#### 3.3. Deleting one of two products leaves one item

**File:** `tests/ui/cart.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Cart | AC: AC5.3 | Behavior: positive | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: core cart behaviour | Tags: cart, delete | Assumed: step 3 the mug line disappears and the cushion line stays | Preconditions: TWO-PRODUCT CART (CLEAN CART, then mug and cushion added, header 'Cart (2)') | Test data: delete Mug The best is yet to come
  2. Open BASE_URL/index.php?controller=cart&action=show
    - expect: The mug and the cushion are listed; header shows 'Cart (2)'
  3. Click the delete icon on the mug line
    - expect: The header shows 'Cart (1)'
    - expect: Only the Brown bear cushion is listed

#### 3.4. Deleting the last product empties the cart and disables checkout

**File:** `tests/ui/cart.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Cart | AC: AC5.4 | Behavior: positive | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: limit of the cart (zero items) | Tags: cart, delete, boundary | Assumed: none | Preconditions: CLEAN CART, then the mug added once (header 'Cart (1)') | Test data: Mug The best is yet to come
  2. Open BASE_URL/index.php?controller=cart&action=show
    - expect: Only the mug is listed; header shows 'Cart (1)'
  3. Click the delete icon on the mug line
    - expect: The header shows 'Cart (0)'
    - expect: The text 'There are no more items in your cart' is shown
    - expect: The 'Proceed to checkout' button is disabled

#### 3.5. Cart page shows both products and the totals

**File:** `tests/ui/cart.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Cart | AC: AC6 | Behavior: positive | Type: functional | Priority: high | Severity: critical | Automation: to-be-automated | Reason: amounts must be checked exactly | Tags: cart, price | Assumed: none | Preconditions: TWO-PRODUCT CART as a guest with no address (CLEAN CART, then mug and cushion added, quantity 1 each) | Test data: mug $11.90, cushion $18.90 Color: White, shipping $7.00
  2. Open BASE_URL/index.php?controller=cart&action=show
    - expect: Heading 'Shopping Cart' is shown
    - expect: Exactly 2 lines: Mug The best is yet to come $11.90 and Brown bear cushion $18.90 with 'Color: White', quantity 1 each
    - expect: The summary shows '2 items' $30.80, 'Shipping' $7.00 and 'Total (tax incl.)' $37.80

#### 3.6. Continue shopping leaves the cart and keeps its products

**File:** `tests/ui/cart.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Cart | AC: AC6 | Behavior: positive | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: cheap navigation check | Tags: cart, navigation | Assumed: step 3 the destination is the home page BASE_URL/index.php (the criteria only say the cart is left) | Preconditions: TWO-PRODUCT CART (CLEAN CART, then mug and cushion added) | Test data: mug and cushion, quantity 1 each
  2. Open BASE_URL/index.php?controller=cart&action=show
    - expect: Both products are listed; header shows 'Cart (2)'
  3. Click 'Continue shopping'
    - expect: The cart page is left (home page BASE_URL/index.php)
    - expect: The header still shows 'Cart (2)'

#### 3.7. A new guest cart contains only the product the customer added

**File:** `tests/ui/cart.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Cart | AC: AC5.1 | Behavior: positive | Type: functional | Priority: high | Severity: critical | Automation: manual | Reason: the story says the extra product appears only sometimes, so an automated check could change between pass and fail; a manual run gives screenshots and video | Tags: cart, defect-check | Assumed: step 4 only the mug line, quantity 1, and its subtotal $11.90: the criteria only state the modal text and the header | Preconditions: brand-new browser session (no cookies), not logged in; do NOT use CLEAN CART | Test data: Mug The best is yet to come, $11.90, quantity 1
  2. Open the mug product page
    - expect: 'Mug The best is yet to come' and $11.90 are shown; header shows 'Cart (0)'
  3. Click 'Add to cart'
    - expect: A modal titled 'Product successfully added to your shopping cart' is shown
    - expect: The modal says 'There is 1 item in your cart.'
    - expect: The header shows 'Cart (1)'
  4. Open BASE_URL/index.php?controller=cart&action=show
    - expect: Only the 'Mug The best is yet to come' line is listed, quantity 1
    - expect: The summary shows '1 item' and subtotal $11.90

### 4. Checkout

**Seed:** `tests/seed.spec.ts`

#### 4.1. Guest personal information requires First name

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.6 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required-field validation, data row | Tags: validation, negative, required | Assumed: steps 2-5 each control shows the entered state; step 6 the message is attached to First name and the next step stays closed | Preconditions: TWO-PRODUCT CART; guest on BASE_URL/index.php?controller=order with 'Personal Information' open and empty | Test data: First name empty, Last name Pérez, Email qa.user+<unique>@example.com
  2. Select Social title 'Mrs.'
    - expect: 'Mrs.' is selected
  3. Fill 'Last name' with Pérez
    - expect: The field shows Pérez
  4. Fill 'Email' with qa.user+<unique>@example.com
    - expect: The field shows the typed address
  5. Check 'I agree to the terms and conditions and the privacy policy'
    - expect: The box is checked
  6. Click 'Continue'
    - expect: The customer stays on 'Personal Information'
    - expect: First name shows exactly 'Please fill out this field.' (Chromium text)

#### 4.2. Guest personal information requires Last name

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.6 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required-field validation, data row | Tags: validation, negative, required | Assumed: steps 2-5 each control shows the entered state; step 6 the message is attached to Last name and the next step stays closed | Preconditions: TWO-PRODUCT CART; guest on BASE_URL/index.php?controller=order with 'Personal Information' open and empty | Test data: First name Ana, Last name empty, Email qa.user+<unique>@example.com
  2. Select Social title 'Mrs.'
    - expect: 'Mrs.' is selected
  3. Fill 'First name' with Ana
    - expect: The field shows Ana
  4. Fill 'Email' with qa.user+<unique>@example.com
    - expect: The field shows the typed address
  5. Check 'I agree to the terms and conditions and the privacy policy'
    - expect: The box is checked
  6. Click 'Continue'
    - expect: The customer stays on 'Personal Information'
    - expect: Last name shows exactly 'Please fill out this field.' (Chromium text)

#### 4.3. Guest personal information requires Email

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.6 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required-field validation, data row | Tags: validation, negative, required, email | Assumed: steps 2-5 each control shows the entered state; step 6 the message is attached to Email and the next step stays closed | Preconditions: TWO-PRODUCT CART; guest on BASE_URL/index.php?controller=order with 'Personal Information' open and empty | Test data: First name Ana, Last name Pérez, Email empty
  2. Select Social title 'Mrs.'
    - expect: 'Mrs.' is selected
  3. Fill 'First name' with Ana
    - expect: The field shows Ana
  4. Fill 'Last name' with Pérez
    - expect: The field shows Pérez
  5. Check 'I agree to the terms and conditions and the privacy policy'
    - expect: The box is checked
  6. Click 'Continue'
    - expect: The customer stays on 'Personal Information'
    - expect: Email shows exactly 'Please fill out this field.' (Chromium text)

#### 4.4. Guest personal information requires the terms and privacy checkbox

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.6 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: consent must not be skippable | Tags: validation, negative, required, terms | Assumed: steps 2-5 each control shows the entered state; step 6 the message is attached to the checkbox and the next step stays closed | Preconditions: TWO-PRODUCT CART; guest on BASE_URL/index.php?controller=order with 'Personal Information' open and empty | Test data: Mrs., Ana, Pérez, qa.user+<unique>@example.com, terms unchecked
  2. Select Social title 'Mrs.'
    - expect: 'Mrs.' is selected
  3. Fill 'First name' with Ana
    - expect: The field shows Ana
  4. Fill 'Last name' with Pérez
    - expect: The field shows Pérez
  5. Fill 'Email' with qa.user+<unique>@example.com
    - expect: The field shows the typed address
  6. Click 'Continue' leaving the terms and privacy checkbox unchecked
    - expect: The customer stays on 'Personal Information'
    - expect: The checkbox shows exactly 'Please check this box if you want to proceed.' (Chromium text)

#### 4.5. A valid address with a 5-character Zip/Postal Code (at the minimum) opens Shipping Method

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.5, AC8 | Behavior: positive | Type: functional | Priority: high | Severity: critical | Automation: to-be-automated | Reason: happy path of Addresses and at-limit value for the postcode | Tags: validation, boundary, address | Assumed: steps 2-5 each control shows the entered value; step 6 a 5-character code is accepted (the criteria only say shorter ones are blocked) and Shipping Method shows the carrier given as reference data | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted (Mrs. Ana Pérez, unique email, terms checked) and 'Addresses' open with First name and Last name prefilled | Test data: 123 Test Street, Miami, Florida, 33101, United States
  2. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  3. Fill 'City' with Miami
    - expect: The field shows Miami
  4. Select 'State' Florida
    - expect: Florida is selected; Country shows United States
  5. Fill 'Zip/Postal Code' with 33101
    - expect: The field shows 33101
  6. Click 'Continue'
    - expect: The 'Shipping Method' step opens with 'My carrier', 'Delivery next day!' and $7.00
    - expect: No error message is shown

#### 4.6. A 4-character Zip/Postal Code (one below the minimum) is blocked by the browser

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.5 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: boundary case; the automation must type the value key by key (pressSequentially) so the browser applies the length check | Tags: validation, negative, boundary, postcode | Assumed: steps 2-5 each control shows the entered value | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted (Mrs. Ana Pérez, unique email, terms checked) and 'Addresses' open | Test data: 123 Test Street, Miami, Florida, Zip 3310
  2. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  3. Fill 'City' with Miami
    - expect: The field shows Miami
  4. Select 'State' Florida
    - expect: Florida is selected
  5. Type 3310 in 'Zip/Postal Code'
    - expect: The field shows 3310
  6. Click 'Continue'
    - expect: The customer stays on 'Addresses'
    - expect: Zip/Postal Code shows exactly 'Please lengthen this text to 5 characters or more (you are currently using 4 characters).' (Chromium text; other browsers use their own wording)

#### 4.7. A 6-digit Zip/Postal Code (one above NNNNN) is rejected by the server

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.1, AC7.5 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: above-limit boundary, data row | Tags: validation, negative, boundary, postcode | Assumed: steps 2-5 each control shows the entered value; step 6 a 6-digit code is rejected with the AC7.1 message (the criteria do not mention longer codes; observed on the site) | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: 123 Test Street, Miami, Florida, Zip 331011
  2. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  3. Fill 'City' with Miami
    - expect: The field shows Miami
  4. Select 'State' Florida
    - expect: Florida is selected
  5. Fill 'Zip/Postal Code' with 331011
    - expect: The field shows 331011
  6. Click 'Continue'
    - expect: The customer stays on 'Addresses'
    - expect: The message 'Invalid postcode - should look like "NNNNN"' is shown

#### 4.8. A letters-only Zip/Postal Code is rejected

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.1 | Behavior: negative | Type: functional | Priority: high | Severity: major | Automation: to-be-automated | Reason: format validation, data row | Tags: validation, negative, postcode | Assumed: steps 2-5 each control shows the entered value | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: 123 Test Street, Miami, Florida, Zip ABCDE
  2. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  3. Fill 'City' with Miami
    - expect: The field shows Miami
  4. Select 'State' Florida
    - expect: Florida is selected
  5. Fill 'Zip/Postal Code' with ABCDE
    - expect: The field shows ABCDE
  6. Click 'Continue'
    - expect: The customer stays on 'Addresses'
    - expect: The message 'Invalid postcode - should look like "NNNNN"' is shown

#### 4.9. A First name with a digit is rejected

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.2 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: format validation, data row | Tags: validation, negative, name | Assumed: steps 2-6 each control shows the entered value | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: First name Ana1, 123 Test Street, Miami, Florida, 33101
  2. Fill 'First name' with Ana1 (replacing the prefilled value)
    - expect: The field shows Ana1
  3. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  4. Fill 'City' with Miami
    - expect: The field shows Miami
  5. Select 'State' Florida
    - expect: Florida is selected
  6. Fill 'Zip/Postal Code' with 33101
    - expect: The field shows 33101
  7. Click 'Continue'
    - expect: The customer stays on 'Addresses'
    - expect: The message 'Invalid name' is shown

#### 4.10. An empty Address is blocked as a required field

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.3 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required-field validation, data row | Tags: validation, negative, required, address | Assumed: steps 2-4 each control shows the entered value | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: Address empty, Miami, Florida, 33101
  2. Fill 'City' with Miami
    - expect: The field shows Miami
  3. Select 'State' Florida
    - expect: Florida is selected
  4. Fill 'Zip/Postal Code' with 33101
    - expect: The field shows 33101
  5. Click 'Continue' leaving 'Address' empty
    - expect: The customer stays on 'Addresses'
    - expect: Address shows exactly 'Please fill out this field.' (Chromium text)

#### 4.11. A State that was not chosen is blocked

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7.4 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required selection, data row | Tags: validation, negative, required, address | Assumed: steps 2-4 each control shows the entered value | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open with State still 'Please choose' | Test data: 123 Test Street, Miami, State not chosen, 33101
  2. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  3. Fill 'City' with Miami
    - expect: The field shows Miami
  4. Fill 'Zip/Postal Code' with 33101
    - expect: The field shows 33101
  5. Click 'Continue' leaving 'State' on 'Please choose'
    - expect: The customer stays on 'Addresses'
    - expect: State shows exactly 'Please select an item in the list.' (Chromium text; other browsers use their own wording)

#### 4.12. An empty First name on Addresses is blocked as a required field

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7 | Behavior: negative | Type: functional | Priority: low | Severity: normal | Automation: to-be-automated | Reason: required-field validation, data row | Tags: validation, negative, required, name | Assumed: AC7 has no row for this field: steps 2-6 each control shows the entered value; step 7 'Please fill out this field.' on First name and the step stays open | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: First name empty, 123 Test Street, Miami, Florida, 33101
  2. Clear the prefilled 'First name'
    - expect: The field is empty
  3. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  4. Fill 'City' with Miami
    - expect: The field shows Miami
  5. Select 'State' Florida
    - expect: Florida is selected
  6. Fill 'Zip/Postal Code' with 33101
    - expect: The field shows 33101
  7. Click 'Continue'
    - expect: The customer stays on 'Addresses'
    - expect: First name shows 'Please fill out this field.' (Chromium text)

#### 4.13. An empty Last name on Addresses is blocked as a required field

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7 | Behavior: negative | Type: functional | Priority: low | Severity: normal | Automation: to-be-automated | Reason: required-field validation, data row | Tags: validation, negative, required, name | Assumed: AC7 has no row for this field: steps 2-6 each control shows the entered value; step 7 'Please fill out this field.' on Last name and the step stays open | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: Last name empty, 123 Test Street, Miami, Florida, 33101
  2. Clear the prefilled 'Last name'
    - expect: The field is empty
  3. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  4. Fill 'City' with Miami
    - expect: The field shows Miami
  5. Select 'State' Florida
    - expect: Florida is selected
  6. Fill 'Zip/Postal Code' with 33101
    - expect: The field shows 33101
  7. Click 'Continue'
    - expect: The customer stays on 'Addresses'
    - expect: Last name shows 'Please fill out this field.' (Chromium text)

#### 4.14. An empty City is blocked as a required field

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required-field validation, data row | Tags: validation, negative, required, address | Assumed: AC7 has no row for this field: steps 2-4 each control shows the entered value; step 5 'Please fill out this field.' on City and the step stays open | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: 123 Test Street, City empty, Florida, 33101
  2. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  3. Select 'State' Florida
    - expect: Florida is selected
  4. Fill 'Zip/Postal Code' with 33101
    - expect: The field shows 33101
  5. Click 'Continue' leaving 'City' empty
    - expect: The customer stays on 'Addresses'
    - expect: City shows 'Please fill out this field.' (Chromium text)

#### 4.15. An empty Zip/Postal Code is blocked as a required field

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC7 | Behavior: negative | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: required-field validation and zero-length boundary of the postcode, data row | Tags: validation, negative, required, postcode | Assumed: AC7 has no row for an empty postcode: steps 2-4 each control shows the entered value; step 5 'Please fill out this field.' on Zip/Postal Code and the step stays open | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: 123 Test Street, Miami, Florida, Zip empty
  2. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  3. Fill 'City' with Miami
    - expect: The field shows Miami
  4. Select 'State' Florida
    - expect: Florida is selected
  5. Click 'Continue' leaving 'Zip/Postal Code' empty
    - expect: The customer stays on 'Addresses'
    - expect: Zip/Postal Code shows 'Please fill out this field.' (Chromium text)

#### 4.16. Payment step shows the order summary and both payment options

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC8, AC8.1 | Behavior: positive | Type: acceptance | Priority: high | Severity: critical | Automation: to-be-automated | Reason: amounts and tax checked exactly on every browser without placing an order | Tags: price, tax, payment | Assumed: none | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information (Mrs. Ana Pérez, unique email, terms checked) and address (123 Test Street, Miami, Florida, 33101, United States) submitted; 'Shipping Method' open with 'My carrier' selected. No order is placed | Test data: mug $11.90, cushion $18.90, shipping $7.00, Florida tax 6%
  2. Click 'Continue' on 'Shipping Method'
    - expect: The 'Payment' step opens
    - expect: The summary shows '2 items', Subtotal $30.80, Shipping $7.00, 'Total (tax excl.)' $37.80, 'Taxes: $2.27' and 'Total (tax incl.)' $40.07
    - expect: The payment options 'Pay by bank wire' and 'Pay by Check' are shown

#### 4.17. Place order is enabled only after a payment option and the terms are selected

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC8.2 | Behavior: negative | Type: functional | Priority: high | Severity: critical | Automation: to-be-automated | Reason: prevents an order without consent; no order is placed | Tags: validation, terms, payment | Assumed: step 2 nothing is preselected; steps 3-4 each control shows the selected state; step 4 'Place order' becomes enabled once both are selected (the criteria only say it stays disabled until then) | Preconditions: TWO-PRODUCT CART; guest checkout completed up to 'Shipping Method' (Mrs. Ana Pérez, 123 Test Street, Miami, Florida, 33101, United States). Do not click 'Place order' | Test data: Pay by Check
  2. Click 'Continue' on 'Shipping Method'
    - expect: The 'Payment' step opens with nothing selected
    - expect: 'Place order' is disabled
  3. Select 'Pay by Check'
    - expect: 'Pay by Check' is selected
    - expect: 'Place order' is still disabled
  4. Check 'I agree to the terms of service and will adhere to them unconditionally.'
    - expect: The box is checked
    - expect: 'Place order' is enabled

#### 4.18. Accepting the terms without a payment option keeps Place order disabled

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC8.2 | Behavior: negative | Type: functional | Priority: medium | Severity: major | Automation: to-be-automated | Reason: the other half of the two required selections; no order is placed | Tags: validation, negative, terms, payment | Assumed: step 3 the box shows as checked | Preconditions: TWO-PRODUCT CART; guest checkout completed up to 'Shipping Method' (Mrs. Ana Pérez, 123 Test Street, Miami, Florida, 33101, United States) | Test data: no payment option
  2. Click 'Continue' on 'Shipping Method'
    - expect: The 'Payment' step opens
    - expect: 'Place order' is disabled
  3. Check 'I agree to the terms of service and will adhere to them unconditionally.'
    - expect: The box is checked
    - expect: No payment option is selected and 'Place order' is still disabled

#### 4.19. A guest completes the purchase and pays by check

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC9 | Behavior: positive | Type: smoke | Priority: high | Severity: critical | Automation: to-be-automated | Reason: critical end-to-end flow; desktop Chromium only because it creates a real unpaid order; never run in loops | Tags: smoke, payment, e2e | Assumed: steps 2-17 each page or control shows the entered state and the next step opens after each 'Continue'; step 19 the logo leads to BASE_URL/index.php | Preconditions: TWO-PRODUCT CART (CLEAN CART, then mug and cushion added, quantity 1 each, header 'Cart (2)'), guest; desktop Chromium | Test data: Mrs. Ana Pérez, qa.user+<unique>@example.com, 123 Test Street, Miami, Florida, 33101, United States, Pay by Check
  2. Open BASE_URL/index.php?controller=cart&action=show
    - expect: The mug and the cushion are listed
  3. Click 'Proceed to checkout'
    - expect: The checkout opens on 'Personal Information'
  4. Select Social title 'Mrs.'
    - expect: 'Mrs.' is selected
  5. Fill 'First name' with Ana
    - expect: The field shows Ana
  6. Fill 'Last name' with Pérez
    - expect: The field shows Pérez
  7. Fill 'Email' with qa.user+<unique>@example.com
    - expect: The field shows the typed address
  8. Check 'I agree to the terms and conditions and the privacy policy'
    - expect: The box is checked
  9. Click 'Continue' on 'Personal Information'
    - expect: 'Addresses' opens with First name and Last name prefilled
  10. Fill 'Address' with 123 Test Street
    - expect: The field shows 123 Test Street
  11. Fill 'City' with Miami
    - expect: The field shows Miami
  12. Select 'State' Florida
    - expect: Florida is selected; Country shows United States
  13. Fill 'Zip/Postal Code' with 33101
    - expect: The field shows 33101
  14. Click 'Continue' on 'Addresses'
    - expect: 'Shipping Method' opens with 'My carrier', 'Delivery next day!', $7.00
  15. Click 'Continue' on 'Shipping Method'
    - expect: 'Payment' opens; 'Total (tax incl.)' is $40.07
  16. Select 'Pay by Check'
    - expect: 'Pay by Check' is selected
  17. Check 'I agree to the terms of service and will adhere to them unconditionally.'
    - expect: The box is checked and 'Place order' is enabled
  18. Click 'Place order'
    - expect: The URL contains controller=order-confirmation
    - expect: 'Your order is confirmed' is shown
    - expect: Both products are listed: Mug The best is yet to come and Brown bear cushion
    - expect: 'Total (tax incl.)' is $40.07
    - expect: 'Payment method: Payments by check' is shown
    - expect: The header shows 'Cart (0)'
  19. Click the store logo
    - expect: The home page is shown (BASE_URL/index.php)

#### 4.20. Leaving the checkout through the logo keeps the cart

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC10.1 | Behavior: positive | Type: functional | Priority: medium | Severity: major | Automation: to-be-automated | Reason: protects the cart when the customer abandons checkout | Tags: navigation, cart | Assumed: step 2 the logo leads to the home page BASE_URL/index.php | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted and 'Addresses' open | Test data: mug and cushion
  2. Click the store logo in the checkout header
    - expect: The home page is shown
  3. Click the cart link 'Cart (2)' in the header
    - expect: The cart page shows 'Cart (2)' in the header
    - expect: Both products are still listed

#### 4.21. Edit on Personal Information reopens the step with the data filled in

**File:** `tests/ui/checkout.spec.ts`

**Steps:**
  1. CASE INFO | Feature: Checkout | AC: AC10.2 | Behavior: positive | Type: functional | Priority: medium | Severity: normal | Automation: to-be-automated | Reason: deterministic check of retained data | Tags: navigation, edit | Assumed: step 2 'data filled in' means Social title, First name, Last name and Email; the terms checkbox and Password are not checked (both were empty on reopening) | Preconditions: TWO-PRODUCT CART; guest checkout with Personal Information submitted (Mrs. Ana Pérez, qa.user+<unique>@example.com) and 'Addresses' open | Test data: Mrs., Ana, Pérez, the unique email used
  2. Click 'Edit' on the 'Personal Information' step header
    - expect: The 'Personal Information' step opens again
    - expect: 'Mrs.' is selected, First name is Ana, Last name is Pérez and Email is the address entered before
