# SCRUM-7 - As a customer, I want to buy products in the Test Store

- **URL:** https://test-lab-jc.atlassian.net/browse/SCRUM-7
- **Type / status:** Story / In Progress, priority Medium
- **Sprint:** SCRUM Sprint 0
- **Linked issues:** none
- **Read on:** 2026-12-30
- **Started from:** Slack `#qa-pipeline`

User story: as a store customer, I want to log in, browse and sort the catalog, add products to my cart and complete the
purchase with my shipping details, so that I receive my products and see a clear confirmation that the order was placed.
If any information is missing or incorrect, I want a message that tells me exactly what to fix.

## Credentials removed

When first read on 2026-12-30, AC2's fourth example row had a user name and a value that looked like a real password, in
plain text. They are not copied here: this repository is public. The user replaced the password in Jira the same day.
Jira's issue history may still show the old text. The registered account is `LOGIN_EMAIL` / `LOGIN_PASSWORD` in `.env`.

## Reference data

| Product | Price | Notes |
|---|---|---|
| Mug The best is yet to come | $11.90 | No options |
| Brown bear cushion | $18.90 | Default option "Color: White" |

Art category (7 products): Brown bear - Vector graphics $9.00; Hummingbird - Vector graphics $9.00; Mountain fox - Vector
graphics $9.00; The adventure begins Framed poster $29.00; The best is yet to come' Framed poster $29.00; Today is a good
day Framed poster $29.00; Pack Mug + Framed poster $35.00.

Customer: Mrs. Ana Pérez, 123 Test Street, Miami, Florida, 33101, United States. Guest email: unique per run,
`qa.user+<unique>@example.com`. Shipping: "My carrier", "Delivery next day!", $7.00. Florida tax: 6% of products + shipping.

## Acceptance criteria (numbered for traceability)

- **AC1** - Successful login (smoke) with `LOGIN_EMAIL` / `LOGIN_PASSWORD`: redirected to a store page (URL contains
  `/index.php`, no longer the login page); the header shows `LOGIN_DISPLAY_NAME` and "Sign out".
- **AC2** - Failed login (one test per row): the customer stays on the login page and sees the exact message.
  - AC2.1 `incorrectUser@test.com` + registered password: "Authentication failed." (server)
  - AC2.2 registered email + `incorrectPassword`: "Authentication failed." (server)
  - AC2.3 both fields empty: "Please fill out this field." (browser)
  - AC2.4 email without "@": "Please include an '@' in the email address. '<typed value>' is missing an '@'." (browser)
- **AC3** - Without a session, opening `/index.php?controller=my-account` redirects to the login page (URL contains
  `controller=authentication` and `back=my-account`) with the heading "Log in to your account". No error message is shown.
- **AC4** - Sort the Art category (one test per option of "Sort by:"); compare full names, cards cut long ones with "...".
  - AC4.1 Name, A to Z: first Brown bear - Vector graphics, last Today is a good day Framed poster
  - AC4.2 Name, Z to A: first Today is a good day Framed poster, last Brown bear - Vector graphics
  - AC4.3 Price, low to high: first a $9.00 product, last Pack Mug + Framed poster ($35.00)
  - AC4.4 Price, high to low: first Pack Mug + Framed poster ($35.00), last a $9.00 product
  - Products with the same price have no fixed order: at the $9.00 end only the price is checked.
- **AC5** - Add and remove products:
  - AC5.1 add the mug: modal "Product successfully added to your shopping cart", "There is 1 item in your cart.", "Cart (1)"
  - AC5.2 also add the cushion: "There are 2 items in your cart.", "Cart (2)"
  - AC5.3 delete one product: "Cart (1)"
  - AC5.4 delete the last one: "Cart (0)", "There are no more items in your cart", "Proceed to checkout" disabled
- **AC6** - Cart with the mug and the cushion: heading "Shopping Cart"; 2 lines, quantity 1 each, $11.90 and $18.90 with
  "Color: White"; "2 items", subtotal $30.80, shipping $7.00, "Total (tax incl.)" $37.80. "Continue shopping" leaves the
  cart and the header still shows "Cart (2)".
