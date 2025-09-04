import { test, expect } from '@playwright/test';
import { mockUsersWithCompany, mockUsersWithoutCompany } from './fixtures/users';

test('AC5: users with a company display the company name', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockUsersWithCompany),
        });
    });

    // launch app
    await page.goto('http://localhost:3677');

    // define element
    const table = page.locator('[data-testid="user-table"]');

    // testing checks
    await expect(table).toBeVisible();

    // user 101: has company
    await expect(page.locator('[data-testid="company-101"] .company-name'))
        .toHaveText('TechWave Inc');
});

test("AC5: users without a company display the 'X' SVG icon", async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockUsersWithoutCompany),
        });
    });

    // launch app
    await page.goto('http://localhost:3677');

    // define element
    const table = page.locator('[data-testid="user-table"]');

    // testing checks
    await expect(table).toBeVisible();

    // user 103: no company exists
    await expect(page.locator('[data-testid="company-103"] [data-testid="no-company-icon"]')).toBeVisible();
});

test("AC5: the presence of the 'X' SVG icon by checking the data-testid", async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockUsersWithoutCompany),
        });
    });

    // launch app
    await page.goto('http://localhost:3677');

    // define element
    const table = page.locator('[data-testid="user-table"]');

    // testing checks
    await expect(table).toBeVisible();

    // user 103: validate no-company-icon testid exists
    const noCompanyIcon = page.locator('[data-testid="company-103"] [data-testid="no-company-icon"]');
    await expect(noCompanyIcon).toHaveCount(1);
});
