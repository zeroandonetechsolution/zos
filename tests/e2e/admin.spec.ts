import { test, expect } from '@playwright/test';

test.describe('CMS Studio & Admin Routing', () => {
  test('/admin redirects to /cms-studio', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/cms-studio/);
  });

  test('/cms-studio renders Payload CMS Studio login or dashboard', async ({ page }) => {
    const response = await page.goto('/cms-studio');
    expect(response?.status()).toBeLessThan(500);
    await expect(page).toHaveURL(/\/cms-studio/);
  });
});
