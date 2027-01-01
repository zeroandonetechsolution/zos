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
        const panel = el.querySelector<HTMLElement>('[data-editorial-visual]');
        const frame = el.querySelector<HTMLElement>('[data-editorial-visual-frame]');
        if (!img || !panel || !frame) return null;
        const cardRect = el.getBoundingClientRect();
        const panelRect = panel.getBoundingClientRect();
        const frameRect = frame.getBoundingClientRect();
        const frameStyle = getComputedStyle(frame);
        return {
          cardWidth: cardRect.width,
          cardHeight: cardRect.height,
          panelWidth: panelRect.width,
          panelHeight: panelRect.height,
          frameWidth: frameRect.width,
          frameHeight: frameRect.height,
          frameInsetLeft: frameRect.left - panelRect.left,
          frameInsetTop: frameRect.top - panelRect.top,
          borderWidth: parseFloat(frameStyle.borderTopWidth) || 0,
          fit: getComputedStyle(img).objectFit,
        };
      });

      expect(metrics).not.toBeNull();
      if (!metrics) continue;
      expect(metrics.fit).toBe('cover');
      expect(metrics.borderWidth).toBeGreaterThanOrEqual(1);
      expect(metrics.frameInsetLeft).toBeGreaterThanOrEqual(8);
      expect(metrics.frameInsetTop).toBeGreaterThanOrEqual(8);
      expect(metrics.frameWidth).toBeLessThan(metrics.panelWidth);
      expect(metrics.frameHeight).toBeLessThan(metrics.panelHeight);

      if (item.route === '/donate') {
        await expect(card).not.toContainText('Independent Long-Horizon Innovation.');
        await expect(card).not.toContainText('proprietary software, artificial intelligence');
        await expect(
          page.getByRole('heading', { name: 'Independent Long-Horizon Innovation.' }),
        ).toBeVisible();
      }

      if (isMobile) {
        expect(metrics.panelWidth / metrics.cardWidth).toBeGreaterThan(0.95);
      } else {
        const widthShare = metrics.panelWidth / metrics.cardWidth;
        expect(widthShare).toBeGreaterThan(0.23);
        expect(widthShare).toBeLessThan(0.27);
        expect(metrics.panelHeight / metrics.cardHeight).toBeGreaterThan(0.95);
      }
    }

    if (!isMobile) {
      await page.setViewportSize({ width: 960, height: 1080 });
      await page.goto('/donate');
      const halfScreen = await page.locator('div.glass-card').first().evaluate((el) => {
        const img = el.querySelector('img');
        const panel = el.querySelector<HTMLElement>('[data-editorial-visual]');
        const frame = el.querySelector<HTMLElement>('[data-editorial-visual-frame]');
        if (!img || !panel || !frame) return null;
        const cardRect = el.getBoundingClientRect();
        const panelRect = panel.getBoundingClientRect();
        const frameRect = frame.getBoundingClientRect();
        return {
          widthShare: panelRect.width / cardRect.width,
          heightShare: panelRect.height / cardRect.height,
          frameInset: frameRect.left - panelRect.left,
          borderWidth: parseFloat(getComputedStyle(frame).borderTopWidth) || 0,
          fit: getComputedStyle(img).objectFit,
        };
      });
      expect(halfScreen).not.toBeNull();
      expect(halfScreen?.fit).toBe('cover');
      expect(halfScreen?.borderWidth ?? 0).toBeGreaterThanOrEqual(1);
      expect(halfScreen?.frameInset ?? 0).toBeGreaterThanOrEqual(8);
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
