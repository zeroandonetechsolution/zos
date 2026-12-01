import { test, expect } from '@playwright/test';

test.describe('Newsroom, Insights & Control Center', () => {
  test('newsroom renders featured dispatch, filters, and detail page', async ({ page }) => {
    await page.goto('/newsroom');
    await expect(
      page.getByRole('heading', { name: /Corporate Announcements/i }),
    ).toBeVisible();

    const tabs = page.getByRole('tab');
    await expect(tabs.first()).toBeVisible();
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await tabs.first().click();

    await page
      .getByRole('link', { name: /ZERO & ONE Launches Unified Corporate Digital Platform/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/newsroom\/zero-and-one-launches-corporate-digital-platform/);
    await expect(page.getByRole('button', { name: /Copy Link/i })).toBeVisible();
  });

  test('insights renders featured essay, category tabs, and detail page', async ({ page }) => {
    await page.goto('/insights');
    await expect(
      page.getByRole('heading', { name: /Engineering & Architecture Perspectives/i }),
    ).toBeVisible();

    const tabs = page.getByRole('tab');
    await expect(tabs.first()).toBeVisible();
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await tabs.first().click();

    await page
      .getByRole('link', { name: /Why We Build From Zero/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/insights\/why-we-build-from-zero/);
    await expect(page.getByRole('button', { name: /Copy Link/i })).toBeVisible();
  });

  test('control-center renders authorized login gate when unauthenticated', async ({ page }) => {
    await page.goto('/control-center');
    await expect(
      page.getByRole('heading', { name: /ZERO & ONE Control Center/i }),
    ).toBeVisible();
    await expect(page.locator('#cc-email')).toBeVisible();
    await expect(page.locator('#cc-password')).toBeVisible();
  });
});
