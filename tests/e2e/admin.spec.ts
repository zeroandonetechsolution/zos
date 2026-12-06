import { test, expect } from '@playwright/test';

test.describe('Legacy admin routes', () => {
  test('/admin is not a CMS entrypoint', async ({ page }) => {
    const response = await page.goto('/admin');
    expect(response?.status()).not.toBe(500);
    await expect(page).not.toHaveURL(/\/cms-studio/);
  });

  test('/cms-studio is removed', async ({ page }) => {
    const response = await page.goto('/cms-studio');
    expect(response?.status()).toBe(404);
  });
});
