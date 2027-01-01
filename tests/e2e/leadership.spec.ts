import { test, expect } from '@playwright/test';

const LEADERS = [
  'Jegatheeshwar S',
  'Angel Rubi A',
  'Thanunadhan K',
  'Mani Bharathi P',
  'Jai Surya S',
  'Sham Prathik T',
];

test.describe('Leadership & Governance', () => {
  test('publishes the confirmed leader names', async ({ page }) => {
    await page.goto('/about/leadership');

    for (const name of LEADERS) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    }
  });

  test('shows the complete supplied portraits inside framed, uncropped plates', async ({ page, isMobile }) => {
    await page.goto('/about/leadership');

    for (const name of ['Jegatheeshwar S', 'Angel Rubi A']) {
      const card = page
        .locator('article.glass-card')
        .filter({ has: page.getByRole('heading', { name, exact: true }) });
      const image = card.locator('img').first();
      await image.scrollIntoViewIfNeeded();
      await expect(image).toBeVisible();
      await expect(image).toHaveAttribute('alt', new RegExp(`^${name},`));

      await expect
        .poll(() =>
          card.evaluate((el) => {
            const img = el.querySelector('img');
            return img ? img.complete && img.naturalWidth > 0 : false;
          }),
        )
        .toBe(true);

      const metrics = await card.evaluate((el) => {
        const img = el.querySelector('img');
        const frame = el.querySelector<HTMLElement>('[data-leader-portrait-frame]');
        if (!img || !frame) return null;
        const frameRect = frame.getBoundingClientRect();
        const imageRect = img.getBoundingClientRect();
        return {
          fit: getComputedStyle(img).objectFit,
          borderWidth: parseFloat(getComputedStyle(frame).borderTopWidth) || 0,
          frameWidth: frameRect.width,
          frameHeight: frameRect.height,
          imageWidth: imageRect.width,
          imageHeight: imageRect.height,
        };
      });

      expect(metrics).not.toBeNull();
      if (!metrics) continue;
      expect(metrics.fit).toBe('contain');
      expect(metrics.borderWidth).toBeGreaterThanOrEqual(1);
      expect(metrics.imageWidth).toBeLessThanOrEqual(metrics.frameWidth + 1);
      expect(metrics.imageHeight).toBeLessThanOrEqual(metrics.frameHeight + 1);
      if (isMobile) {
        expect(metrics.imageWidth).toBeGreaterThan(250);
      }
    }
  });
});
