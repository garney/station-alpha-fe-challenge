import { test, expect } from '@playwright/test';

test.describe('AC6', () => {

    test('the API mock returns an error response', async ({ page }) => {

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

    test('the error modal appears with the correct error message', async ({ page }) => {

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

    test('the user can dismiss the modal', async ({ page }) => {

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

    test('edge case where multiple consecutive errors re-trigger the modal', async ({ page }) => {

        // mock API for user data (empty users)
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
        await expect(errorModal.locator('[data-testid="error-message"]')).toHaveText('Failed to load users. Please try again later.');

        // dismiss modal
        await errorModal.getByRole('button', { name: '×' }).click();
        await expect(errorModal).toBeHidden();

        // simulate retry
        await page.reload();

        // modal should appear again
        await expect(errorModal).toBeVisible();
    });

    test('edge case where modal persists across navigation until dismissed', async ({ page }) => {

        // mock API for user data (fail)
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

        // launch app: to another pages
        await page.goto('http://localhost:3677/about');

        // modal should still be visible
        await expect(errorModal).toBeVisible();

        // dismiss modal
        await errorModal.getByRole('button', { name: '×' }).click();
        await expect(errorModal).toBeHidden();

        /*
        ** Note: this test passes, but it should fail. The test is correct but
        ** the application allows the user to navigate to a page that doesn't
        ** exist. In this case '/about' doesn't exist but it lets the user 
        ** access it. Instead a 404 error page should appear.
        */
    });
});