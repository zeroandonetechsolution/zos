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

  test('contact and donation panels pair the 3/4 form with a full-height 1/4 visual', async ({ page, isMobile }) => {
    const cases = [
      {
        route: '/contact',
        alt: 'Antique-gold armillary signal sphere on a brass pedestal inside a star-filled observatory arch.',
      },
      {
        route: '/donate',
        alt: 'A cupped golden hand offering a luminous sapling and seed beneath a radiant sun inside a star-filled arch.',
      },
    ];

    for (const item of cases) {
      await page.goto(item.route);
      const card = page.locator('div.glass-card').first();
      const image = card.locator('img').first();
      await expect(image).toHaveAttribute('alt', item.alt);
      await expect(image).toBeVisible();

      const metrics = await card.evaluate((el) => {
        const img = el.querySelector('img');
        if (!img) return null;
        const cardRect = el.getBoundingClientRect();
        const imageRect = img.getBoundingClientRect();
        return {
          cardWidth: cardRect.width,
          cardHeight: cardRect.height,
          imageWidth: imageRect.width,
          imageHeight: imageRect.height,
          fit: getComputedStyle(img).objectFit,
        };
      });

      expect(metrics).not.toBeNull();
      if (!metrics) continue;
      expect(metrics.fit).toBe('cover');

      if (item.route === '/donate') {
        await expect(card).not.toContainText('Independent Long-Horizon Innovation.');
        await expect(card).not.toContainText('proprietary software, artificial intelligence');
        await expect(
          page.getByRole('heading', { name: 'Independent Long-Horizon Innovation.' }),
        ).toBeVisible();
      }

      if (isMobile) {
        expect(metrics.imageWidth / metrics.cardWidth).toBeGreaterThan(0.95);
      } else {
        const widthShare = metrics.imageWidth / metrics.cardWidth;
        expect(widthShare).toBeGreaterThan(0.23);
        expect(widthShare).toBeLessThan(0.27);
        expect(metrics.imageHeight / metrics.cardHeight).toBeGreaterThan(0.95);
      }
    }

    if (!isMobile) {
      await page.setViewportSize({ width: 960, height: 1080 });
      await page.goto('/donate');
      const halfScreen = await page.locator('div.glass-card').first().evaluate((el) => {
        const img = el.querySelector('img');
        if (!img) return null;
        const cardRect = el.getBoundingClientRect();
        const imageRect = img.getBoundingClientRect();
        return {
          widthShare: imageRect.width / cardRect.width,
          heightShare: imageRect.height / cardRect.height,
          fit: getComputedStyle(img).objectFit,
        };
      });
      expect(halfScreen).not.toBeNull();
      expect(halfScreen?.fit).toBe('cover');
      expect(halfScreen?.widthShare ?? 0).toBeGreaterThan(0.23);
      expect(halfScreen?.widthShare ?? 1).toBeLessThan(0.27);
      expect(halfScreen?.heightShare ?? 0).toBeGreaterThan(0.95);
    }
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
