import { test, expect } from '@playwright/test';
import { mockUsersWithCompany } from './fixtures/users'

test.describe('AC2', () => {

    test('a loading state is shown while fetching data', async ({ page }) => {

        // mock API for user data
        await page.route('**/users', async (route) => {
            await new Promise(res => setTimeout(res, 1000)); // delay the response
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockUsersWithCompany),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // define element
        const spinner = page.locator('[data-testid="loading-spinner"]');

        // testing checks
        await expect(spinner).toBeVisible();
        await expect(spinner).toHaveText('Loading users...');
        await expect(spinner).toBeHidden();
    });

    test('the loading state is replaced with the user table once data is loaded', async ({ page }) => {

        // mock API for user data
        await page.route('**/users', async (route) => {
            await new Promise(res => setTimeout(res, 1000)); // delay the response
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockUsersWithCompany),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // define elements
        const spinner = page.locator('[data-testid="loading-spinner"]');
        const table = page.locator('[data-testid="user-table"]');

        // testing checks
        await expect(spinner).toBeVisible();
        await expect(spinner).toBeHidden();
        await expect(table).toBeVisible();
    });

    test('edge case where spinner does not appear if API responds instantly', async ({ page }) => {

        // mock API for user data (no delay)
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockUsersWithCompany),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // define elements
        const spinner = page.locator('[data-testid="loading-spinner"]');
        const table = page.locator('[data-testid="user-table"]');

        // testing checks
        await expect(spinner).toHaveCount(0);
        await expect(table).toBeVisible();
    });

    test('edge case where spinner stays visible during slow API response', async ({ page }) => {

        await page.route('**/users', async (route) => {
            await new Promise(res => setTimeout(res, 5000)); // long delay
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockUsersWithCompany),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // define element
        const spinner = page.locator('[data-testid="loading-spinner"]');

        // testing checks
        await expect(spinner).toBeVisible();
    });
});