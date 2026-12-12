import { test, expect, LOGGED_OUT } from '../fixtures/test';
import { PASSWORD, USERS } from '../data/users';
import { CATALOG_SIZE } from '../data/products';

/**
 * The demo app ships deliberate bugs behind special accounts.
 * These tests describe the CORRECT behaviour and are marked `test.fail()`:
 * the suite stays green while the defect exists, and alerts us the day it is fixed
 * (an unexpected pass fails the run, so the marker gets removed).
 */
test.describe('Known defects', { tag: '@known-defect' }, () => {
  test.use({ storageState: LOGGED_OUT });

  test('every product shows its own image', {
    annotation: { type: 'defect', description: 'problem_user: all products render the same placeholder image' },
  }, async ({ loginPage, inventoryPage }) => {
    test.fail();
    await loginPage.goto();
    await loginPage.login(USERS.problem, PASSWORD);
    // Guard: with zero images rendered, "all unique" would pass vacuously.
    await expect(inventoryPage.itemImages).toHaveCount(CATALOG_SIZE);

    const sources = await inventoryPage.itemImages.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
    expect(new Set(sources).size, 'unique product images').toBe(sources.length);
  });

  test('sorting by name Z to A reorders the catalog', {
    annotation: { type: 'defect', description: 'problem_user: the sort dropdown has no effect' },
  }, async ({ loginPage, inventoryPage }) => {
    test.fail();
    await loginPage.goto();
    await loginPage.login(USERS.problem, PASSWORD);
    await expect(inventoryPage.items).toHaveCount(CATALOG_SIZE);

    const before = await inventoryPage.names();
    await inventoryPage.sortBy('za');
    await expect.poll(() => inventoryPage.names(), { timeout: 3_000 }).toEqual([...before].sort().reverse());
  });
});
