import { test, expect } from '@playwright/test';

function currentPath(page: { url: () => string }) {
  return new URL(page.url()).pathname;
}

test.describe('Root and About route separation', () => {
  test('root renders the Home page and does not redirect to /about', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    await expect(page.getByRole('heading', { level: 1, name: /Engineering the Intelligence for a Better Tomorrow/i })).toBeVisible();
    await expect(page.locator('[data-page-identity]')).toHaveAttribute('data-page-identity', 'universe');
    await expect(page).toHaveTitle('ZERO & ONE | Independent Multi-Product Technology Company');
    expect(currentPath(page)).toBe('/');
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(
      'https://www.zeroandonetechsolution.com',
    );
  });

  test('/about renders the About page independently of the root route', async ({ page }) => {
    const response = await page.goto('/about');
    expect(response?.status()).toBe(200);

    await expect(page.getByRole('heading', { level: 1, name: /An Independent Multi-Product Technology Company/i })).toBeVisible();
    await expect(page.locator('[data-page-identity]')).toHaveAttribute('data-page-identity', 'origin');
    await expect(page).toHaveTitle('About ZERO & ONE | Independent Multi-Product Technology Company');
    expect(currentPath(page)).toBe('/about');
    expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(
      'https://www.zeroandonetechsolution.com/about',
    );
  });

  test('Home navigation returns from About to the Home page', async ({ page, isMobile }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: /An Independent Multi-Product Technology Company/i })).toBeVisible();

    if (isMobile) {
      await page.getByRole('button', { name: /Open navigation menu/i }).click();
      await page.getByRole('navigation', { name: /Mobile Navigation/i }).getByRole('link', { name: 'Home', exact: true }).click();
    } else {
      await page.getByRole('navigation', { name: /Primary Navigation/i }).getByRole('link', { name: 'Home', exact: true }).click();
    }

    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('[data-page-identity]')).toHaveAttribute('data-page-identity', 'universe');
    await expect(page.getByRole('heading', { level: 1, name: /Engineering the Intelligence for a Better Tomorrow/i })).toBeVisible();
  });
});
