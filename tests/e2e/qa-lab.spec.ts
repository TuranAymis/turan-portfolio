import { expect, test, type Page } from '@playwright/test';
import { open, trackErrors } from './helpers';

const main = (page: Page) => page.locator('#main-scroll');
const button = (page: Page, name: string | RegExp, exact = false) => main(page).getByRole('button', { name, exact });
const add = (page: Page, product: string) => button(page, `Add to cart: ${product}`).click();
const remove = (page: Page, product: string) => button(page, `Remove: ${product}`).click();
const total = (page: Page) => main(page).getByTestId('lab-total');
const status = (page: Page) => main(page).getByTestId('lab-report-status');
const hint = (page: Page) => main(page).getByTestId('lab-hint');
const findings = (page: Page) => main(page).locator('[data-finding]');

async function report(page: Page, rule: string) {
  await main(page).getByRole('radio', { name: rule }).check();
  await button(page, 'Report', true).click();
}

/** The panel is always on screen on desktop; on a phone it opens from the top button. */
async function openPanel(page: Page) {
  const panel = page.locator('aside:visible').filter({ has: page.getByTestId('profile-name') });
  if ((await panel.count()) === 0) await page.getByRole('button', { name: 'Open profile' }).click();
  await expect(panel).toBeVisible();
  return panel;
}

test('all four bugs are created, reported and kept after a refresh', async ({ page }) => {
  const errors = trackErrors(page);
  await open(page, '/qa-lab');
  await expect(main(page).getByText('Demo store, no real sales')).toBeVisible();
  await expect(total(page)).toHaveText('0 TL');
  await expect(button(page, /YENIYIL10/)).toBeDisabled();

  await button(page, 'Store rules').click();
  await expect(main(page).getByText('An expired coupon is not accepted.')).toBeVisible();

  await expect(button(page, 'Add to cart: Mouse')).toHaveAccessibleDescription('Sold out');
  await add(page, 'Mouse');
  await expect(total(page)).toHaveText('300 TL');
  await report(page, 'stock check');
  await expect(status(page)).toHaveText('Added to the report: stock check');
  await remove(page, 'Mouse');
  await expect(status(page)).toBeEmpty();

  await add(page, 'Keyboard');
  await button(page, /ESKI20/).click();
  await expect(total(page)).toHaveText('520 TL');
  await report(page, 'coupon expiry');

  await button(page, /YENIYIL10/).click();
  await expect(button(page, /ESKI20/)).toHaveAttribute('aria-pressed', 'false');
  await expect(total(page)).toHaveText('585 TL');
  await report(page, 'discount calculation');

  await add(page, 'Headphones');
  await remove(page, 'Keyboard');
  await expect(total(page)).toHaveText('405 TL');
  await report(page, 'minimum cart total');
  await expect(hint(page)).toHaveText('You found all four bugs.');
  await expect(button(page, 'Hint')).toHaveCount(0);

  await button(page, 'Run Test Suite').click();

  const expectSaved = async () => {
    await expect(findings(page)).toHaveCount(4);
    for (const [rule, cart, expected, shown] of [
      ['stock', 'Mouse', 'Mouse cannot be added, total 0 TL', 'Mouse added, total 300 TL'],
      ['expiry', 'Keyboard + ESKI20', 'coupon rejected, total 650 TL', 'coupon accepted, total 520 TL'],
      ['discount', 'Keyboard + YENIYIL10', 'coupon accepted, total 590 TL', 'coupon accepted, total 585 TL'],
      ['minimum', 'Headphones + YENIYIL10', 'coupon rejected, total 450 TL', 'coupon accepted, total 405 TL'],
    ] as const) {
      await expect(main(page).locator(`[data-finding="${rule}"] dd`)).toHaveText([cart, expected, shown]);
    }
    await expect(main(page).getByTestId('lab-test-results').getByRole('listitem')).toHaveText([
      'PASS in-stock product is added to the cart',
      'PASS total without a coupon is correct',
      'PASS valid coupon is accepted',
      'FAIL sold-out product cannot be added',
      'FAIL expired coupon is rejected',
      'FAIL coupon is rejected below 500 TL',
      '3 passed, 3 failed',
      'Out of scope: discount calculation',
    ]);
  };
  await expectSaved();
  await page.reload();
  await expectSaved();

  const panel = await openPanel(page);
  for (const task of ['read_rules', 'find_first_bug', 'run_tests']) {
    await expect(panel.locator(`[data-task="${task}"]`)).toContainText('Done:');
  }
  expect(errors).toEqual([]);
});

