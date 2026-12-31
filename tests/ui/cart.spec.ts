import { cartData } from '../../src/data/cart.data';
import { expect, test } from '../../src/fixtures/test-fixtures';
import { qaseCase } from '../../src/helpers/qase';

const { mug, cushion, cushionColor, addedTitle, oneItem, twoItems, totals, cases } = cartData;

test.describe('Cart', { tag: '@scrum-7' }, () => {
  test(
    'adding a product to an empty cart confirms one item',
    { tag: [...cases.addFirst.tags], annotation: qaseCase(cases.addFirst.qaseId) },
    async ({ cleanCart, productPage, header }) => {
      await cleanCart.expectEmpty();
      await productPage.goto(mug);
      await productPage.expectOpened(mug);
      await header.expectCartCount(0);

      await productPage.addToCart();

      await productPage.expectAdded(addedTitle, oneItem);
      await header.expectCartCount(1);
    },
  );

  test(
    'adding a second product shows two items',
    { tag: [...cases.addSecond.tags], annotation: qaseCase(cases.addSecond.qaseId) },
    async ({ cartWithMug, productPage, header }) => {
      await cartWithMug.expectProducts([mug]);
      await productPage.goto(cushion);
      await productPage.expectOpened(cushion);
      await expect(productPage.color(cushionColor)).toBeChecked();
      await header.expectCartCount(1);

      await productPage.addToCart();

      await productPage.expectAdded(addedTitle, twoItems);
      await header.expectCartCount(2);
    },
  );

  test(
    'deleting one of two products leaves the other one',
    { tag: [...cases.deleteOne.tags], annotation: qaseCase(cases.deleteOne.qaseId) },
    async ({ cartWithProducts, header }) => {
      await cartWithProducts.delete(mug);

      await header.expectCartCount(1);
      await cartWithProducts.expectProducts([cushion]);
    },
  );

  test(
    'deleting the last product empties the cart and disables the checkout',
    { tag: [...cases.deleteLast.tags], annotation: qaseCase(cases.deleteLast.qaseId) },
    async ({ cartWithMug, header }) => {
      await cartWithMug.delete(mug);

      await header.expectCartCount(0);
      await expect(cartWithMug.emptyMessage).toBeVisible();
      await expect(cartWithMug.checkoutButton).toBeDisabled();
    },
  );

  test(
    'shows both products, their prices and the totals',
    { tag: [...cases.contents.tags], annotation: qaseCase(cases.contents.qaseId) },
    async ({ cartWithProducts }) => {
      await expect(cartWithProducts.heading).toBeVisible();
      await expect(cartWithProducts.line(mug)).toContainText(mug.price);
      await expect(cartWithProducts.quantity(mug)).toHaveValue('1');
      await expect(cartWithProducts.line(cushion)).toContainText(cushion.price);
      await expect(cartWithProducts.line(cushion)).toContainText(`Color: ${cushionColor}`);
      await expect(cartWithProducts.quantity(cushion)).toHaveValue('1');
      await expect(cartWithProducts.itemsSubtotal).toContainText(totals.items);
      await expect(cartWithProducts.shipping).toContainText(totals.shipping);
      await expect(cartWithProducts.totalTaxIncluded).toContainText(totals.taxIncluded);
    },
  );

  test(
    '"Continue shopping" leaves the cart and keeps its products',
    { tag: [...cases.continueShopping.tags], annotation: qaseCase(cases.continueShopping.qaseId) },
    async ({ cartWithProducts, header }) => {
      await cartWithProducts.continueShoppingLink.click();

      await header.expectHomeOpened();
      await header.expectCartCount(2);
    },
  );
});
