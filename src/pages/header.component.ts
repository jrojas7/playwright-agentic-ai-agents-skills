import { expect, type Locator, type Page } from '@playwright/test';
import { CartPage } from './cart.page';
import { LoginPage } from './login.page';

export class HeaderComponent {
  readonly signInLink: Locator;
  readonly accountLink: Locator;
  readonly signOutLink: Locator;
  readonly cart: Locator;
  readonly logo: Locator;

  constructor(private readonly page: Page) {
    // CSS: the theme nests <header> in <main>, so it has no "banner" role; the footer repeats these links.
    const root = page.locator('#header');
    this.signInLink = root.getByTitle('Log in to your customer account');
    // The account link shows the customer's name; unlike "Sign out" it stays visible on mobile layouts.
    this.accountLink = root.getByTitle('View my customer account');
    this.signOutLink = root.getByRole('link', { name: 'Sign out' });
    // CSS: the cart has no role while it is empty (it is a link only when it has products).
    this.cart = root.locator('.blockcart');
    this.logo = root.getByRole('link', { name: 'Test Store' });
  }

  async signIn(): Promise<LoginPage> {
    await this.signInLink.click();
    return new LoginPage(this.page);
  }

  async signOut() {
    await this.signOutLink.click();
  }

  async openCart(): Promise<CartPage> {
    await this.cart.getByRole('link').click();
    return new CartPage(this.page);
  }

  /** The logo leads to the home page. */
  async openHome() {
    await this.logo.click();
  }

  async expectHomeOpened() {
    await expect(this.page).toHaveURL(/\/index\.php$/);
  }

  async expectCartCount(count: number) {
    await expect(this.cart).toContainText(`Cart (${count})`);
  }

  async expectLoggedIn(fullName: string) {
    await expect(this.accountLink).toContainText(fullName);
  }

  async expectLoggedOut() {
    await expect(this.signInLink).toBeVisible();
    await expect(this.accountLink).toBeHidden();
  }
}