test('a wrong report and a repeated report do not change the findings', async ({ page }) => {
  await open(page, '/qa-lab');
  await expect(button(page, 'Report', true)).toBeDisabled();
  await add(page, 'Mouse');
  await report(page, 'stock check');
  await button(page, 'Report', true).click();
  await expect(status(page)).toHaveText('Already in the report: stock check');
  await expect(findings(page)).toHaveCount(1);

  await remove(page, 'Mouse');
  await add(page, 'Keyboard');
  await report(page, 'discount calculation');
  await expect(status(page)).toHaveText('Try another cart');
  await expect(findings(page)).toHaveCount(1);
});

test('a mixed cart says why a rule is not counted while the sold-out product is in it', async ({ page }) => {
  await open(page, '/qa-lab');
  await add(page, 'Headphones');
  await add(page, 'Mouse');
  await button(page, /YENIYIL10/).click();
  await report(page, 'stock check');
  await expect(findings(page)).toHaveCount(1);

  await report(page, 'minimum cart total');
  await expect(status(page)).toHaveText(
    'The sold-out product lifts the subtotal above the minimum. Remove it and try again',
  );
  await expect(findings(page)).toHaveCount(1);

  await remove(page, 'Mouse');
  await button(page, 'Report', true).click();
  await expect(findings(page)).toHaveCount(2);
});

test('one cart can hold three bugs, each reported on its own', async ({ page }) => {
  await open(page, '/qa-lab');
  await add(page, 'Headphones');
  await button(page, /ESKI20/).click();
  await expect(total(page)).toHaveText('360 TL');
  let count = 0;
  for (const rule of ['coupon expiry', 'minimum cart total', 'discount calculation']) {
    await report(page, rule);
    await expect(findings(page)).toHaveCount(++count);
  }
  await remove(page, 'Headphones');
  await expect(total(page)).toHaveText('0 TL');
  await expect(button(page, /ESKI20/)).toBeDisabled();
  await expect(button(page, /ESKI20/)).toHaveAttribute('aria-pressed', 'false');
});

test('a reset closes the store rules with their task, and opening them again finishes it', async ({ page, isMobile }) => {
  await open(page, '/qa-lab');
  const rules = button(page, 'Store rules');
  /** Reads the panel, then closes it again on a phone, where it covers the page. */
  const expectTask = async (state: 'Done:' | 'Not done:') => {
    const panel = await openPanel(page);
    await expect(panel.locator('[data-task="read_rules"]')).toContainText(state);
    if (isMobile) await page.keyboard.press('Escape');
  };

  await rules.click();
  await expectTask('Done:');

  await (await openPanel(page)).getByRole('button', { name: 'Reset progress' }).click();
  if (isMobile) await page.keyboard.press('Escape');
  await expect(rules).toHaveAttribute('aria-expanded', 'false');
  await expectTask('Not done:');

  await rules.click();
  await expect(rules).toHaveAttribute('aria-expanded', 'true');
  await expectTask('Done:');
});

test('a hint points only to a bug that is not found yet', async ({ page }) => {
  await open(page, '/qa-lab');
  await button(page, 'Hint').click();
  await expect(hint(page)).toContainText('Look at the label on each product');
  await add(page, 'Mouse');
  await report(page, 'stock check');
  await expect(hint(page)).toBeEmpty();
  for (const text of ['Read the note next to each coupon', 'on a small cart and on a big one', 'by hand', 'Read the note']) {
    await button(page, 'Hint').click();
    await expect(hint(page)).toContainText(text);
  }
});

