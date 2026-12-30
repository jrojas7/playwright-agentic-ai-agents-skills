import { cartData } from '../../src/data/cart.data';
import { addressWith, checkoutData } from '../../src/data/checkout.data';
import { nativeMessage } from '../../src/data/native-messages.data';
import { buildGuest } from '../../src/factories/user.factory';
import { expect, test } from '../../src/fixtures/test-fixtures';
import { qaseCase } from '../../src/helpers/qase';

const { mug, cushion } = cartData;
const { cases, personalInformationBlocked, addressBlocked, addressRejected } = checkoutData;

test.describe('Checkout as a guest', { tag: '@scrum-7' }, () => {
  test.describe('Personal Information validation', () => {
    for (const row of personalInformationBlocked) {
      test(`blocks the step when ${row.name}`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        guestCheckout,
        browserName,
      }) => {
        await guestCheckout.submitPersonalInformation(buildGuest(row.overrides));

        await guestCheckout.guestForm.expectNativeMessage(row.invalidField, nativeMessage(row, browserName));
        await guestCheckout.expectPersonalInformationOpened();
      });
    }
  });

  test.describe('Address validation', () => {
    test(
      'accepts a valid address with a 5-digit zip code and opens Shipping Method',
      { tag: [...cases.validAddress.tags], annotation: qaseCase(cases.validAddress.qaseId) },
      async ({ guestAtAddresses }) => {
        await expect(guestAtAddresses.selectedCountry).toHaveText(checkoutData.country);

        await guestAtAddresses.submitAddress(checkoutData.address);

        await guestAtAddresses.expectShippingOpened();
        await guestAtAddresses.expectShippingOption(checkoutData.shippingOption);
        await guestAtAddresses.expectNoErrorShown();
      },
    );

    for (const row of addressBlocked) {
      test(`blocks the step when ${row.name}`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        guestAtAddresses,
        browserName,
      }) => {
        await guestAtAddresses.submitAddress(addressWith(row.overrides));

        await guestAtAddresses.expectAddressNativeMessage(row.invalidField, nativeMessage(row, browserName));
        await guestAtAddresses.expectAddressesOpened();
      });
    }

    for (const row of addressRejected) {
      test(`rejects ${row.name}`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        guestAtAddresses,
      }) => {
        await guestAtAddresses.submitAddress(addressWith(row.overrides));

        await guestAtAddresses.expectAddressError(row.message);
        await guestAtAddresses.expectAddressesOpened();
      });
    }
  });

  test.describe('Payment', () => {
    test(
      'shows the order summary with tax and both payment options',
      { tag: [...cases.paymentSummary.tags], annotation: qaseCase(cases.paymentSummary.qaseId) },
      async ({ guestAtShipping }) => {
        await guestAtShipping.submitShippingMethod();

        for (const option of checkoutData.paymentOptions) {
          await expect(guestAtShipping.paymentOption(option)).toBeVisible();
        }
        await guestAtShipping.expectSummary(checkoutData.orderSummary);
      },
    );

    test(
      'enables "Place order" only after a payment option and the terms are selected',
      { tag: [...cases.placeOrderEnabled.tags], annotation: qaseCase(cases.placeOrderEnabled.qaseId) },
      async ({ guestAtShipping }) => {
        const payment = guestAtShipping.paymentOption(checkoutData.payment);
        await guestAtShipping.submitShippingMethod();
        for (const option of checkoutData.paymentOptions) {
          await expect(guestAtShipping.paymentOption(option)).not.toBeChecked();
        }
        await expect(guestAtShipping.termsOfService).not.toBeChecked();
        await expect(guestAtShipping.placeOrderButton).toBeDisabled();

        await payment.check();
        await expect(payment).toBeChecked();
        await expect(guestAtShipping.placeOrderButton).toBeDisabled();

        await guestAtShipping.termsOfService.check();
        await expect(guestAtShipping.termsOfService).toBeChecked();
        await expect(guestAtShipping.placeOrderButton).toBeEnabled();
      },
    );

    test(
      'keeps "Place order" disabled when only the terms are accepted',
      { tag: [...cases.termsOnly.tags], annotation: qaseCase(cases.termsOnly.qaseId) },
      async ({ guestAtShipping }) => {
        await guestAtShipping.submitShippingMethod();

        await guestAtShipping.termsOfService.check();

        await expect(guestAtShipping.termsOfService).toBeChecked();
        for (const option of checkoutData.paymentOptions) {
          await expect(guestAtShipping.paymentOption(option)).not.toBeChecked();
        }
        await expect(guestAtShipping.placeOrderButton).toBeDisabled();
      },
    );
  });

  test.describe('Purchase', () => {
    test.skip(
      ({ browserName, isMobile }) => browserName !== 'chromium' || isMobile,
      'Each purchase creates a real unpaid order in the public store, so it runs on desktop Chromium only',
    );

    test(
      'a guest buys two products and pays by check',
      { tag: [...cases.purchase.tags], annotation: qaseCase(cases.purchase.qaseId) },
      async ({ guestAtShipping, orderConfirmationPage, header }) => {
        await guestAtShipping.submitShippingMethod();
        await guestAtShipping.expectSummary(checkoutData.orderSummary);
        await guestAtShipping.paymentOption(checkoutData.payment).check();
        await guestAtShipping.termsOfService.check();
        await guestAtShipping.placeOrder();

        await orderConfirmationPage.expectOpened();
        await orderConfirmationPage.expectOrder([mug, cushion], checkoutData.confirmation);
        await header.expectCartCount(0);

        await header.openHome();
        await header.expectHomeOpened();
      },
    );
  });

  test.describe('Leaving and editing', () => {
    test(
      'leaving through the logo keeps the cart',
      { tag: [...cases.leaveCheckout.tags], annotation: qaseCase(cases.leaveCheckout.qaseId) },
      async ({ guestAtAddresses, header }) => {
        await guestAtAddresses.expectAddressesOpened();

        await header.openHome();
        await header.expectHomeOpened();
        const cartPage = await header.openCart();

        await header.expectCartCount(2);
        await cartPage.expectProducts([mug, cushion]);
      },
    );

    test(
      '"Edit" reopens Personal Information with the data filled in',
      { tag: [...cases.editPersonalInformation.tags], annotation: qaseCase(cases.editPersonalInformation.qaseId) },
      async ({ guestCheckout }) => {
        const guest = buildGuest();
        await guestCheckout.submitPersonalInformation(guest);
        await guestCheckout.expectAddressesOpened();

        await guestCheckout.editPersonalInformation();

        await guestCheckout.expectPersonalInformationOpened();
        await guestCheckout.guestForm.expectFilled(guest);
      },
    );
  });
});
