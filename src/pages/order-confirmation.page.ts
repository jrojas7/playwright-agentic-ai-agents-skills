import { expect, type Locator, type Page } from '@playwright/test';
import type { Product } from '../types/product';

export class OrderConfirmationPage {
  readonly heading: Locator;
  readonly content: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Your order is confirmed' });
    // CSS: the order details have no role or accessible name.
    this.content = page.locator('#main');
  }

  async expectOpened() {
    await expect(this.page).toHaveURL(/controller=order-confirmation/);
    await expect(this.heading).toBeVisible();
  }

  async expectOrder(products: Product[], texts: string[]) {
    for (const product of products) await expect(this.content).toContainText(product.name);
    for (const text of texts) await expect(this.content).toContainText(text);
  }
}
