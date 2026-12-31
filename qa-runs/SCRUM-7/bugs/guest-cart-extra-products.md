# Bug draft: A new guest cart contains products the customer did not add

Status: CREATED as [SCRUM-11](https://test-lab-jc.atlassian.net/browse/SCRUM-11) on 2026-12-30.

## Jira fields

| Field | Value |
|---|---|
| Project | SCRUM |
| Issue type | Bug |
| Summary | Cart: a new guest's first "Add to cart" also adds products the customer did not choose |
| Priority | High (every new guest session checked was affected, and it changes the amount to pay) |
| Labels | `qa-pipeline`, `cart`, `scrum-7-ac5` |
| Link | relates to SCRUM-7 |
| Environment | https://teststore.automationtesting.co.uk (PrestaShop demo store); desktop Chromium and Firefox |
| Attachments | `step-2.png` (modal), `step-3.png` (cart page). No personal data in them |

## Description

### Expected (SCRUM-7, AC5)
After a new guest adds one mug, the modal says "There is 1 item in your cart." and the header shows "Cart (1)".
The cart page lists only the mug: quantity 1, subtotal $11.90 (the cart page part is not written in the story).

### Actual
Before the click the header shows "Cart (0)". After one click on "Add to cart", with quantity 1:
- The modal says "There are 3 items in your cart." and the header shows "Cart (3)".
- The cart page also lists "Hummingbird printed t-shirt" (Size: M, Color: White), quantity 2, $38.24, which the
  customer did not add.
- The subtotal is $50.14 instead of $11.90. With shipping, the total is $57.14.

The extra product and its quantity change between sessions. Also seen on the same day: the same t-shirt with quantity 1,
the t-shirt in Size S / Black, and "Pack Mug + Framed poster" ($35.00).

### Steps to reproduce (Qase case TSTORE-52)
1. In a new browser session (no cookies), not logged in, open
   `/index.php?id_product=6&rewrite=mug-the-best-is-yet-to-come&controller=product`.
2. Click **Add to cart** once, with quantity 1.
3. Open `/index.php?controller=cart&action=show`.

### Impact
The cart holds products the customer did not choose, and the amount is higher. A customer who does not notice could order
them. Each line has a delete icon. After emptying the cart, adding the mug again gave only the mug (seen once).

### Frequency
13 of 13 new guest sessions on 2026-12-30: 3 in the manual run, 6 while planning (in one, the extra product was not
identified) and 4 with a separate script (2 Chromium, 2 Firefox).

### Not checked
WebKit, mobile layouts, logged-in customers, other products as the first one added, and whether the extra products reach
a completed order.

### Evidence
- Qase run "Manual SCRUM-7 2026-12-30" (project TSTORE, run 24), case TSTORE-52: a screenshot of each step and a video.

### Traceability
- Story: SCRUM-7, acceptance criterion AC5 (first product added). The story's notes already name it as a possible defect.
- Qase case: TSTORE-52 (linked to SCRUM-11).
