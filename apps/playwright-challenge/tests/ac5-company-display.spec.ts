import { test, expect } from '@playwright/test';
import { mockUsersWithCompany, mockUsersWithoutCompany } from './fixtures/users'


test('AC5: company names and icons exist', async ({ page }) => {
  await page.route('**/users', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockUsersWithCompany),
    });
  });

  await page.goto('http://localhost:3677');

  const table = page.locator('[data-testid="user-table"]');
  await expect(table).toBeVisible();

  // user 101: has company
  await expect(page.locator('[data-testid="company-101"] .company-name'))
    .toHaveText('TechWave Inc');
  await expect(page.locator('[data-testid="company-101"] [data-testid="no-company-icon"]'))
    .toHaveCount(0);
});

test('AC5: company names & icons do not exist', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockUsersWithoutCompany),
        });
    });
    await page.goto('http://localhost:3677');
    const table = page.locator('[data-testid="user-table"]');
    await expect(table).toBeVisible();
    // user 103: no company exists
    await expect(page.locator('[data-testid="company-103"] .company-name')).toHaveCount(0);
    await expect(page.locator('[data-testid="company-103"] [data-testid="no-company-icon"]')).toBeVisible();
});
