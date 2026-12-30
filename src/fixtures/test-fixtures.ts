import { test as base, expect, mergeTests } from '@playwright/test';
import { cartData } from '../data/cart.data';
import { checkoutData } from '../data/checkout.data';
import { buildGuest, buildUser, displayName } from '../factories/user.factory';
import { CartPage } from '../pages/cart.page';
import { CategoryPage } from '../pages/category.page';
import { CheckoutPage } from '../pages/checkout.page';
import { HeaderComponent } from '../pages/header.component';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { MyAccountPage } from '../pages/my-account.page';
import { OrderConfirmationPage } from '../pages/order-confirmation.page';
import { ProductPage } from '../pages/product.page';
import { RegistrationPage } from '../pages/registration.page';
import type { UserData } from '../types/user-data';
import { cartApiTest } from './cart-api-fixtures';

interface PageFixtures {
  header: HeaderComponent;
  /** Store home page, already opened. */
  homePage: HomePage;
  /** Login page, already opened. */
  loginPage: LoginPage;
  /** Registration page, already opened. */
  registrationPage: RegistrationPage;
  /** A customer created through the registration form, then signed out; the registration page is open again. */
  existingCustomer: UserData;
  /** Not opened: opening it is the action under test. */
  myAccountPage: MyAccountPage;
  categoryPage: CategoryPage;
  productPage: ProductPage;
  orderConfirmationPage: OrderConfirmationPage;
}

/** Each one builds on the one before; all of them are for a guest. */
interface PurchaseFixtures {
  /** Cart page, already opened, with one mug in the cart. */
  cartWithMug: CartPage;
  /** Cart page, already opened, with one mug and one cushion in the cart. */
  cartWithProducts: CartPage;
  /** Checkout with the two products, open on Personal Information. */
  guestCheckout: CheckoutPage;
  /** Checkout with Personal Information submitted, open on Addresses. */
  guestAtAddresses: CheckoutPage;
  /** Checkout with a valid address submitted, open on Shipping Method. */
  guestAtShipping: CheckoutPage;
}

const pageTest = base.extend<PageFixtures>({
  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await use(homePage);
  },
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },
  registrationPage: async ({ page }, use) => {
    const registrationPage = new RegistrationPage(page);
    await registrationPage.goto();
    await use(registrationPage);
  },
  existingCustomer: async ({ context, registrationPage, header }, use) => {
    const customer = buildUser();
    await registrationPage.register(customer);
    await header.expectLoggedIn(displayName(customer));
    // A fresh visitor instead of "Sign out": the header's Sign out link is hidden on mobile layouts.
    await context.clearCookies();
    await registrationPage.goto();
    await header.expectLoggedOut();
    await use(customer);
  },
  myAccountPage: async ({ page }, use) => {
    await use(new MyAccountPage(page));
  },
  categoryPage: async ({ page }, use) => {
    await use(new CategoryPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  orderConfirmationPage: async ({ page }, use) => {
    await use(new OrderConfirmationPage(page));
  },
});

export const test = mergeTests(pageTest, cartApiTest).extend<PurchaseFixtures>({
  cartWithMug: async ({ page, cleanCart }, use) => {
    await cleanCart.add(cartData.mug);
    const cartPage = new CartPage(page);
    await cartPage.goto();
    await cartPage.expectProducts([cartData.mug]);
    await use(cartPage);
  },
  cartWithProducts: async ({ page, cleanCart }, use) => {
    await cleanCart.add(cartData.mug);
    await cleanCart.add(cartData.cushion);
    const cartPage = new CartPage(page);
    await cartPage.goto();
    await cartPage.expectProducts([cartData.mug, cartData.cushion]);
    await use(cartPage);
  },
  guestCheckout: async ({ page, cartWithProducts }, use) => {
    await cartWithProducts.checkoutLink.click();
    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.expectPersonalInformationOpened();
    await use(checkoutPage);
  },
  guestAtAddresses: async ({ guestCheckout }, use) => {
    await guestCheckout.submitPersonalInformation(buildGuest());
    await guestCheckout.expectAddressesOpened();
    await use(guestCheckout);
  },
  guestAtShipping: async ({ guestAtAddresses }, use) => {
    await guestAtAddresses.submitAddress(checkoutData.address);
    await guestAtAddresses.expectShippingOpened();
    await use(guestAtAddresses);
  },
});

export { expect };
