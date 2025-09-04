import { test, expect } from '@playwright/test';

const mockUsers = [
    {
        id: 101,
        name: "Alice Johnson",
        username: "alicej",
        email: "alice@example.com",
        address: { street: "Sunset Blvd", suite: "Suite 100", city: "Los Angeles", zipcode: "90001", geo: { lat: "34.0522", lng: "-118.2437" } },
        phone: "310-555-1234",
        website: "alicejohnson.dev",
        company: { name: "TechWave Inc", catchPhrase: "Innovating the future", bs: "cloud-first solutions" }
    },
    {
        id: 102,
        name: "Bob Smith",
        username: "bobbyS",
        email: "bob.smith@example.org",
        address: { street: "Maple Street", suite: "Apt 45", city: "Chicago", zipcode: "60601", geo: { lat: "41.8781", lng: "-87.6298" } },
        phone: "773-222-5678",
        website: "bobsmith.io",
        company: { name: "DataWorks", catchPhrase: "AI-driven insights", bs: "big data analytics" }
    },
    {
        id: 103,
        name: "Clara Lee",
        username: "claralee",
        email: "clara.lee@example.net",
        address: { street: "Oak Avenue", suite: "12B", city: "Seattle", zipcode: "98101", geo: { lat: "47.6062", lng: "-122.3321" } },
        phone: "206-333-9090",
        website: "claralee.me",
        company: { name: "GreenTech", catchPhrase: "Sustainable solutions", bs: "eco-friendly innovation" }
    },
    {
        id: 104,
        name: "David Kim",
        username: "davek",
        email: "david.kim@example.com",
        address: { street: "Pine Street", suite: "5C", city: "New York", zipcode: "10011", geo: { lat: "40.7128", lng: "-74.0060" } },
        phone: "212-987-6543",
        website: "davidkim.com",
        company: { name: "FinEdge", catchPhrase: "Reinventing finance", bs: "global payments" }
    },
    {
        id: 105,
        name: "Eva Martínez",
        username: "eva_m",
        email: "eva.martinez@example.es",
        address: { street: "Gran Via", suite: "Floor 3", city: "Madrid", zipcode: "28013", geo: { lat: "40.4168", lng: "-3.7038" } },
        phone: "+34 91 123 4567",
        website: "evamartinez.es",
        company: { name: "Creative Labs", catchPhrase: "Design your future", bs: "digital experiences" }
    }
];

test('AC3: the table correctly displays user & website link data in each column', async ({ page }) => {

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

    // user 101
    await expect(page.locator('[data-testid="id-101"]')).toHaveText('101');
    await expect(page.locator('[data-testid="name-101"]')).toHaveText('Alice Johnson');
    await expect(page.locator('[data-testid="username-101"]')).toHaveText('alicej');
    await expect(page.locator('[data-testid="email-101"]')).toHaveText('alice@example.com');
    await expect(page.locator('[data-testid="city-101"]')).toHaveText('Los Angeles');
    await expect(page.locator('[data-testid="phone-101"]')).toHaveText('310-555-1234');

    // test for website link
    const website101 = page.locator('[data-testid="website-101"] a');
    await expect(website101).toHaveText('alicejohnson.dev');
    await expect(website101).toHaveAttribute('href', 'https://alicejohnson.dev');
    await expect(website101).toHaveAttribute('target', '_blank');
    await expect(website101).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.locator('[data-testid="company-101"] .company-name')).toHaveText('TechWave Inc');

    // user 105
    await expect(page.locator('[data-testid="id-105"]')).toHaveText('105');
    await expect(page.locator('[data-testid="name-105"]')).toHaveText('Eva Martínez');
    await expect(page.locator('[data-testid="username-105"]')).toHaveText('eva_m');
    await expect(page.locator('[data-testid="email-105"]')).toHaveText('eva.martinez@example.es');
    await expect(page.locator('[data-testid="city-105"]')).toHaveText('Madrid');
    await expect(page.locator('[data-testid="phone-105"]')).toHaveText('+34 91 123 4567');

    // test for website link
    const website105 = page.locator('[data-testid="website-105"] a');
    await expect(website105).toHaveText('evamartinez.es');
    await expect(website105).toHaveAttribute('href', 'https://evamartinez.es');
    await expect(website105).toHaveAttribute('target', '_blank');
    await expect(website105).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.locator('[data-testid="company-105"] .company-name')).toHaveText('Creative Labs');
});
