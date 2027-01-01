import { expect, test, type Locator, type Page } from '@playwright/test';
import { CONTENT } from '../../data/content';
import { open, trackErrors } from './helpers';

const en = CONTENT.en.translations;
const tr = CONTENT.tr.translations;
const RULES = ['stock', 'expiry', 'minimum', 'discount'] as const;

// Every story starts with an empty browser and goes only through what a visitor can see.
const main = (page: Page) => page.locator('#main-scroll');
const button = (page: Page, name: string | RegExp) => main(page).getByRole('button', { name, exact: true });
const panelOf = (page: Page) => page.locator('aside:visible').filter({ has: page.getByTestId('profile-name') });
const taskCount = (page: Page) => panelOf(page).getByTestId('profile-task-count');
const cartItems = (page: Page) => main(page).getByTestId('lab-cart-items');
const releaseReport = (page: Page) => main(page).getByTestId('lab-report');
const savedRecord = (page: Page) => page.evaluate(() => window.localStorage.getItem('qa-lab-progress'));

async function openPanel(page: Page) {
  if ((await panelOf(page).count()) === 0) await page.getByRole('button', { name: /^(Open profile|Profili aç)$/ }).click();
  await expect(panelOf(page)).toBeVisible();
  return panelOf(page);
}

/** On desktop the panel is a part of the page and stays open. */
async function closePanel(page: Page, isMobile: boolean) {
  if (!isMobile) return;
  await page.keyboard.press('Escape');
  await expect(panelOf(page)).toHaveCount(0);
}

async function expectTaskCount(page: Page, isMobile: boolean, text: string) {
  await openPanel(page);
  await expect(taskCount(page)).toHaveText(text);
  await closePanel(page, isMobile);
}

/** The chosen language has to survive the refresh. */
async function reload(page: Page, language: 'en' | 'tr') {
  await page.reload();
  await expect(main(page)).toBeVisible();
  await expect(page.locator('select:visible').first()).toHaveValue(language);
}

async function goTo(page: Page, isMobile: boolean, path: string) {
  if (isMobile) await page.getByRole('button', { name: /^(Open menu|Menüyü aç)$/ }).click();
  await page.locator(`a[href="${path}"]:visible`).first().click();
  await expect(page).toHaveURL(new RegExp(`${path}$`));
}

