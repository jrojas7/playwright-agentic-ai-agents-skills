import { expect, type APIRequestContext } from '@playwright/test';
import { z } from 'zod';
import type { Product } from '../types/product';
import { parseData } from './parse-data';

const CART_URL = '/index.php?controller=cart';
const MAX_ATTEMPTS = 5;

const cartLineSchema = z.object({ name: z.string(), remove_from_cart_url: z.string() });
const cartPageSchema = z.object({ cart: z.object({ products: z.array(cartLineSchema) }) });
type CartLine = z.infer<typeof cartLineSchema>;

/** The names in the cart, for an error message. */
function lineNames(lines: CartLine[]): string {
  return lines.length > 0 ? lines.map((line) => line.name).join(', ') : 'empty cart';
}

/**
 * Prepares a guest cart through the store's own cart requests, which is much faster than page by page. It shares
 * its cookies with the page of the same test. Use it for preconditions only: tests of the cart itself use the UI.
 */
export class CartApi {
  constructor(private readonly request: APIRequestContext) {}

  async add(product: Product) {
    const productPage = await this.request.get(product.path);
    const token = (await productPage.text()).match(/"static_token":"(\w+)"/)?.[1];
    if (!token) throw new Error(`No cart token on the page of "${product.name}" (HTTP ${productPage.status()})`);
    const response = await this.request.post(CART_URL, {
      headers: { Accept: 'application/json' },
      form: {
        token,
        id_product: product.id,
        id_product_attribute: product.variantId,
        id_customization: 0,
        qty: 1,
        add: 1,
        action: 'update',
        ajax: 1,
      },
    });
    await expect(response, `"${product.name}" is added to the cart`).toBeOK();
  }

  /**
   * Leaves the guest with an empty cart that stays clean. The store fills a new guest's cart with products nobody
   * chose, or loses it after the first add (SCRUM-11), so a cart counts as clean only after its lines were listed
   * and deleted. Returns the names of the products nobody added. When it gives up, the error says what each attempt saw.
   */
  async clean(product: Product): Promise<string[]> {
    const seen: string[] = [];
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      await this.add(product);
      const lines = await this.lines();
      for (const line of lines) await this.request.get(line.remove_from_cart_url);
      const left = await this.lines();
      if (lines.length > 0 && left.length === 0) {
        return lines.map((line) => line.name).filter((name) => name !== product.name);
      }
      seen.push(`${attempt}. after adding "${product.name}": ${lineNames(lines)}; after deleting: ${lineNames(left)}`);
    }
    throw new Error(`The guest cart could not be emptied after ${MAX_ATTEMPTS} attempts:\n${seen.join('\n')}`);
  }

  async expectEmpty() {
    expect(await this.lines(), 'lines in the cart').toEqual([]);
  }

  /** The lines of the cart, from the data the cart page carries for its own scripts. */
  private async lines(): Promise<CartLine[]> {
    const html = await (await this.request.get(`${CART_URL}&action=show`)).text();
    const data = html.match(/var prestashop = (\{.*\});/)?.[1];
    if (!data) throw new Error('The cart page has no cart data');
    return parseData(cartPageSchema, JSON.parse(data), 'the cart page').cart.products;
  }
}
