import { test as base } from '@playwright/test';
import { cartData } from '../data/cart.data';
import { CartApi } from '../helpers/cart-api';

interface CartApiFixtures {
  /** A guest whose cart is empty and stays clean; add products to it through the returned API. */
  cleanCart: CartApi;
}

export const cartApiTest = base.extend<CartApiFixtures>({
  cleanCart: async ({ page }, use, testInfo) => {
    // page.request shares its cookies with the page, so both see the same cart.
    const cartApi = new CartApi(page.request);
    const extraProducts = await cartApi.clean(cartData.mug);
    if (extraProducts.length > 0) {
      testInfo.annotations.push({ type: 'SCRUM-11', description: `Not added by the test: ${extraProducts.join(', ')}` });
    }
    await use(cartApi);
  },
});
