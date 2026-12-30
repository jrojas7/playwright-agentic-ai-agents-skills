import { expect, type Locator, type Page } from '@playwright/test';
import type { Credentials } from '../types/credentials';
import { RegistrationPage } from './registration.page';

export type LoginField = 'email' | 'password';

export class LoginPage {
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;
  readonly errors: Locator;
  readonly createAccountLink: Locator;

  constructor(private readonly page: Page) {
    // CSS: the form has no accessible name; the footer newsletter form is a sibling.
    const form = page.locator('#login-form');
    this.heading = page.getByRole('heading', { name: 'Log in to your account' });
    this.email = form.getByRole('textbox', { name: 'Email' });
    this.password = form.getByRole('textbox', { name: 'Password' });
    this.signInButton = form.getByRole('button', { name: 'Sign in' });
    // CSS: the store's "Authentication failed." alert is an <li class="alert alert-danger"> with no role.
    this.errors = page.locator('.alert-danger');
    this.createAccountLink = page.getByRole('link', { name: 'No account? Create one here' });
  }

  async goto() {
    await this.page.goto('/index.php?controller=authentication');
  }

  /** Fills the form and presses "Sign in"; null values are left empty. */
  async login({ email, password }: Credentials) {
    if (email !== null) await this.email.fill(email);
    if (password !== null) await this.password.fill(password);
    await this.signInButton.click();
  }

  async openRegistration(): Promise<RegistrationPage> {
    await this.createAccountLink.click();
    return new RegistrationPage(this.page);
  }

  field(name: LoginField): Locator {
    return this[name];
  }

  /** The login form is shown (the user stayed on the login page). */
  async expectOpened() {
    await expect(this.page).toHaveURL(/controller=authentication/);
    await expect(this.heading).toBeVisible();
  }

  /** The visitor was sent here from a page that needs a session. */
  async expectRedirectedFrom(controller: string) {
    await this.expectOpened();
    await expect(this.page).toHaveURL(new RegExp(`[?&]back=${controller}`));
  }

  /** The login page was left: the URL is the store's and no longer the login page's. */
  async expectLeft() {
    await expect(this.page).toHaveURL(/\/index\.php/);
    await expect(this.page).not.toHaveURL(/controller=authentication/);
  }

  async expectPasswordMasked() {
    await expect(this.password).toHaveAttribute('type', 'password');
  }

  /** The store rejected the login and shows this error. */
  async expectError(message: string) {
    await expect(this.errors.filter({ hasText: message })).toHaveText(message);
  }

  async expectNoError() {
    await expect(this.errors).toHaveCount(0);
  }

  /** The browser blocked the submit and shows its own message on the field. */
  async expectNativeMessage(field: LoginField, message: string) {
    await expect(this.field(field)).toHaveJSProperty('validationMessage', message);
  }
}
