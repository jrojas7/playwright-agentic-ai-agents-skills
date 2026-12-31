import { catalogData } from '../../src/data/catalog.data';
import { expect, test } from '../../src/fixtures/test-fixtures';
import { qaseCase } from '../../src/helpers/qase';

const { art, sortedByName, sortedByPrice } = catalogData;

test.describe('Catalog', { tag: '@scrum-7' }, () => {
  test.describe('Sorting the Art category', () => {
    test.beforeEach(async ({ categoryPage, isMobile }) => {
      await categoryPage.goto(art.path);
      await categoryPage.expectProductCount(isMobile ? art.productCount.mobile : art.productCount.desktop);
      await expect(categoryPage.sortButton).toContainText(art.defaultSort);
    });

    for (const row of sortedByName) {
      test(`lists every product by "${row.option}"`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        categoryPage,
      }) => {
        await categoryPage.sortBy(row.option);

        await expect(categoryPage.sortButton).toContainText(row.option);
        await categoryPage.expectNames(row.names);
      });
    }

    for (const row of sortedByPrice) {
      test(`lists every price by "${row.option}"`, { tag: [...row.tags], annotation: qaseCase(row.qaseId) }, async ({
        categoryPage,
      }) => {
        await categoryPage.sortBy(row.option);

        await expect(categoryPage.sortButton).toContainText(row.option);
        await expect(categoryPage.prices).toHaveText(row.prices);
        await categoryPage.expectNameAt(row.fixedPosition.index, row.fixedPosition.name);
      });
    }
  });
});
