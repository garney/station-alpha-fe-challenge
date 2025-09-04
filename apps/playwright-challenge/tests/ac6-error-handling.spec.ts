import { test, expect } from '@playwright/test';

test('AC6: the API mock returns an error response', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({}),
        });
    });

    // launch app
    await page.goto('http://localhost:3677');

    // define element
    const errorModal = page.locator('[data-testid="error-modal"]');

    // check that error modal appears
    await expect(errorModal).toBeVisible();
});

test('AC6: the error modal appears with the correct error message', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({}),
        });
    });

    // launch app
    await page.goto('http://localhost:3677');

    // define element
    const errorModal = page.locator('[data-testid="error-modal"]');

    // testing checks
    await expect(errorModal).toBeVisible();
    await expect(errorModal.locator('[data-testid="error-message"]'))
        .toHaveText('Failed to load users. Please try again later.');
});

test('AC6: the user can dismiss the modal', async ({ page }) => {

    // mock API for user data
    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 500,
            contentType: 'application/json',
            body: JSON.stringify({}),
        });
    });

    // launch app
    await page.goto('http://localhost:3677');

    // define element
    const errorModal = page.locator('[data-testid="error-modal"]');

    // testing checks
    await expect(errorModal).toBeVisible();
    await errorModal.getByRole('button', { name: '×' }).click();
    await expect(errorModal).toBeHidden();
});
