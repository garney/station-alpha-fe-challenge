import { test, expect } from '@playwright/test';

test('AC1: Verify table headers display correctly', async ({ page }) => {
    await page.goto('http://localhost:3677');
    await page.waitForSelector('[data-testid="loading-spinner"]', { state: 'hidden' });
    const expectedHeaders = ['ID', 'Name', 'Username', 'Email', 'City', 'Phone', 'Website', 'Company'];
    for (const header of expectedHeaders) {
        await expect(
            page.locator(`[data-testid="header-${header.toLowerCase()}"]`)
        ).toHaveText(header);
    }
});
