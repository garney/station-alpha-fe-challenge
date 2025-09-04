import { test, expect } from '@playwright/test';
import { mockUsersWithCompany } from './fixtures/users'

test.describe('AC1', () => {

    test('verify table headers display correctly', async ({ page }) => {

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

        // begin testing
        await page.waitForSelector('[data-testid="loading-spinner"]', { state: 'hidden' });
        const expectedHeaders = ['ID', 'Name', 'Username', 'Email', 'City', 'Phone', 'Website', 'Company'];

        // testing checks
        for (const header of expectedHeaders) {
            await expect(
                page.locator(`[data-testid="header-${header.toLowerCase()}"]`)
            ).toHaveText(header);
        }
    });

    test('edge case where table does not render extra headers', async ({ page }) => {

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
        await page.waitForSelector('[data-testid="loading-spinner"]', { state: 'hidden' });

        // define elements
        const headers = page.locator('thead th');
        const headerTexts = await headers.allTextContents();
        const expectedHeaders = ['ID', 'Name', 'Username', 'Email', 'City', 'Phone', 'Website', 'Company'];

        // testing check
        expect(headerTexts).toEqual(expectedHeaders);
    });

    test('edge case where no table headers display when no users are returned', async ({ page }) => {

        // mock API to return an empty list
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([]),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');
        await page.waitForSelector('[data-testid="loading-spinner"]', { state: 'hidden' });

        // testing checks
        await expect(page.locator('[data-testid="no-users"]')).toHaveText('No users found.');
        await expect(page.locator('thead')).toHaveCount(0);
    });
});
