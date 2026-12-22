import { test as base, expect } from '@playwright/test';
import { buildUser, displayName } from '../factories/user.factory';
import { HeaderComponent } from '../pages/header.component';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { RegistrationPage } from '../pages/registration.page';
import type { UserData } from '../types/user-data';

interface Fixtures {
  header: HeaderComponent;
  /** Store home page, already opened. */
  homePage: HomePage;
  /** Login page, already opened. */
  loginPage: LoginPage;
  /** Registration page, already opened. */
  registrationPage: RegistrationPage;
  /** A customer created through the registration form, then signed out; the registration page is open again. */
  existingCustomer: UserData;
}

export const test = base.extend<Fixtures>({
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
});

export { expect };
