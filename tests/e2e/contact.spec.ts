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
});
