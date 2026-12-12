import { test, expect } from '../fixtures/test';
import type { SortOption } from '../pages/InventoryPage';
import { CATALOG_SIZE, PRODUCTS } from '../data/products';

test.describe('Product catalog', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('lists every product with a name and a valid price', { tag: '@smoke' }, async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(CATALOG_SIZE);

    const names = await inventoryPage.names();
    const prices = await inventoryPage.prices();
    expect(names.every((n) => n.trim().length > 0)).toBe(true);
    expect(prices.every((p) => p > 0)).toBe(true);
  });

  const sortCases: { option: SortOption; label: string; by: 'name' | 'price'; dir: 1 | -1 }[] = [
    { option: 'az', label: 'Name (A to Z)', by: 'name', dir: 1 },
    { option: 'za', label: 'Name (Z to A)', by: 'name', dir: -1 },
    { option: 'lohi', label: 'Price (low to high)', by: 'price', dir: 1 },
    { option: 'hilo', label: 'Price (high to low)', by: 'price', dir: -1 },
  ];

  for (const { option, label, by, dir } of sortCases) {
    test(`sorts by ${label}`, { tag: '@regression' }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      if (by === 'name') {
        const names = await inventoryPage.names();
        const expected = [...names].sort((a, b) => dir * a.localeCompare(b));
        expect(names).toEqual(expected);
      } else {
        const prices = await inventoryPage.prices();
        const expected = [...prices].sort((a, b) => dir * (a - b));
        expect(prices).toEqual(expected);
      }
    });
  }

  test('adding and removing products updates the cart badge', { tag: '@smoke' }, async ({ inventoryPage }) => {
    await inventoryPage.expectCartCount(0);

    await inventoryPage.addToCart(PRODUCTS.backpack.name, PRODUCTS.onesie.name);
    await inventoryPage.expectCartCount(2);

    await inventoryPage.removeFromCart(PRODUCTS.backpack.name);
    await inventoryPage.expectCartCount(1);
  });

  test('product detail page matches the catalog price', { tag: '@regression' }, async ({ inventoryPage, page }) => {
    const { name, price } = PRODUCTS.fleeceJacket;
    await inventoryPage.openProduct(name);

    await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
    // The URL changes before the SPA re-renders; wait for the detail view itself.
    await expect(page.getByTestId('back-to-products')).toBeVisible();
    await expect(page.getByTestId('inventory-item-name')).toHaveText(name);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(`$${price}`);

    await page.getByTestId('back-to-products').click();
    await expect(inventoryPage.title).toHaveText('Products');
  });
});