/** The issue's data, in Turkish, with a refresh after every step that is saved. */
test('QA: four bugs, the decision and the report', async ({ page, isMobile }) => {
  test.slow();
  const errors = trackErrors(page);
  await open(page, '/');
  await page.locator('select:visible').first().selectOption('tr');

  let panel = await openPanel(page);
  await expect(panel.getByTestId('profile-name')).toHaveText('Misafir');
  await panel.getByLabel(tr.profileNameLabel).fill('Ayşe');
  await panel.locator('label', { hasText: /^QA$/ }).click();
  await panel.getByLabel(tr.profileSubRole).selectOption(tr.subRoles.automation);
  await closePanel(page, isMobile);
  await reload(page, 'tr');
  panel = await openPanel(page);
  await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');
  await expect(panel.getByTestId('profile-role')).toHaveText(`QA · ${tr.subRoles.automation}`);
  await expect(taskCount(page)).toHaveText('1/7 tamam');
  await closePanel(page, isMobile);

  await goTo(page, isMobile, '/qa-lab');
  await button(page, tr.labRulesTitle).click();
  for (const rule of RULES) await expect(main(page).getByText(tr.labRules[rule], { exact: true })).toBeVisible();
  await reload(page, 'tr');
  await expectTaskCount(page, isMobile, '2/7 tamam');

  // The cart is not saved, so each bug is made in a new one and survives the next refresh.
  const bugs = [
    { rule: 'stock', product: 'mouse', coupon: null, total: '300 TL' },
    { rule: 'expiry', product: 'keyboard', coupon: /ESKI20/, total: '520 TL' },
    { rule: 'minimum', product: 'headphones', coupon: /YENIYIL10/, total: '405 TL' },
    { rule: 'discount', product: 'keyboard', coupon: /YENIYIL10/, total: '585 TL' },
  ] as const;
  for (const [index, { rule, product, coupon, total }] of bugs.entries()) {
    await button(page, `${tr.labAdd}: ${tr.labProducts[product]}`).click();
    if (coupon) await button(page, coupon).click();
    await expect(main(page).getByTestId('lab-total')).toHaveText(total);
    await main(page).getByRole('radio', { name: tr.testRules[rule], exact: true }).check();
    await button(page, tr.labReport).click();
    await expect(main(page).getByTestId('lab-report-status')).toHaveText(`${tr.labReportAdded}: ${tr.testRules[rule]}`);
    await reload(page, 'tr');
    await expect(main(page).locator('[data-finding]')).toHaveCount(index + 1);
    // The first bug is a task of its own; the fourth finishes the one of QA.
    await expectTaskCount(page, isMobile, index === 3 ? '4/7 tamam' : '3/7 tamam');
  }

  await button(page, tr.runTests).click();
  await expect(main(page).getByTestId('lab-test-results')).toContainText('3 geçti, 3 kaldı');
  await reload(page, 'tr');
  await expect(main(page).getByTestId('lab-test-results')).toContainText('Kapsam dışı: indirim hesabı');
  await expectTaskCount(page, isMobile, '5/7 tamam');

  const severities = { stock: 'critical', expiry: 'medium', minimum: 'medium', discount: 'low' } as const;
  const severity = (rule: (typeof RULES)[number]) =>
    main(page).getByRole('combobox', { name: `${tr.severityLabel}: ${tr.testRules[rule]}` });
  for (const rule of RULES) await severity(rule).selectOption(tr.severities[severities[rule]]);
  await reload(page, 'tr');
  for (const rule of RULES) await expect(severity(rule)).toHaveValue(severities[rule]);
  await expectTaskCount(page, isMobile, '6/7 tamam');

  await expect(main(page).getByTestId('lab-question')).toHaveText('Bu kanıtla yayına onay verir misin?');
  const reason = main(page).getByRole('textbox', { name: 'Neden (isteğe bağlı)' });
  await reason.fill('Stok hatası siparişi bozuyor');
  await reload(page, 'tr');
  await expect(reason).toHaveValue('Stok hatası siparişi bozuyor');
  await button(page, 'Durdur').click();
  await reload(page, 'tr');
  await expect(button(page, 'Durdur')).toHaveAttribute('aria-pressed', 'true');
  await expect(main(page).getByTestId('lab-outcome')).toContainText(tr.outcomes.stop);
  await expect(main(page).getByTestId('lab-live-news')).toHaveCount(0);

  await button(page, 'Raporu gör').click();
  for (const text of ['Ayşe', tr.subRoles.automation, '3 geçti, 3 kaldı', 'Durdur', 'Stok hatası siparişi bozuyor']) {
    await expect(releaseReport(page)).toContainText(text);
  }
  await expect(releaseReport(page).locator('[data-report-finding]')).toHaveCount(4);
  await expect(releaseReport(page).getByText(`${tr.severityLabel}: ${tr.severities.critical}`)).toHaveCount(1);
  await expect(releaseReport(page).getByText(`${tr.severityLabel}: ${tr.severities.medium}`)).toHaveCount(2);
  await expect(releaseReport(page).getByText(`${tr.severityLabel}: ${tr.severities.low}`)).toHaveCount(1);
  await reload(page, 'tr');
  await expectTaskCount(page, isMobile, '7/7 tamam');
  expect(errors).toEqual([]);
});

test('Lead: the live version, from the ready findings to the report', async ({ page, isMobile }) => {
  const errors = trackErrors(page);
  await open(page, '/qa-lab');
  await (await openPanel(page)).locator('label', { hasText: /^Lead$/ }).click();
  await closePanel(page, isMobile);
  await reload(page, 'en');
  await expectTaskCount(page, isMobile, '1/4 done');

  await expect(main(page).getByTestId('lab-question')).toHaveText('Rollback, hotfix or keep it live?');
  await button(page, 'Ready findings (4)').click();
  await expect(main(page).locator('[data-ready-finding]:visible')).toHaveCount(4);
  await reload(page, 'en');
  await expectTaskCount(page, isMobile, '2/4 done');

  await main(page).getByRole('textbox', { name: 'Reason (optional)' }).fill('Orders fail');
  await button(page, 'Rollback').click();
  await reload(page, 'en');
  await expect(button(page, 'Rollback')).toHaveAttribute('aria-pressed', 'true');
  await expect(main(page).getByTestId('lab-outcome')).toContainText(en.outcomes.rollback);
  await expectTaskCount(page, isMobile, '3/4 done');

  await button(page, 'See the report').click();
  await expect(releaseReport(page)).toContainText('Decision: Rollback');
  await expect(releaseReport(page)).toContainText('Reason: Orders fail');
  await reload(page, 'en');
  await expectTaskCount(page, isMobile, '4/4 done');
  expect(errors).toEqual([]);
});

