import { expect, type Locator, type Page } from '@playwright/test';
import type { Product } from '../types/product';

export class CartPage {
  readonly heading: Locator;
  readonly lines: Locator;
  readonly emptyMessage: Locator;
  readonly itemsSubtotal: Locator;
  readonly shipping: Locator;
  readonly totalTaxIncluded: Locator;
  readonly continueShoppingLink: Locator;
  readonly checkoutLink: Locator;
  /** Shown instead of the link when the cart is empty. */
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Shopping Cart' });
    this.lines = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'delete' }) });
    this.emptyMessage = page.getByText('There are no more items in your cart');
    // CSS: the rows of the summary have no role or accessible name.
    this.itemsSubtotal = page.locator('#cart-subtotal-products');
    this.shipping = page.locator('#cart-subtotal-shipping');
    this.totalTaxIncluded = page.locator('.cart-total');
    this.continueShoppingLink = page.getByRole('link', { name: 'Continue shopping' });
    this.checkoutLink = page.getByRole('link', { name: 'Proceed to checkout' });
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async goto() {
    await this.page.goto('/index.php?controller=cart&action=show');
  }

  line(product: Product): Locator {
    return this.lines.filter({ hasText: product.name });
  }

  quantity(product: Product): Locator {
    return this.line(product).getByRole('spinbutton');
  }

  async delete(product: Product) {
    await this.line(product).getByRole('link', { name: 'delete' }).click();
  }

  /** The cart lists exactly these products. */
  async expectProducts(products: Product[]) {
    await expect(this.lines).toHaveCount(products.length);
    for (const product of products) await expect(this.line(product)).toBeVisible();
  }
}
