import { test, expect } from '@playwright/test';
import { mockUsersWithCompany } from './fixtures/users'

test('AC1: verify table headers display correctly', async ({ page }) => {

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
