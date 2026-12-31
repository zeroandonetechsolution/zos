import { test, expect, type Page } from '@playwright/test';

const PDF_PATH = '/downloads/the-zero-and-one-gazette-vol1-no01.pdf';

async function gotoGazette(page: Page) {
  const response = await page.goto('/newsletter');
  expect(response?.status()).toBe(200);
  await expect(page.locator('.gz-layer-base .gz-sheet')).toBeVisible();
  // Wait for hydration so the first interaction is handled by React.
  await page.waitForLoadState('networkidle');
}

function activeSheet(page: Page) {
  return page.locator('.gz-layer-base .gz-sheet');
}

async function waitForTurn(page: Page) {
  await expect(page.locator('.gz-stage')).not.toHaveClass(/gz-stage-flipping/);
}

async function swipe(page: Page, direction: 'left' | 'right') {
  await page.evaluate((dir) => {
    const stage = document.querySelector<HTMLElement>('.gz-stage');
    if (!stage) throw new Error('Reader stage not found');
    const midY = Math.min(420, window.innerHeight * 0.5);
    const startX = dir === 'left' ? 340 : 70;
    const endX = dir === 'left' ? 80 : 330;
    const id = Date.now();
    const start = new Touch({
      identifier: id,
      target: stage,
      clientX: startX,
      clientY: midY,
    });
    const end = new Touch({
      identifier: id,
      target: stage,
      clientX: endX,
      clientY: midY,
    });
    stage.dispatchEvent(
      new TouchEvent('touchstart', {
        bubbles: true,
        cancelable: true,
        touches: [start],
        targetTouches: [start],
        changedTouches: [start],
      }),
    );
    stage.dispatchEvent(
      new TouchEvent('touchend', {
        bubbles: true,
        cancelable: true,
        touches: [],
        targetTouches: [],
        changedTouches: [end],
      }),
    );
  }, direction);
}

