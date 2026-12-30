import { expect, type Locator, type Page } from '@playwright/test';

export class CategoryPage {
  readonly sortButton: Locator;
  readonly prices: Locator;
  private readonly images: Locator;

  constructor(private readonly page: Page) {
    this.sortButton = page.getByRole('button', { name: 'Sort by selection' });
    const cards = page.getByRole('article');
    // The visible names are cut with "..."; the image's alt text has the full name.
    this.images = cards.getByRole('img');
    // CSS: the price has no role of its own.
    this.prices = cards.locator('.price');
  }

  async goto(path: string) {
    await this.page.goto(path);
  }

  async sortBy(option: string) {
    await this.sortButton.click();
    await this.page.getByRole('link', { name: option }).click();
  }

  async expectProductCount(text: string) {
    // The page can hold the text twice (above and below the list).
    await expect(this.page.getByText(text).filter({ visible: true }).first()).toBeVisible();
  }

  /** The full product names, in the order shown. */
  async expectNames(names: string[]) {
    await expect.poll(() => this.names()).toEqual(names);
  }

  async expectNameAt(index: number, name: string) {
    await expect(this.images.nth(index)).toHaveAttribute('alt', name);
  }

  private names(): Promise<(string | null)[]> {
    return this.images.evaluateAll((images) => images.map((image) => image.getAttribute('alt')));
  }
}
