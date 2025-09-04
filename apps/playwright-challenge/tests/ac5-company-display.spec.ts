import { test, expect } from '@playwright/test';

const mockUsers = [
    {
        id: 201,
        name: "Alice Johnson",
        username: "alicej",
        email: "alice@example.com",
        address: { street: "Sunset Blvd", suite: "Suite 100", city: "Los Angeles", zipcode: "90001", geo: { lat: "34.0522", lng: "-118.2437" } },
        phone: "310-555-1234",
        website: "alicejohnson.dev",
        company: { name: "TechWave Inc", catchPhrase: "Innovating the future", bs: "cloud-first solutions" }
    },
    {
        id: 202,
        name: "Bob Smith",
        username: "bobbyS",
        email: "bob.smith@example.org",
        address: { street: "Maple Street", suite: "Apt 45", city: "Chicago", zipcode: "60601", geo: { lat: "41.8781", lng: "-87.6298" } },
        phone: "773-222-5678",
        website: "bobsmith.io",
        company: null
    }
];

test('AC5: company names and icons exist', async ({ page }) => {

    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockUsers),
        });
    });
    await page.goto('http://localhost:3677');
    const table = page.locator('[data-testid="user-table"]');
    await expect(table).toBeVisible();
    // user 201: has company
    await expect(page.locator('[data-testid="company-201"] .company-name')).toHaveText('TechWave Inc');
    await expect(page.locator('[data-testid="company-201"] [data-testid="no-company-icon"]')).toHaveCount(0);
});

test('AC5: company names & icons do not exist', async ({ page }) => {

    await page.route('**/users', async (route) => {
        await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify(mockUsers),
        });
    });
    await page.goto('http://localhost:3677');
    const table = page.locator('[data-testid="user-table"]');
    await expect(table).toBeVisible();
    // user 202: no company exists
    await expect(page.locator('[data-testid="company-202"] .company-name')).toHaveCount(0);
    await expect(page.locator('[data-testid="company-202"] [data-testid="no-company-icon"]')).toBeVisible();
});
