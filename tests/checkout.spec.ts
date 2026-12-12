import { test, expect } from '../fixtures/test';
import { PRODUCTS, TAX_RATE } from '../data/products';
import { CUSTOMER, MISSING_FIELD_CASES } from '../data/customers';
import { sum, toCents } from '../utils/money';

const basket = [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.boltTShirt];

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(...basket.map((p) => p.name));
    await inventoryPage.openCart();
    await cartPage.checkout();
  });

  test('customer can complete a purchase end to end', { tag: ['@smoke', '@critical', '@e2e'] }, async ({ checkoutPage, inventoryPage }) => {
    await test.step('enter shipping information', async () => {
      await checkoutPage.fillInformation(CUSTOMER);
    });

    await test.step('review the order', async () => {
      await expect(checkoutPage.itemNames).toHaveText(basket.map((p) => p.name));
    });

    await test.step('place the order', async () => {
      await checkoutPage.finish();
      await checkoutPage.expectOrderComplete();
    });

    await test.step('cart is emptied after purchase', async () => {
      await checkoutPage.backHomeButton.click();
      await inventoryPage.expectCartCount(0);
    });
  });

  test('order summary calculates subtotal, tax and total correctly', { tag: ['@regression', '@critical'] }, async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(CUSTOMER);

    const expectedSubtotal = sum(basket.map((p) => p.price));
    const expectedTax = toCents(expectedSubtotal * TAX_RATE);
    const { subtotal, tax, total } = await checkoutPage.summary();

    expect(subtotal, 'item total').toBe(expectedSubtotal);
    expect(tax, `tax at ${TAX_RATE * 100}%`).toBe(expectedTax);
    expect(total, 'grand total = item total + tax').toBe(toCents(subtotal + tax));
  });

  for (const { field, error } of MISSING_FIELD_CASES) {
    test(`blocks checkout when ${field} is missing`, { tag: '@regression' }, async ({ checkoutPage, page }) => {
      await checkoutPage.fillInformation({ ...CUSTOMER, [field]: '' });

      await expect(checkoutPage.error).toHaveText(error);
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
  }

  test('cancelling checkout returns to the cart with items intact', { tag: '@regression' }, async ({ checkoutPage, cartPage, page }) => {
    await checkoutPage.cancelButton.click();

    await expect(page).toHaveURL(/cart\.html/);
    await cartPage.expectItems(basket.map((p) => p.name));
  });
});
