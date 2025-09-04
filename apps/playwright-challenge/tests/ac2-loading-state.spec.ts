import { test, expect } from '@playwright/test';

test('AC2: a loading state is shown while fetching data', async ({ page }) => {
    await page.goto('http://localhost:3677');
    const spinner = page.locator('[data-testid="loading-spinner"]');
    await expect(spinner).toBeVisible();
    await expect(spinner).toHaveText('Loading users...');
    await expect(spinner).toBeHidden();
});

test('AC2: the loading state is replaced with the user table once data is loaded', async ({ page }) => {
    await page.goto('http://localhost:3677');
    const spinner = page.locator('[data-testid="loading-spinner"]');
    const table = page.locator('[data-testid="user-table"]');
    await expect(spinner).toBeVisible();
    await expect(spinner).toBeHidden();
    await expect(table).toBeVisible();
});