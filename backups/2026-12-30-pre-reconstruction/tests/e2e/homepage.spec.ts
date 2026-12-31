import { test, expect } from '@playwright/test';

test.describe('ZERO & ONE Corporate Homepage', () => {
  test('renders cinematic hero, official logo, and primary navigation', async ({ page }) => {
    await page.goto('/');

    // Hero headline and slogan
    await expect(
      page.getByRole('heading', { name: /Engineering the Intelligence for a Better Tomorrow/i })
    ).toBeVisible();

    // Official brand logo image is present and loaded
    const logo = page.locator('img[alt*="ZERO & ONE"]').first();
    await expect(logo).toBeVisible();

    // Primary navigation links exist (on desktop) or mobile menu button exists
    const nav = page.getByRole('navigation').first();
    const mobileMenuBtn = page.getByRole('button', { name: /navigation menu/i });
    const navOrMobile = (await nav.isVisible()) ? nav : mobileMenuBtn;
    await expect(navOrMobile).toBeVisible();

    // Corporate CTA
    await expect(page.getByRole('link', { name: /Discover Our Vision/i })).toBeVisible();
  });

  test('renders all core corporate sections and footer', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /A Convergence of Technology/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /An Independent Multi-Product Technology Company/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /A Mindset\. A Mission\. A Movement\./i })).toBeVisible();
    await expect(page.getByRole('tablist', { name: /ZERO & ONE Company Principles/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Technology Designed to Make a Difference/i })).toBeVisible();

    // Footer legal links
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
    await expect(footer.getByRole('link', { name: /Privacy/i })).toBeVisible();
    await expect(footer.getByRole('link', { name: /Terms/i })).toBeVisible();
  });
});