- **AC7** - Guest checkout, step "Addresses", valid data except one field (one test per row): the customer stays on the step
  and sees the exact message.
  - AC7.1 Zip/Postal Code `ABCDE`: `Invalid postcode - should look like "NNNNN"` (server)
  - AC7.2 First name `Ana1`: "Invalid name" (server)
  - AC7.3 Address empty: "Please fill out this field." (browser)
  - AC7.4 State not chosen: "Please select an item in the list." (browser)
  - AC7.5 Zip/Postal Code shorter than 5 characters: blocked by the browser ("Please lengthen this text...")
  - AC7.6 "Personal Information": First name, Last name, Email ("Please fill out this field.") and the terms and privacy
    checkbox ("Please check this box if you want to proceed.") are required
- **AC8** - Order summary at "Payment" with the reference data: "2 items", subtotal $30.80, shipping $7.00, "Total (tax excl.)"
  $37.80, "Taxes: $2.27", "Total (tax incl.)" $40.07.
  - AC8.1 payment options "Pay by bank wire" and "Pay by Check"
  - AC8.2 "Place order" stays disabled until a payment option and "I agree to the terms of service and will adhere to them
    unconditionally." are selected
- **AC9** - Complete purchase (smoke): "Pay by Check", accept the terms, "Place order": URL contains
  `controller=order-confirmation`; "Your order is confirmed"; both products; "Total (tax incl.)" $40.07; "Payment method:
  Payments by check"; header "Cart (0)"; the store logo returns to the home page.
- **AC10** - Leave and edit the checkout:
  - AC10.1 leave through the store logo and open the cart: "Cart (2)" and both products are still there
  - AC10.2 on "Addresses", press "edit" on "Personal Information": the step opens again with the data filled in
- **AC11** - Log out: "Sign out" in the header; the header shows "Sign in" again. On mobile the header has only a user icon.

## Definition of Done (from the story)

- All 11 scenarios automated and passing; one page object per screen; no locators inside the tests.
- Data in JSON validated by its schema; AC2, AC4 and AC7 are data-driven, one test per row.
- Login through a fixture where it is needed. Messages and amounts checked by exact text.
- AC1 and AC9 have the `@smoke` tag. Each test was seen failing at least once (change an expected value).

## Notes from the story

- Products are added from the product page; category pages only offer "Quick view". The checkout header has no cart link.
- Every completed purchase creates a real, unpaid order in the public store: do not run AC9 in loops.
- Possible defect: a new guest cart sometimes already contains products nobody added. Tests empty the cart first and
  record it in the report.
- AC1 and AC2 (except AC2.3) are the same tests as SCRUM-6: tag them, do not duplicate them.

## Story check

| # | AC | Finding | Suggestion | Answer |
|---|---|---|---|---|
| 1 | AC4 | Weak check: with only the first and last product compared, a wrong order in the middle passes | Compare the whole list: names in order, prices never going the wrong way | User, 2026-12-30: check the whole list |
| 2 | AC9 | Real orders: 5 browser projects create at least 5 orders per CI run, every weekday | Run the completed purchase on desktop Chromium only; AC8 runs everywhere | User, 2026-12-30: completed purchase on desktop Chromium only |
| 3 | User story, AC7-AC9 | The user story says "log in ... and complete the purchase", but the checkout criteria only describe a guest | Keep guest as written; report the purchase as a logged-in customer as not covered | User, 2026-12-30: guest only; list the logged-in purchase as not covered |
| 4 | AC2 | A value that looks like a real password is in the Jira text | Replace it in Jira with a neutral example | User, 2026-12-30: yes, replace the user name and the password in Jira with neutral examples |
| 5 | AC1, AC2 | Already proven by SCRUM-6, except both fields empty | Add this story's tags to those tests | Rule in CLAUDE.md |
| 6 | AC2, AC7 | Browser messages are Chromium's; Firefox and WebKit use other words. The AC7.5 text is cut ("...") | Per-browser texts as in SCRUM-1; the planner records the full text | No answer needed |
| 7 | AC6, AC8 | "Total (tax incl.)" is $37.80 in the cart and $40.07 at payment: not a contradiction, tax appears once the address is known | Check AC6 as a guest with no address | No answer needed |
| 8 | AC1, AC11 | Name and "Sign out" are not in the mobile header | Skip on mobile with a reason, as in SCRUM-6 | No answer needed |
| 9 | AC5-AC9 | Emptying the cart first can hide the "products nobody added" defect | Record each occurrence; treat it as a possible defect | No answer needed |
