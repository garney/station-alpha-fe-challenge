import { test, expect } from '@playwright/test';
import { mockUsersWithCompany } from './fixtures/users';

test.describe('AC3', () => {

    test('the API mock returns a list of users', async ({ page }) => {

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

        // just check that the table renders
        await expect(page.locator('[data-testid="user-table"]')).toBeVisible();
    });

    test('the table correctly displays user data in each column', async ({ page }) => {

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

        // user 101
        await expect(page.locator('[data-testid="id-101"]')).toHaveText('101');
        await expect(page.locator('[data-testid="name-101"]')).toHaveText('Alice Johnson');
        await expect(page.locator('[data-testid="username-101"]')).toHaveText('alicej');
        await expect(page.locator('[data-testid="email-101"]')).toHaveText('alice@example.com');
        await expect(page.locator('[data-testid="city-101"]')).toHaveText('Los Angeles');
        await expect(page.locator('[data-testid="phone-101"]')).toHaveText('310-555-1234');
        await expect(page.locator('[data-testid="company-101"] .company-name')).toHaveText('TechWave Inc');

        // user 105
        await expect(page.locator('[data-testid="id-105"]')).toHaveText('105');
        await expect(page.locator('[data-testid="name-105"]')).toHaveText('Eva Martínez');
        await expect(page.locator('[data-testid="username-105"]')).toHaveText('eva_m');
        await expect(page.locator('[data-testid="email-105"]')).toHaveText('eva.martinez@example.es');
        await expect(page.locator('[data-testid="city-105"]')).toHaveText('Madrid');
        await expect(page.locator('[data-testid="phone-105"]')).toHaveText('+34 91 123 4567');
        await expect(page.locator('[data-testid="company-105"] .company-name')).toHaveText('Creative Labs');
    });

    test('links in the website column point to the correct URL', async ({ page }) => {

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

        // user 101 website link
        const website101 = page.locator('[data-testid="website-101"] a');
        await expect(website101).toHaveText('alicejohnson.dev');
        await expect(website101).toHaveAttribute('href', 'https://alicejohnson.dev');
        await expect(website101).toHaveAttribute('target', '_blank');
        await expect(website101).toHaveAttribute('rel', 'noopener noreferrer');

        // user 105 website link
        const website105 = page.locator('[data-testid="website-105"] a');
        await expect(website105).toHaveText('evamartinez.es');
        await expect(website105).toHaveAttribute('href', 'https://evamartinez.es');
        await expect(website105).toHaveAttribute('target', '_blank');
        await expect(website105).toHaveAttribute('rel', 'noopener noreferrer');
    });

    test('edge case where table shows "No users found" when API returns empty array', async ({ page }) => {

        // mock API for user data (empty array)
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([]),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // testing checks
        await expect(page.locator('[data-testid="no-users"]')).toBeVisible();
        await expect(page.locator('[data-testid="no-users"]')).toHaveText('No users found.');
        await expect(page.locator('[data-testid="user-table"] table')).toHaveCount(0);
    });

    test('edge case where website cell renders correctly when user has no website', async ({ page }) => {

        // clone mock users but remove website
        const mockUsersMissingWebsite = mockUsersWithCompany.map(user =>
            user.id === 101 ? { ...user, website: '' } : user
        );

        // mock API for user data
        await page.route('**/users', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(mockUsersMissingWebsite),
            });
        });

        // launch app
        await page.goto('http://localhost:3677');

        // define element
        const website101 = page.locator('[data-testid="website-101"] a');

        // testing checks
        await expect(website101).toHaveCount(1);
        await expect(website101).not.toBeVisible();
        await expect(website101).toHaveText('');
        await expect(website101).toHaveAttribute('href', 'https://');
    });
});