test('HR: a featured project and the sample report', async ({ page, context, isMobile }) => {
  const errors = trackErrors(page);
  await open(page, '/');
  await (await openPanel(page)).locator('label', { hasText: /^HR$/ }).click();
  await closePanel(page, isMobile);
  await reload(page, 'en');
  await expectTaskCount(page, isMobile, '1/3 done');

  await goTo(page, isMobile, '/projects');
  // The project's own site is not a part of this test.
  await context.route(/^https:/, (route) => route.abort());
  const [project] = await Promise.all([
    context.waitForEvent('page'),
    main(page).locator('a[target="_blank"]').first().click(),
  ]);
  await project.close();
  await context.unroute(/^https:/);
  await reload(page, 'en');
  await expectTaskCount(page, isMobile, '2/3 done');

  await goTo(page, isMobile, '/qa-lab');
  await expect(main(page).getByTestId('lab-question')).toHaveCount(0);
  await button(page, 'See the report').click();
  await expect(releaseReport(page)).toContainText('Sample report');
  await reload(page, 'en');
  await expectTaskCount(page, isMobile, '3/3 done');
  expect(errors).toEqual([]);
});

/** Only the keyboard: no click, no fill and no focus() after the page is open. */
test('no character: the whole game and the reset, with the keyboard only', async ({ page, isMobile }) => {
  test.slow();
  const errors = trackErrors(page);
  await open(page, '/qa-lab');

  const tabTo = async (target: Locator) => {
    for (let i = 0; i < 90; i++) {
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
  const pressOn = async (target: Locator, key = 'Enter') => {
    await tabTo(target);
    await page.keyboard.press(key);
  };
  const profileButton = page.getByRole('button', { name: 'Open profile' });
  const typeName = async () => {
    await tabTo(panelOf(page).getByLabel('Your name'));
    await page.keyboard.type('Ayşe');
  };

  if (isMobile) {
    await pressOn(profileButton);
    await typeName();
    await page.keyboard.press('Escape');
    await expect(profileButton).toBeFocused();
  }

  await pressOn(button(page, 'Store rules'));
  await pressOn(button(page, 'Add to cart: Headphones'));
  await pressOn(button(page, /YENIYIL10/), 'Space');
  await tabTo(main(page).getByRole('radio', { name: 'stock check' }));
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await pressOn(button(page, 'Report'));
  await expect(main(page).getByTestId('lab-report-status')).toHaveText('Added to the report: minimum cart total');
  await pressOn(button(page, 'Run Test Suite'));
  await expect(main(page).getByTestId('lab-test-results')).toContainText('3 passed, 3 failed');

  const severity = main(page).getByRole('combobox', { name: 'Severity: minimum cart total' });
  await tabTo(severity);
  await page.keyboard.type('Med');
  await expect(severity).toHaveValue('medium');
  await tabTo(main(page).getByRole('textbox', { name: 'Reason (optional)' }));
  await page.keyboard.type('Coupons cost money');
  await pressOn(button(page, 'Stop'));
  await expect(main(page).getByTestId('lab-outcome')).toContainText('The version does not go live.');
  await pressOn(button(page, 'See the report'));
  await expect(releaseReport(page)).toContainText('Reason: Coupons cost money');
  await expect(cartItems(page)).toHaveText('Headphones');

  if (isMobile) await pressOn(profileButton);
  else await typeName();
  await expect(panelOf(page).getByTestId('profile-name')).toHaveText('Ayşe');
  // Everything a visitor without a character can do; the sixth task is choosing one.
  await expect(taskCount(page)).toHaveText('5/6 done');
  await expect(panelOf(page).locator('[data-task="choose_character"]')).toContainText('Not done:');

  await pressOn(panelOf(page).getByRole('button', { name: 'Reset progress' }));
  await expect(taskCount(page)).toHaveText('0/6 done');
  await expect(panelOf(page).getByTestId('profile-name')).toHaveText('Guest');
  if (isMobile) await page.keyboard.press('Escape');
  await expect(cartItems(page)).toHaveText(en.labCartEmpty);
  await expect(button(page, 'Store rules')).toHaveAttribute('aria-expanded', 'false');
  await expect(main(page).locator('[data-finding]')).toHaveCount(0);
  await expect(main(page).getByTestId('lab-report-status')).toBeEmpty();
  await expect(main(page).getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(main(page).getByTestId('lab-test-results')).toBeEmpty();
  await expect(main(page).getByTestId('lab-outcome')).toBeEmpty();
  await expect(main(page).getByRole('textbox', { name: 'Reason (optional)' })).toHaveValue('');
  await expect(releaseReport(page)).toBeHidden();
  expect(await savedRecord(page)).toBeNull();
  await page.reload();
  await expect(main(page)).toBeVisible();
  expect(await savedRecord(page)).toBeNull();
  expect(errors).toEqual([]);
});

test('home, the panel and the QA Lab fit a 360 px phone in both languages', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a phone width');
  await page.setViewportSize({ width: 360, height: 740 });
  const errors = trackErrors(page);
  const sideways = (target: Locator) => target.evaluate((element) => element.scrollWidth - element.clientWidth);
  for (const path of ['/', '/qa-lab']) {
    await open(page, path);
    for (const language of ['en', 'tr']) {
      await page.locator('select:visible').first().selectOption(language);
      expect(await sideways(main(page)), `${path} ${language}`).toBeLessThanOrEqual(0);
      expect(await sideways(page.locator('html')), `${path} ${language}`).toBeLessThanOrEqual(0);
      const panel = await openPanel(page);
      expect(await sideways(panel), `panel ${language}`).toBeLessThanOrEqual(0);
      await closePanel(page, isMobile);
    }
  }
  expect(errors).toEqual([]);
});

test('the panel opens at every width, from phone to desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the widths are set here');
  await open(page, '/qa-lab');
  for (const width of [767, 768, 1023]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(panelOf(page)).toHaveCount(0);
    const opener = page.getByRole('button', { name: 'Open profile' });
    await opener.press('Enter');
    await expect(panelOf(page)).toBeVisible();
    await panelOf(page).locator('label', { hasText: /^QA$/ }).click();
    await expect(taskCount(page)).toHaveText('1/7 done');
    await page.keyboard.press('Escape');
    await expect(panelOf(page)).toHaveCount(0);
    await expect(opener).toBeFocused();
  }
  // A tablet is turned while the panel is open: the keyboard must not stay in the hidden one.
  await page.getByRole('button', { name: 'Open profile' }).press('Enter');
  await page.setViewportSize({ width: 1024, height: 800 });
  // Not only hidden but gone: until then its focus trap still takes the Tab.
  await expect(page.locator('aside').filter({ has: page.getByTestId('profile-name') })).toHaveCount(1);
  await expect(panelOf(page)).toHaveCount(1);
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus:visible')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Open profile' })).toHaveCount(0);
});

