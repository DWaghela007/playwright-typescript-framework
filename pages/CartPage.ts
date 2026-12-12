import { type Locator, type Page, expect } from '@playwright/test';
import { toTestId } from '../utils/test-id';
import { ATTEMPT, clickUntil, settle } from '../utils/actions';

export class CartPage {
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  async goto() {
    await this.page.goto('/cart.html');
    await settle(this.page);
  }

  async reload() {
    await this.page.reload();
    await settle(this.page);
  }

  async remove(name: string) {
    const row = this.itemNames.filter({ hasText: name });
    await clickUntil(this.page.getByTestId(`remove-${toTestId(name)}`), () => expect(row).toHaveCount(0, ATTEMPT));
  }

  async expectItems(names: string[]) {
    await expect(this.itemNames).toHaveText(names);
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async continueShopping() {
    await this.continueShoppingButton.click();
  }
}