test.describe('The Zero & One Gazette newsletter', () => {
  test('renders the ten-page reader with noindex metadata, PDF, and print stack', async ({
    page,
  }) => {
    const response = await page.goto('/newsletter');
    expect(response?.status()).toBe(200);
    expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');

    await expect(page).toHaveTitle(/The Zero & One Gazette/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/,
    );
    await expect(page.locator('.gz-layer-base .gz-masthead-word')).toHaveText('Gazette');
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /Front Page/);
    await expect(
      page.locator('.gz-layer-base .gz-page-foot-legal'),
    ).toHaveText('The Zero & One Gazette');
    await expect(page.locator('.gz-print-page').last()).toContainText(
      'Zero & One Tech Solution Pvt., Ltd.',
    );

    // All ten sheets exist in document order for the printed edition.
    await expect(page.locator('.gz-print-page')).toHaveCount(10);
    await expect(page.locator('.gz-print-stack')).toBeHidden();
    await expect(page.locator('.gz-toc-btn')).toHaveCount(10);

    const pdfLink = page.locator(`a[download][href="${PDF_PATH}"]`).first();
    await expect(pdfLink).toBeVisible();

    const pdf = await page.request.get(PDF_PATH);
    expect(pdf.ok()).toBeTruthy();
    expect(pdf.headers()['content-type']).toContain('application/pdf');
    expect((await pdf.body()).byteLength).toBeGreaterThan(1_000_000);
  });

  test('turns pages by keyboard, honors edge states, and jumps via contents', async ({
    page,
  }) => {
    await gotoGazette(page);

    // Arrow keys turn the sheet.
    await page.keyboard.press('ArrowRight');
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /The Institution/);
    await waitForTurn(page);

    await page.keyboard.press('ArrowRight');
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /Five Pillars/);
    await waitForTurn(page);

    // End jumps to the last sheet; forward controls are disabled there.
    await page.keyboard.press('End');
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /Do or Die/);
    await expect(page.locator('.gz-nav-next')).toBeDisabled();
    await expect(page.locator('.gz-arrow-next')).toBeDisabled();
    await expect(page.locator('.gz-nav-prev')).toBeEnabled();
    await waitForTurn(page);

    // Home returns to the cover; backward controls are disabled there.
    await page.keyboard.press('Home');
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /Front Page/);
    await expect(page.locator('.gz-nav-prev')).toBeDisabled();
    await expect(page.locator('.gz-arrow-prev')).toBeDisabled();
    await waitForTurn(page);

    // Contents rail/drawer jumps to a sheet and closes the dialog.
    await page.getByRole('button', { name: 'Open contents' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.gz-dialog-item')).toHaveCount(10);
    await dialog.getByRole('button', { name: /MIRACLE LAMP/ }).click();
    await expect(dialog).toBeHidden();
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /MIRACLE LAMP/);
    await expect(page.locator('.gz-toc-btn[aria-current="page"]')).toHaveAttribute(
      'aria-label',
      /MIRACLE LAMP/,
    );
    await expect(page.locator('.gz-dot[aria-current="page"]')).toHaveAttribute(
      'aria-label',
      /MIRACLE LAMP/,
    );
    await waitForTurn(page);

    // The last sheet cannot advance further.
    await page.keyboard.press('End');
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /Do or Die/);
    await expect(page.locator('.gz-nav-next')).toBeDisabled();
  });

  test('mobile supports swipe gestures, sticky pager, and contents drawer', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Touch layout is only active on mobile projects');
    await gotoGazette(page);
    await expect(page.locator('.gz-mobile-count')).toBeVisible();
    await expect(page.locator('.gz-controls')).toHaveCSS('position', 'sticky');

    await swipe(page, 'left');
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /The Institution/);

    await swipe(page, 'right');
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /Front Page/);

    // The mobile pager advances too.
    await page.locator('.gz-nav-next').click();
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /The Institution/);

    // Contents drawer opens as a dialog and navigates to the chosen sheet.
    await page.getByRole('button', { name: 'Open contents' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.gz-dialog-item')).toHaveCount(10);
    await dialog.getByRole('button', { name: /The Last Word/ }).click();
    await expect(dialog).toBeHidden();
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /Do or Die/);
    await expect(page.locator('.gz-nav-next')).toBeDisabled();

    // Escape closes the drawer.
    await page.getByRole('button', { name: 'Open contents' }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('desktop uses a 3D page turn and skips it for reduced motion', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop reading desk only');
    await gotoGazette(page);

    await page.locator('.gz-arrow-next').click();
    const ghost = page.locator('.gz-layer-ghost');
    await expect(ghost).toBeVisible();
    await expect(page.locator('.gz-stage')).toHaveClass(/gz-stage-flipping/);
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /The Institution/);

    const turnStyles = await ghost.evaluate((node) => {
      const turner = node.querySelector('.gz-turner');
      return {
        ghostAnimation: getComputedStyle(node).animationName,
        ghostTransformStyle: getComputedStyle(node).transformStyle,
        turnerTransformStyle: turner ? getComputedStyle(turner).transformStyle : '',
        faces: node.querySelectorAll('.gz-face').length,
      };
    });
    expect(turnStyles.ghostAnimation).toContain('gz-flip-next');
    expect(turnStyles.ghostTransformStyle).toBe('preserve-3d');
    expect(turnStyles.turnerTransformStyle).toBe('preserve-3d');
    expect(turnStyles.faces).toBe(2);

    await waitForTurn(page);
    await expect(page.locator('.gz-layer-ghost')).toHaveCount(0);

    // With reduced motion enabled, navigation occurs without a 3D turn.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gotoGazette(page);
    await page.locator('.gz-arrow-next').click();
    await expect(activeSheet(page)).toHaveAttribute('aria-label', /The Institution/);
    await expect(page.locator('.gz-layer-ghost')).toHaveCount(0);
    await expect(page.locator('.gz-stage')).not.toHaveClass(/gz-stage-flipping/);
  });

  test('print media exposes exactly ten letter-landscape sheets', async ({ page }) => {
    await gotoGazette(page);
    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('.gz-screen')).toBeHidden();
    await expect(page.locator('.gz-print-stack')).toBeVisible();
    const sheets = page.locator('.gz-print-page .gz-sheet');
    await expect(sheets).toHaveCount(10);
    await expect(sheets.first()).toHaveAttribute('aria-label', /Front Page/);
    await expect(sheets.last()).toHaveAttribute('aria-label', /Do or Die/);

    const box = await sheets.first().boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.width)).toBe(1056);
    expect(Math.round(box!.height)).toBe(816);
  });

  test('newsroom links to the gazette', async ({ page }) => {
    await page.goto('/newsroom');
    const gazetteLink = page
      .getByRole('link', { name: /The Gazette/i })
      .first();
    await expect(gazetteLink).toHaveAttribute('href', '/newsletter');
    await gazetteLink.click();
    await expect(page).toHaveURL(/\/newsletter$/);
    await expect(page.locator('.gz-layer-base .gz-masthead-word')).toHaveText('Gazette');
  });
});
