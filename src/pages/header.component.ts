import { expect, type Locator, type Page } from '@playwright/test';

export class HeaderComponent {
  readonly signInLink: Locator;
  readonly accountLink: Locator;

  constructor(page: Page) {
    // CSS: the theme nests <header> in <main>, so it has no "banner" role; the footer repeats these links.
    const root = page.locator('#header');
    this.signInLink = root.getByTitle('Log in to your customer account');
    // The account link shows the customer's name; unlike "Sign out" it stays visible on mobile layouts.
    this.accountLink = root.getByTitle('View my customer account');
  }

  async signIn() {
    await this.signInLink.click();
  }

  async expectLoggedIn(fullName: string) {
    await expect(this.accountLink).toContainText(fullName);
  }

  async expectLoggedOut() {
    await expect(this.signInLink).toBeVisible();
    await expect(this.accountLink).toBeHidden();
  }
}
