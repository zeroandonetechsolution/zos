import { test, expect } from '@playwright/test';

test.describe('Product Directions & MIRACLE LAMP', () => {
  test('products index lists MIRACLE LAMP with In Development status', async ({ page }) => {
    await page.goto('/products');

    await expect(page.getByRole('heading', { name: /Product Directions/i }).first()).toBeVisible();
    await expect(page.getByText(/MIRACLE LAMP/i).first()).toBeVisible();
    await expect(page.getByText(/In Development/i).first()).toBeVisible();
    await expect(page.getByText(/HUMANITY LINK/i).first()).toBeVisible();
    await expect(page.getByText(/ZOS PLANNER & MONITOR/i).first()).toBeVisible();
  });

  test('MIRACLE LAMP dossier page displays full sections and In Development badge', async ({ page }) => {
    await page.goto('/products/miracle-lamp');

    await expect(page.getByRole('heading', { name: /MIRACLE LAMP/i })).toBeVisible();
    await expect(page.getByText(/In Development/i).first()).toBeVisible();
    await expect(page.getByText(/AI-Powered Financial Decision Intelligence/i).first()).toBeVisible();
    await expect(page.getByText(/paper-trading\/testing/i).first()).toBeVisible();
  });
});
