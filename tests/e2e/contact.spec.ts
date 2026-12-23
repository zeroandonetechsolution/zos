import { test, expect } from '@playwright/test';

test.describe('Contact & Enquiry Form', () => {
  test('contact page renders and validates required fields client-side', async ({ page }) => {
    await page.goto('/contact');

    await expect(page.getByRole('heading', { name: /Connect with ZERO & ONE|Contact/i }).first()).toBeVisible();

    const submitButton = page.getByRole('button', { name: /Submit Enquiry|Send/i });
    await expect(submitButton).toBeVisible();

    // Submit empty form to trigger validation errors
    await submitButton.click();

    // Should stay on /contact and show validation feedback
    await expect(page).toHaveURL(/\/contact/);
    const validationMessages = page.locator('text=/required|invalid|must be|at least/i');
    await expect(validationMessages.first()).toBeVisible();
  });

  test('contact page displays the official company contact channels and social links', async ({ page }) => {
    await page.goto('/contact');

    const main = page.locator('#main-content');
    await expect(main.getByRole('link', { name: 'info@zeroandonetechsolution.com' })).toHaveAttribute(
      'href',
      'mailto:info@zeroandonetechsolution.com',
    );
    await expect(main.getByRole('link', { name: '+91 9514518197' })).toHaveAttribute(
      'href',
      'tel:+919514518197',
    );
    await expect(main.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/zos_itwing/',
    );
    await expect(main.getByRole('link', { name: 'YouTube' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/@zos_itwing',
    );
    await expect(main.getByRole('link', { name: 'X (Twitter)' })).toHaveAttribute(
      'href',
      'https://x.com/zos_itwing',
    );

    const footer = page.locator('footer');
    await expect(footer.getByRole('link', { name: 'info@zeroandonetechsolution.com' })).toHaveAttribute(
      'href',
      'mailto:info@zeroandonetechsolution.com',
    );
    await expect(footer.getByRole('link', { name: '+91 9514518197' })).toHaveAttribute(
      'href',
      'tel:+919514518197',
    );
    await expect(footer.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/zos_itwing/',
    );
  });
});