test('the closed terminal does not cover the end of the panel', async ({ page, isMobile }) => {
  await page.setViewportSize({ width: isMobile ? 360 : 900, height: 740 });
  await open(page, '/qa-lab');
  await page.getByRole('button', { name: 'Minimize the terminal' }).click();
  const reset = (await openPanel(page)).getByRole('button', { name: 'Reset progress' });
  // Wait for the slide-in, then for the end of the panel.
  await reset.click({ trial: true });
  await panelOf(page).evaluate((panel) => panel.scrollTo(0, panel.scrollHeight));
  const isOnTop = await reset.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(box.left + box.width / 2, box.bottom - 2));
  });
  expect(isOnTop).toBe(true);
});

test.describe('focus', () => {
  test('the phone menu keeps the focus and gives it back', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the desktop menu is always open');
    await open(page, '/');
    const opener = page.getByRole('button', { name: 'Open menu' });
    const menu = page.getByRole('dialog', { name: en.workspaceTitle });
    await opener.press('Enter');
    await expect(menu.getByRole('button', { name: 'Close menu' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(menu.locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(menu.getByRole('button', { name: 'Close menu' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(opener).toBeFocused();

    await opener.press('Enter');
    await page.keyboard.press('Control+k');
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Command palette' }).getByRole('textbox')).toBeFocused();
  });

  test('the profile panel is a dialog only where it covers the page', async ({ page, isMobile }) => {
    await open(page, '/');
    const dialog = page.getByRole('dialog', { name: en.profileTitle });
    if (!isMobile) {
      await expect(panelOf(page)).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      return;
    }
    await expect(dialog).toHaveCount(0);
    await openPanel(page);
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog.getByTestId('profile-name')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('the command palette keeps the focus and gives it back', async ({ page }) => {
    await open(page, '/qa-lab');
    await button(page, 'Store rules').focus();
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Command palette' });
    await expect(palette.getByRole('textbox')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(palette.locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(palette).toHaveCount(0);
    await expect(button(page, 'Store rules')).toBeFocused();
  });

  test('the feedback form is announced as a dialog', async ({ page, isMobile }) => {
    await open(page, '/');
    if (isMobile) await page.getByRole('button', { name: 'Open menu' }).press('Enter');
    await page.getByRole('button', { name: en.reportIssue }).filter({ visible: true }).press('Enter');
    const dialog = page.getByRole('dialog', { name: en.feedback.title });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('every label of the feedback form names its field', async ({ page, isMobile }) => {
    await open(page, '/');
    if (isMobile) await page.getByRole('button', { name: 'Open menu' }).press('Enter');
    await page.getByRole('button', { name: en.reportIssue }).filter({ visible: true }).press('Enter');
    const dialog = page.getByRole('dialog', { name: en.feedback.title });
    const labels = dialog.locator('label');
    await expect(labels).toHaveCount(3);
    expect(await labels.evaluateAll((all: HTMLLabelElement[]) =>
      all.every((label) => label.htmlFor !== '' && label.control?.id === label.htmlFor))).toBe(true);
    for (const name of [en.feedback.reporter, en.feedback.email, en.feedback.message]) {
      await expect(dialog.getByRole('textbox', { name })).toHaveCount(1);
    }
    await expect(dialog.getByRole('group', { name: en.feedback.reportType }).getByRole('button')).toHaveCount(3);
  });

  test('the chosen report type of the feedback form is announced as pressed', async ({ page, isMobile }) => {
    await open(page, '/');
    if (isMobile) await page.getByRole('button', { name: 'Open menu' }).press('Enter');
    await page.getByRole('button', { name: en.reportIssue }).filter({ visible: true }).press('Enter');
    const types = page.getByRole('group', { name: en.feedback.reportType });
    const { bug, feature, other } = en.feedback.types;
    const expectPressed = async (chosen: string) => {
      for (const name of [bug, feature, other]) {
        await expect(types.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', String(name === chosen));
      }
    };
    await expectPressed(bug);
    await types.getByRole('button', { name: feature, exact: true }).press('Enter');
    await expectPressed(feature);
    await types.getByRole('button', { name: other, exact: true }).press('Space');
    await expectPressed(other);
  });

  test('Ctrl+K leaves an open feedback form and its text alone', async ({ page, isMobile }) => {
    await open(page, '/qa-lab');
    if (isMobile) await page.getByRole('button', { name: 'Open menu' }).press('Enter');
    await page.getByRole('button', { name: en.reportIssue }).filter({ visible: true }).press('Enter');
    const name = page.getByPlaceholder('Agent Name');
    const palette = page.getByRole('dialog', { name: 'Command palette' });
    await name.fill('Ayşe');
    await page.keyboard.press('Control+k');
    await page.keyboard.press('Tab');
    await expect(page.getByPlaceholder('agent@hq.com')).toBeFocused();
    await expect(palette).toHaveCount(0);
    await expect(name).toHaveValue('Ayşe');
    await page.keyboard.press('Escape');
    await expect(name).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await expect(palette.getByRole('textbox')).toBeFocused();
  });

  test('the terminal can be closed and opened with the keyboard', async ({ page }) => {
    await open(page, '/qa-lab');
    await page.getByRole('button', { name: 'Minimize the terminal' }).press('Enter');
    const reopen = page.getByRole('button', { name: 'Open the terminal' });
    await expect(reopen).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('textbox', { name: 'Terminal command' })).toBeFocused();
  });
});
