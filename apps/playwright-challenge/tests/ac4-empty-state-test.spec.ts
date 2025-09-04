import { test, expect } from '@playwright/test';

test.describe('AC4', () => {

    test('the API return an empty array', async ({ page }) => {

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

        // testing check
        await expect(page.locator('[data-testid="no-users"]')).toBeVisible();
    });

    test('the application displays a "No users found" message', async ({ page }) => {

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

    test('edge case where API returns null instead of an array', async ({ page }) => {

        // mock API for user data (null response)
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(null),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // testing checks
        await expect(page.locator('[data-testid="no-users"]')).toBeVisible();
        await expect(page.locator('[data-testid="no-users"]')).toHaveText('No users found.');
    });

    test('edge case where API returns malformed data (not an array)', async ({ page }) => {

        // mock API for user data (malformed response)
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({ message: "invalid response" }),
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
});