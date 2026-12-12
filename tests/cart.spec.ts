import { test, expect } from '../fixtures/test';
import { PRODUCTS } from '../data/products';

const { backpack, bikeLight, boltTShirt } = PRODUCTS;

test.describe('Shopping cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(backpack.name, bikeLight.name);
  });

  test('shows the products that were added', { tag: '@smoke' }, async ({ inventoryPage, cartPage }) => {
    await inventoryPage.openCart();
    await cartPage.expectItems([backpack.name, bikeLight.name]);
  });

  test('keeps its contents after a page reload', { tag: '@regression' }, async ({ cartPage }) => {
    await cartPage.goto();
    await cartPage.reload();
    await cartPage.expectItems([backpack.name, bikeLight.name]);
  });

  test('removing an item updates the list and the badge', { tag: '@regression' }, async ({ cartPage, inventoryPage }) => {
    await cartPage.goto();
    await cartPage.remove(backpack.name);

    await cartPage.expectItems([bikeLight.name]);
    await inventoryPage.expectCartCount(1);
  });

  test('continue shopping returns to the catalog and keeps the cart', { tag: '@regression' }, async ({ cartPage, inventoryPage }) => {
    await cartPage.goto();
    await cartPage.continueShopping();
    await expect(inventoryPage.title).toHaveText('Products');

    await inventoryPage.addToCart(boltTShirt.name);
    await inventoryPage.expectCartCount(3);
  });
});
