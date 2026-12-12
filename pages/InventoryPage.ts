import { type Locator, type Page, expect } from '@playwright/test';
import { toTestId } from '../utils/test-id';
import { parsePrice } from '../utils/money';
import { ATTEMPT, clickUntil, settle } from '../utils/actions';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemImages: Locator;
  readonly sortSelect: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemImages = page.locator('.inventory_item_img img');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  async goto() {
    await this.page.goto('/inventory.html');
    await expect(this.title).toHaveText('Products');
    await settle(this.page);
  }

  async addToCart(...products: string[]) {
    for (const name of products) {
      const id = toTestId(name);
      const remove = this.page.getByTestId(`remove-${id}`);
      await clickUntil(this.page.getByTestId(`add-to-cart-${id}`), () => expect(remove).toBeVisible(ATTEMPT));
    }
  }

  async removeFromCart(name: string) {
    const id = toTestId(name);
    const add = this.page.getByTestId(`add-to-cart-${id}`);
    await clickUntil(this.page.getByTestId(`remove-${id}`), () => expect(add).toBeVisible(ATTEMPT));
  }

  async sortBy(option: SortOption) {
    await this.sortSelect.selectOption(option);
  }

  async names() {
    return this.itemNames.allTextContents();
  }

  async prices() {
    return (await this.itemPrices.allTextContents()).map(parsePrice);
  }

  async openProduct(name: string) {
    await this.itemNames.filter({ hasText: name }).click();
  }

  async openCart() {
    await this.cartLink.click();
  }

  async expectCartCount(count: number) {
    if (count === 0) await expect(this.cartBadge).toBeHidden();
    else await expect(this.cartBadge).toHaveText(String(count));
  }

  async logout() {
    const menu = this.page.locator('.bm-menu-wrap');
    await clickUntil(this.page.getByRole('button', { name: 'Open Menu' }), () =>
      expect(menu).toHaveAttribute('aria-hidden', 'false', ATTEMPT),
    );
    await this.page.getByTestId('logout-sidebar-link').click();
  }
}
