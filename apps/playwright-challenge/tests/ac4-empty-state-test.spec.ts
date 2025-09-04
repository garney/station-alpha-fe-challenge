import { test, expect } from '@playwright/test';

test('AC4: that "No users found" shows when API returns empty response', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([]),
        });
    });

    // launch app
    await page.goto('http://localhost:3677');

    // define element
    const noUsers = page.locator('[data-testid="no-users"]');

    // testing checks
    await expect(noUsers).toBeVisible();
    await expect(noUsers).toHaveText('No users found.');
    await expect(page.locator('[data-testid="user-table"] table')).toHaveCount(0);
});
