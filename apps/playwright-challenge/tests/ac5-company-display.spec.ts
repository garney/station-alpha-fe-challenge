import { test, expect } from '@playwright/test';
import { mockUsersWithCompany, mockUsersWithoutCompany } from './fixtures/users';

test.describe('AC5', () => {

    test('users with a company display the company name', async ({ page }) => {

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

        // define element
        const table = page.locator('[data-testid="user-table"]');

        // testing checks
        await expect(table).toBeVisible();

        // user 101: has company
        await expect(page.locator('[data-testid="company-101"] .company-name')).toHaveText('TechWave Inc');
    });

    test("users without a company display the 'X' SVG icon", async ({ page }) => {

        // mock API for user data
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockUsersWithoutCompany),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // define element
        const table = page.locator('[data-testid="user-table"]');

        // testing checks
        await expect(table).toBeVisible();

        // user 103: no company exists
        await expect(page.locator('[data-testid="company-103"] [data-testid="no-company-icon"]')).toBeVisible();
    });

    test("the presence of the 'X' SVG icon by checking the data-testid", async ({ page }) => {

        // mock API for user data
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockUsersWithoutCompany),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // define element
        const table = page.locator('[data-testid="user-table"]');

        // testing checks
        await expect(table).toBeVisible();

        // user 103: validate no-company-icon testid exists
        const noCompanyIcon = page.locator('[data-testid="company-103"] [data-testid="no-company-icon"]');
        await expect(noCompanyIcon).toHaveCount(1);
    });

    test("edge case where user has empty company object", async ({ page }) => {

        // clone mock users but make company object empty
        const usersWithEmptyCompany = mockUsersWithCompany.map(user =>
            user.id === 101 ? { ...user, company: {} } : user
        );

        // mock users
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(usersWithEmptyCompany),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // testing checks
        await expect(page.locator('[data-testid="user-table"]')).toBeVisible();

        // user 101: empty company object → cell exists but no text, no icon
        await expect(page.locator('[data-testid="company-101"] .company-name')).toHaveText('');
        await expect(page.locator('[data-testid="company-101"] [data-testid="no-company-icon"]')).toHaveCount(0);
    });

    test("edge case where user has company with null name", async ({ page }) => {

        // clone mock users but make company name null
        const usersWithNullCompany = mockUsersWithCompany.map(user =>
            user.id === 101 ? { ...user, company: { name: null } } : user
        );

        // mock users
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(usersWithNullCompany),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // testing checks
        await expect(page.locator('[data-testid="user-table"]')).toBeVisible();

        // user 101: null company name → cell exists but no text, no icon
        await expect(page.locator('[data-testid="company-101"] .company-name')).toHaveText('');
        await expect(page.locator('[data-testid="company-101"] [data-testid="no-company-icon"]')).toHaveCount(0);
    });
});