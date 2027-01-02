import { test, expect } from '@playwright/test';

const LEADER_PROFILES = [
  { name: 'Jegatheeshwar S', role: 'Founder, Chief Executive Officer & Chairman' },
  { name: 'Hema Sri M', role: 'Co-Founder, Chief Financial Officer & Vice Chairman' },
  { name: 'Angel Rubi A', role: 'Managing Director' },
  { name: 'Thanunadhan K', role: 'Executive Director' },
  { name: 'Mani Bharthi P', role: 'Chief Strategy Officer & Non-Executive Director' },
  { name: 'Jai Surya S', role: 'Chief Technical Officer & Independent Director' },
  { name: 'Sham Prathik T', role: 'Chief Operating Officer & Director – Operations' },
];

const LEADERS = LEADER_PROFILES.map((leader) => leader.name);

const PORTRAIT_LEADERS = [
  'Jegatheeshwar S',
  'Hema Sri M',
  'Angel Rubi A',
  'Thanunadhan K',
  'Mani Bharthi P',
];

test.describe('Leadership & Governance', () => {
  test('publishes the confirmed leader names and proposed designations', async ({ page }) => {
    await page.goto('/about/leadership');

    for (const { name } of LEADER_PROFILES) {
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    }

    await expect(page.locator('article.glass-card h2')).toHaveText(LEADERS);

    for (const { name, role } of LEADER_PROFILES) {
      const card = page
        .locator('article.glass-card')
        .filter({ has: page.getByRole('heading', { name, exact: true }) });
      await expect(card.locator('[data-leader-role]')).toHaveText(role);
      await expect(card.getByText(/Governance note:/)).toContainText(
        /founder-provided proposed designation/i,
      );

      const roleStyle = await card.locator('[data-leader-role]').evaluate((el) => {
        const computed = getComputedStyle(el);
        return {
          fontWeight: Number.parseInt(computed.fontWeight, 10),
          fontSize: Number.parseFloat(computed.fontSize),
          fontFamily: computed.fontFamily,
        };
      });
      expect(roleStyle.fontWeight).toBeGreaterThanOrEqual(700);
      expect(roleStyle.fontSize).toBeGreaterThanOrEqual(15);
      expect(roleStyle.fontFamily).toContain('Cormorant Garamond');
      expect(roleStyle.fontFamily.toLowerCase()).not.toContain('plex');
    }
  });

  test('keeps portrait plates aligned and designations on one line from tablet to widescreen', async ({
    browser,
  }) => {
    for (const width of [768, 960, 1440, 1920]) {
      const context = await browser.newContext({ viewport: { width, height: 1000 } });
      const page = await context.newPage();
      await page.goto('/about/leadership');

      const cards = page.locator('article.glass-card');
      await expect(cards).toHaveCount(7);

      for (let index = 0; index < 7; index += 1) {
        const metrics = await cards.nth(index).evaluate((el) => {
          const cardRect = el.getBoundingClientRect();
          const plateRect = el
            .querySelector('[data-leader-portrait-plate]')!
            .getBoundingClientRect();
          const role = el.querySelector<HTMLElement>('[data-leader-role]');
          if (!role) return null;
          const roleStyle = getComputedStyle(role);
          return {
            heightDifference: Math.abs(cardRect.height - plateRect.height),
            roleHeight: role.getBoundingClientRect().height,
            lineHeight: Number.parseFloat(roleStyle.lineHeight),
          };
        });

        expect(metrics, `card ${index + 1} at ${width}px`).not.toBeNull();
        if (!metrics) continue;
        expect(metrics.heightDifference, `card ${index + 1} at ${width}px`).toBeLessThanOrEqual(
          2.5,
        );
        expect(metrics.roleHeight, `role ${index + 1} at ${width}px`).toBeLessThanOrEqual(
          metrics.lineHeight * 1.25,
        );
      }

      await context.close();
    }
  });

  test('shows founder-provided slogans at every viewport and keeps the brand motto for others', async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const expectedSlogans: Record<
      number,
      { quote: string; attribution: string }
    > = {
      0: {
        quote: 'My Enemies Are Many, My Equals Are None.',
        attribution: 'Napoleon Bonaparte - Jegatheeshwar S',
      },
      1: {
        quote: 'Hustle Like a Queen, Rule Like a Boss.',
        attribution: '-Hema Sri',
      },
      3: {
        quote: 'Wisdom lies in discerning the true nature of things.',
        attribution: 'Thiruvalluvar - Thanunadhan K',
      },
      4: {
        quote:
          'Beloved, let us love one another, for love is from God, and whoever loves has been born of God and knows God.',
        attribution: 'John 4:7 - Mani Bharthi P',
      },
    };
    const fallbackIndices = [2, 5, 6];

    for (const width of [390, 768, 960, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto('/about/leadership');

      const cards = page.locator('article.glass-card');
      for (const [index, expected] of Object.entries(expectedSlogans)) {
        const quote = cards.nth(Number(index)).locator('[data-leader-slogan-quote]');
        const attribution = cards
          .nth(Number(index))
          .locator('[data-leader-slogan-attribution]');
        await expect(quote, `quote ${Number(index) + 1} at ${width}px`).toBeVisible();
        await expect(quote).toHaveText(expected.quote);
        await expect(attribution).toBeVisible();
        await expect(attribution).toHaveText(expected.attribution);
      }

      for (const index of fallbackIndices) {
        await expect(cards.nth(index).locator('[data-leader-slogan-quote]')).toHaveText(
          'Build From Zero, Powered By Innovation.',
        );
        await expect(cards.nth(index).locator('[data-leader-slogan-attribution]')).toHaveText(
          'ZERO & ONE · Multi-Product Technology Company',
        );
      }

      const sloganTypography = await cards.nth(0).evaluate((el) => {
        const quote = el.querySelector<HTMLElement>('[data-leader-slogan-quote]');
        const attribution = el.querySelector<HTMLElement>(
          '[data-leader-slogan-attribution]',
        );
        if (!quote || !attribution) return null;
        return {
          quoteSize: Number.parseFloat(getComputedStyle(quote).fontSize),
          attributionSize: Number.parseFloat(getComputedStyle(attribution).fontSize),
        };
      });
      expect(sloganTypography, `slogan typography at ${width}px`).not.toBeNull();
      if (!sloganTypography) continue;
      expect(sloganTypography.quoteSize).toBeGreaterThanOrEqual(width >= 1024 ? 24 : 18);
      expect(sloganTypography.attributionSize).toBeGreaterThanOrEqual(
        width >= 1024 ? 12 : 10,
      );
    }

    await context.close();
  });

    test('fills every full-bleed portrait plate with the supplied portrait', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/about/leadership');

    await expect(page.locator('article.glass-card img')).toHaveCount(PORTRAIT_LEADERS.length);

    for (const name of PORTRAIT_LEADERS) {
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
        const plate = el.querySelector<HTMLElement>('[data-leader-portrait-plate]');
        if (!img || !plate) return null;
        const plateRect = plate.getBoundingClientRect();
        const imageRect = img.getBoundingClientRect();
        return {
          fit: getComputedStyle(img).objectFit,
          plateWidth: plateRect.width,
          plateHeight: plateRect.height,
          imageWidth: imageRect.width,
          imageHeight: imageRect.height,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
        };
      });

      expect(metrics).not.toBeNull();
      if (!metrics) continue;
      expect(metrics.fit).toBe('cover');
      expect(metrics.imageWidth).toBeGreaterThanOrEqual(metrics.plateWidth - 1);
      expect(metrics.imageHeight).toBeGreaterThanOrEqual(metrics.plateHeight - 1);
      expect(metrics.naturalHeight).toBeGreaterThan(metrics.naturalWidth);
      expect(metrics.plateHeight).toBeGreaterThan(metrics.plateWidth);
      if (isMobile) {
        expect(metrics.plateWidth).toBeGreaterThan(280);
        expect(metrics.imageHeight).toBeGreaterThan(400);
      }
    }
  });

  test('keeps every profile visible without hiding content behind reveal states', async ({
    page,
  }) => {
    await page.goto('/about/leadership');

    for (const name of LEADERS) {
      const card = page
        .locator('article.glass-card')
        .filter({ has: page.getByRole('heading', { name, exact: true }) });
      await card.scrollIntoViewIfNeeded();
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();

      const hiddenState = () =>
        card.evaluate((el) => {
          let node: Element | null = el;
          while (node) {
            const style = getComputedStyle(node);
            if (
              style.display === 'none' ||
              style.visibility === 'hidden' ||
              Number.parseFloat(style.opacity) < 0.99
            ) {
              return {
                tag: node.tagName,
                className: node.className,
                opacity: style.opacity,
                visibility: style.visibility,
                display: style.display,
              };
            }
            node = node.parentElement;
          }
          return null;
        });
      await expect.poll(hiddenState, { timeout: 5_000 }).toBeNull();
    }
  });

  test('renders leadership content and portraits without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto('/about/leadership');

    for (const name of LEADERS) {
      const heading = page.getByRole('heading', { name, exact: true });
      await expect(heading).toBeAttached();
      const hiddenState = await heading.evaluate((el) => {
        let node: Element | null = el;
        while (node) {
          const style = getComputedStyle(node);
          if (
            style.display === 'none' ||
            style.visibility === 'hidden' ||
            Number.parseFloat(style.opacity) < 0.99
          ) {
            return { tag: node.tagName, opacity: style.opacity, visibility: style.visibility };
          }
          node = node.parentElement;
        }
        return null;
      });
      expect(hiddenState, name).toBeNull();
    }

    for (const name of PORTRAIT_LEADERS) {
      const card = page
        .locator('article.glass-card')
        .filter({ has: page.getByRole('heading', { name, exact: true }) });
      const image = card.locator('img').first();
      await expect(image).toHaveAttribute('alt', new RegExp(`^${name},`));
      const loaded = await image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
      expect(loaded, name).toBe(true);
    }

    await context.close();
  });
});
