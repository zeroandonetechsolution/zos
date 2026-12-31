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
      .getByRole('link', { name: /About the ZERO & ONE Corporate Website/i })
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

  test('control-center redirects unauthenticated users to ZOS login', async ({ page }) => {
    await page.goto('/control-center');
    await expect(page).toHaveURL(/\/zos\/login/);
    await expect(page.getByRole('heading', { name: /ZOS Studio/i })).toBeVisible();
    await expect(page.getByLabel(/Username/i)).toBeVisible();
    await expect(page.getByLabel(/Password/i)).toBeVisible();
  });

  test('donate page is reachable from footer and renders amounts, form, and disclosure', async ({ page, isMobile }) => {
    await page.goto('/');
    await page.locator('footer').getByRole('link', { name: /Donate/i }).click();
    await expect(page).toHaveURL(/\/donate/);
    await expect(
      page.getByRole('heading', { name: /BE PART OF WHAT WE BUILD/i }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: '₹100', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '₹250', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '₹500', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '₹1,000', exact: true })).toBeVisible();
    await expect(page.getByText(/not a registered charity/i)).toBeVisible();
  });

  test('header has logo and primary navigation', async ({ page, isMobile }) => {
    await page.goto('/');
    const logo = page.locator('header').locator('img[alt*="ZERO & ONE"]').first();
    await expect(logo).toBeVisible();
    const nav = page.getByRole('navigation', { name: /Primary Navigation/i });
    await expect(nav).toBeVisible();

    if (isMobile) {
      await page.getByRole('button', { name: /Open navigation menu/i }).click();
      await page.getByRole('button', { name: /Toggle Corporate submenu/i }).click();
      await expect(
        page.getByRole('navigation', { name: /Mobile Navigation/i }).getByRole('link', { name: 'Company Profile', exact: true }),
      ).toBeVisible();
      await page.getByRole('button', { name: /Toggle Connect submenu/i }).click();
      await expect(
        page.getByRole('navigation', { name: /Mobile Navigation/i }).getByRole('link', { name: 'Contact', exact: true }),
      ).toBeVisible();
      await page.getByRole('button', { name: /Toggle Insights submenu/i }).click();
      await expect(
        page.getByRole('navigation', { name: /Mobile Navigation/i }).getByRole('link', { name: /Company Announcements/i }),
      ).toBeVisible();
    } else {
      const nav = page.getByRole('navigation', { name: /Primary Navigation/i });
      await nav.getByRole('link', { name: 'Corporate', exact: true }).hover();
      await expect(nav.getByRole('link', { name: /Company Profile/i })).toBeVisible();
      await nav.getByRole('link', { name: 'Insights', exact: true }).hover();
      await expect(nav.getByRole('link', { name: /Company Announcements/i })).toBeVisible();
    }
  });
});