test('a bug is found and reported with the keyboard only', async ({ page }) => {
  await open(page, '/qa-lab');
  const tabTo = async (name: string | RegExp, role: 'button' | 'radio' = 'button') => {
    const target = main(page).getByRole(role, { name, exact: name === 'Report' });
    for (let i = 0; i < 40; i++) {
      if (await target.evaluate((element) => element === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(target).toBeFocused();
    // Nothing (the open terminal included) may cover the focused control.
    await expect
      .poll(() =>
        target.evaluate((element) => {
          const box = element.getBoundingClientRect();
          const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          return element.contains(top) || !!top?.contains(element);
        }),
      )
      .toBe(true);
  };

  await button(page, 'Store rules').focus();
  await page.keyboard.press('Enter');
  await tabTo('Add to cart: Headphones');
  await page.keyboard.press('Enter');
  await tabTo(/YENIYIL10/);
  await page.keyboard.press('Space');
  await expect(total(page)).toHaveText('405 TL');
  await tabTo('stock check', 'radio');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await tabTo('Report');
  await page.keyboard.press('Enter');
  await expect(status(page)).toHaveText('Added to the report: minimum cart total');
  await tabTo('Run Test Suite');
  await page.keyboard.press('Enter');
  await expect(main(page).getByTestId('lab-test-results')).toContainText('3 passed, 3 failed');
  await expect(button(page, 'Run Test Suite')).toBeFocused();
});

test('the page fits a 360 px phone in Turkish, with a full cart and all findings', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => {
    const cart = { productIds: ['headphones', 'keyboard', 'mouse'], couponCode: 'YENIYIL10' };
    const findings = ['stock', 'expiry', 'minimum', 'discount'].map((rule) => ({ rule, severity: null, cart }));
    window.localStorage.setItem('qa-lab-progress', JSON.stringify({ version: 1, findings }));
  });
  await open(page, '/qa-lab');
  await page.locator('select:visible').first().selectOption('tr');
  await expect(main(page).getByText('Deneme mağazası, gerçek satış yok')).toBeVisible();
  await button(page, 'Mağaza kuralları').click();
  for (const product of ['Kulaklık', 'Klavye', 'Mouse']) await button(page, `Sepete ekle: ${product}`).click();
  await button(page, /YENIYIL10/).click();
  await button(page, 'Testleri Çalıştır').click();
  await expect(findings(page)).toHaveCount(4);
  await main(page).getByRole('textbox', { name: 'Neden (isteğe bağlı)' }).fill('ş'.repeat(300));
  for (const select of await main(page).getByRole('combobox', { name: /^Önem/ }).all()) await select.selectOption('critical');
  await button(page, 'Yayınla').click();
  await expect(main(page).getByTestId('lab-live-news')).toBeVisible();
  await button(page, 'Raporu gör').click();
  await expect(main(page).getByTestId('lab-report')).toContainText('ş'.repeat(300));
  await expect(main(page).getByText('e-postada kısa hali var')).toBeVisible();
  expect(await main(page).evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
});

test.describe('ways in', () => {
  test('home card, and the CV button next to it', async ({ page }) => {
    await open(page, '/');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: 'Download CV' }).locator('visible=true').click(),
    ]);
    expect(download.suggestedFilename()).toBe('resume.pdf');
    await main(page).getByRole('link', { name: /Make the release call, 3 minutes/ }).click();
    await expect(page).toHaveURL(/\/qa-lab$/);
  });

  test('left menu', async ({ page, isMobile }) => {
    await open(page, '/');
    if (isMobile) await page.locator('button:has(svg.lucide-menu)').click();
    await page.locator('a[href="/qa-lab"]:visible', { hasText: 'qa_lab' }).click();
    await expect(page).toHaveURL(/\/qa-lab$/);
  });

  test('terminal', async ({ page }) => {
    await open(page, '/');
    const terminal = page.getByPlaceholder("Type 'help' for commands...");
    await terminal.fill('goto qa-lab');
    await terminal.press('Enter');
    await expect(page).toHaveURL(/\/qa-lab$/);
  });

  test('command palette', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('Control+k');
    await page.getByText('Open QA Lab').click();
    await expect(page).toHaveURL(/\/qa-lab$/);
  });
});

test('running the tests again is announced, also after a refresh and in Turkish', async ({ page }) => {
  await open(page, '/qa-lab');
  const rerun = main(page).getByTestId('lab-test-rerun');
  await expect(rerun).toHaveAttribute('role', 'status');
  await expect(rerun).toBeEmpty();

  await button(page, 'Run Test Suite').click();
  await expect(main(page).getByTestId('lab-test-results')).toContainText('3 passed, 3 failed');
  await expect(rerun).toBeEmpty();
  await button(page, 'Run Test Suite').click();
  await expect(rerun).toBeVisible();
  await expect(rerun).toHaveText('Tests ran again (reruns: 1).');
  await button(page, 'Run Test Suite').click();
  await expect(rerun).toHaveText('Tests ran again (reruns: 2).');

  // The results are saved, so the first run after a refresh is a rerun too.
  await page.reload();
  await expect(main(page).getByTestId('lab-test-results')).toContainText('3 passed, 3 failed');
  await expect(rerun).toBeEmpty();
  await button(page, 'Run Test Suite').click();
  await expect(rerun).toHaveText('Tests ran again (reruns: 1).');

  await page.locator('select:visible').first().selectOption('tr');
  await expect(rerun).toHaveText('Testler yeniden çalıştırıldı (tekrar: 1).');
});
