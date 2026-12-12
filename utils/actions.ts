import { type Locator, type Page, expect } from '@playwright/test';

/** Short per-attempt timeout used for outcome checks inside the retry helpers. */
export const ATTEMPT = { timeout: 1_500 };

/**
 * Wait until the app has finished its post-load work.
 *
 * Why: after a full page load the app restores the cart from localStorage in a
 * React effect. Acting before that effect runs lets the restore overwrite the action
 * (seen in WebKit traces: a removed item "came back"). React flushes effects after
 * paint, so two animation frames is a deterministic signal, not a sleep.
 */
export async function settle(page: Page) {
  // A reload can hand over to the new document mid-check (WebKit); if so, check again.
  for (let attempt = 1; ; attempt++) {
    await page.waitForLoadState('load');
    try {
      await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
      return;
    } catch (error) {
      const navigated = /Execution context was destroyed|navigation/i.test(String(error));
      if (!navigated || attempt === 3) throw error;
    }
  }
}

/**
 * Click, then confirm the click actually took effect; retry only while it has not.
 * The target must be visible first, and the outcome must be a check that can only
 * pass once the action happened, never a state that is already true beforehand.
 */
export async function clickUntil(target: Locator, outcome: () => Promise<void>, timeout = 10_000) {
  await expect(target).toBeVisible();
  await expect(async () => {
    if (await target.isVisible()) await target.click({ timeout: 2_000 });
    await outcome();
  }).toPass({ timeout, intervals: [250, 500, 1_000] });
}

/**
 * Fill form fields and verify the values stuck before moving on.
 * Guards against the form re-rendering and discarding typed input
 * (seen in WebKit under parallel load: "First Name is required" after filling it).
 */
export async function fillVerified(fields: [Locator, string][], timeout = 10_000) {
  await expect(async () => {
    for (const [field, value] of fields) {
      if ((await field.inputValue()) !== value) await field.fill(value);
    }
    for (const [field, value] of fields) await expect(field).toHaveValue(value, ATTEMPT);
  }).toPass({ timeout, intervals: [250, 500, 1_000] });
}
