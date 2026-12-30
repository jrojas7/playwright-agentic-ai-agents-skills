import { expect, type Locator, type Page } from '@playwright/test';
import type { Product } from '../types/product';

export class ProductPage {
  readonly name: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly addedDialog: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByRole('heading', { level: 1 });
    // CSS: the price has no role or label.
    this.price = page.locator('.current-price-value');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.addedDialog = page.getByRole('dialog');
  }

  async goto(product: Product) {
    await this.page.goto(product.path);
  }

  color(name: string): Locator {
    return this.page.getByRole('radio', { name });
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  async expectOpened(product: Product) {
    await expect(this.name).toHaveText(product.name, { ignoreCase: true });
    await expect(this.price).toHaveText(product.price);
    await expect(this.addToCartButton).toBeEnabled();
  }

  async expectAdded(title: string, itemCount: string) {
    await expect(this.addedDialog).toContainText(title);
    await expect(this.addedDialog).toContainText(itemCount);
  }
}
