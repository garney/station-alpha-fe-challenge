import { test, expect } from '@playwright/test';

test('AC6: the error shows modal and allows dismissal', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({}),
        });
    });
    await page.goto('http://localhost:3677');
    const errorModal = page.locator('[data-testid="error-modal"]');
    await expect(errorModal).toBeVisible();
    await expect(errorModal.locator('[data-testid="error-message"]'))
        .toHaveText('Failed to load users. Please try again later.');
    await errorModal.getByRole('button', { name: '×' }).click();
    await expect(errorModal).toBeHidden();
});
