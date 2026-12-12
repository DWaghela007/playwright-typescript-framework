import { test, expect, LOGGED_OUT } from '../fixtures/test';
import { PASSWORD, USERS } from '../data/users';

test.use({ storageState: LOGGED_OUT });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and sees the product catalog', { tag: ['@smoke', '@critical'] }, async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  const negativeCases = [
    { name: 'locked-out user is blocked', user: USERS.lockedOut, pass: PASSWORD, error: 'Epic sadface: Sorry, this user has been locked out.' },
    { name: 'wrong password is rejected', user: USERS.standard, pass: 'wrong_password', error: 'Epic sadface: Username and password do not match any user in this service' },
    { name: 'empty username is rejected', user: '', pass: PASSWORD, error: 'Epic sadface: Username is required' },
    { name: 'empty password is rejected', user: USERS.standard, pass: '', error: 'Epic sadface: Password is required' },
  ];

  for (const { name, user, pass, error } of negativeCases) {
    test(name, { tag: '@regression' }, async ({ loginPage, page }) => {
      await loginPage.login(user, pass);

      await loginPage.expectError(error);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }

  test('user can log out and the session ends', { tag: '@regression' }, async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard, PASSWORD);
    await inventoryPage.logout();
    await loginPage.expectOnLoginPage();

    await page.goto('/inventory.html');
    await loginPage.expectError("Epic sadface: You can only access '/inventory.html' when you are logged in.");
  });

  test('protected pages redirect anonymous visitors to login', { tag: ['@regression', '@security'] }, async ({ loginPage, page }) => {
    for (const path of ['/inventory.html', '/cart.html', '/checkout-step-one.html']) {
      await page.goto(path);
      await loginPage.expectOnLoginPage();
      await loginPage.expectError(`Epic sadface: You can only access '${path}' when you are logged in.`);
    }
  });
});
