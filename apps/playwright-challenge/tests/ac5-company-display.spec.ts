import { test, expect } from '@playwright/test';
import { mockUsers } from './fixtures/users'

test('AC5: company names and icons exist', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockUsers),
        });
    });
    await page.goto('http://localhost:3677');
    const table = page.locator('[data-testid="user-table"]');
    await expect(table).toBeVisible();
    // user 201: has company
    await expect(page.locator('[data-testid="company-201"] .company-name')).toHaveText('TechWave Inc');
    await expect(page.locator('[data-testid="company-201"] [data-testid="no-company-icon"]')).toHaveCount(0);
});

test('AC5: company names & icons do not exist', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockUsers),
        });
    });

    // launch app
    await page.goto('http://localhost:3677');

    // define element
    const table = page.locator('[data-testid="user-table"]');

    // testing checks
    await expect(table).toBeVisible();
    
    // user 202: no company exists
    await expect(page.locator('[data-testid="company-202"] .company-name')).toHaveCount(0);
    await expect(page.locator('[data-testid="company-202"] [data-testid="no-company-icon"]')).toBeVisible();
});
