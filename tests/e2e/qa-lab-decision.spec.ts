import { expect, test, type Page } from '@playwright/test';
import { CONTENT } from '../../data/content';
import { open, trackErrors } from './helpers';

const RULES = ['stock', 'expiry', 'minimum', 'discount'] as const;
type Saved = Record<string, unknown>;

const main = (page: Page) => page.locator('#main-scroll');
const button = (page: Page, name: string) => main(page).getByRole('button', { name, exact: true });
const reason = (page: Page) => main(page).getByRole('textbox', { name: 'Reason (optional)' });
const severity = (page: Page, rule: string) => main(page).getByRole('combobox', { name: `Severity: ${rule}` });
const question = (page: Page) => main(page).getByTestId('lab-question');
const outcome = (page: Page) => main(page).getByTestId('lab-outcome');
const news = (page: Page) => main(page).getByTestId('lab-live-news');
const releaseReport = (page: Page) => main(page).getByTestId('lab-report');
const reportFindings = (page: Page) => releaseReport(page).locator('[data-report-finding]');
const saved = (page: Page) => page.evaluate(() => JSON.parse(window.localStorage.getItem('qa-lab-progress')!));

/** Starts from a saved record. It is written once, so a refresh shows what the page itself saved. */
async function openWith(page: Page, record: Saved, findings: readonly string[] = []) {
  await page.addInitScript(
    (value) => {
      if (window.localStorage.getItem('qa-lab-progress') === null) window.localStorage.setItem('qa-lab-progress', value);
    },
    JSON.stringify({ version: 1, findings: findings.map((rule) => ({ rule, severity: null })), ...record }),
  );
  await open(page, '/qa-lab');
}

async function expectTasksDone(page: Page, tasks: readonly string[]) {
  // After a refresh the panel is there only once the page is.
  await expect(main(page)).toBeVisible();
  const panel = page.locator('aside:visible').filter({ has: page.getByTestId('profile-name') });
  if ((await panel.count()) === 0) await page.getByRole('button', { name: 'Open profile' }).click();
  for (const task of tasks) await expect(panel.locator(`[data-task="${task}"]`)).toContainText('Done:');
}

async function mailBody(page: Page) {
  const href = (await main(page).getByRole('link', { name: 'Send to Turan' }).getAttribute('href'))!;
  expect(href).toMatch(/^mailto:/);
  expect(href.length).toBeLessThanOrEqual(2000);
  return decodeURIComponent(href.split('&body=')[1]!);
}

test('QA: one of four findings is critical, publish, bad news, hotfix', async ({ page }) => {
  const errors = trackErrors(page);
  await openWith(page, { character: 'qa' }, RULES);
  await expect(question(page)).toHaveText('Would you approve the release with this evidence?');
  await severity(page, 'stock check').selectOption('Critical');
  for (const rule of ['coupon expiry', 'minimum cart total', 'discount calculation']) {
    await severity(page, rule).selectOption('Medium');
  }
  await expect(news(page)).toHaveCount(0);
  await button(page, 'Publish').click();
  await expect(outcome(page)).toContainText('The version is live.');
  await expect(outcome(page)).not.toContainText('without being found');
  await expect(news(page).getByRole('listitem')).toHaveText(['stock check']);
  await button(page, 'Hotfix').click();
  await expect(news(page)).toHaveCount(0);
  await expect(outcome(page)).toContainText('The version stays live while the team prepares the fix.');
  await button(page, 'See the report').click();
  await expect(releaseReport(page)).toContainText('Decision: Publish → Hotfix');

  await page.reload();
  await expect(button(page, 'Publish')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Hotfix')).toHaveAttribute('aria-pressed', 'true');
  await expect(severity(page, 'stock check')).toHaveValue('critical');
  await expectTasksDone(page, ['set_severity', 'decide_release', 'find_all_bugs']);
  expect(errors).toEqual([]);
});

test('QA: two findings, none critical, publish without news', async ({ page }) => {
  await openWith(page, { character: 'qa' }, ['stock', 'expiry']);
  await severity(page, 'stock check').selectOption('Medium');
  await severity(page, 'coupon expiry').selectOption('Low');
  await button(page, 'Publish').click();
  await expect(outcome(page)).toContainText('2 bugs went live without being found.');
  await expect(outcome(page)).not.toContainText(/minimum|discount/);
  await expect(news(page)).toHaveCount(0);
  await expect(button(page, 'Rollback')).toHaveCount(0);
});

test('QA: a version that was rolled back is published again in one step', async ({ page }) => {
  const rolledBack = CONTENT.en!.translations.outcomes.rollback;
  await openWith(page, { character: 'qa', findings: [{ rule: 'stock', severity: 'critical' }] });
  await button(page, 'Publish').click();
  await button(page, 'Rollback').click();

  // The result of the rollback stays, also after a refresh, until there is a new decision.
  await expect(outcome(page)).toContainText(rolledBack);
  await expect(button(page, 'Publish')).toHaveAttribute('aria-pressed', 'false');
  await reason(page).fill('Fixed and tested');
  await page.reload();
  await expect(reason(page)).toHaveValue('Fixed and tested');
  await expect(outcome(page)).toContainText(rolledBack);
  await expect(button(page, 'Rollback')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Publish')).toHaveAttribute('aria-pressed', 'false');

  await button(page, 'Publish').click();
  await expect(button(page, 'Publish')).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Rollback')).toHaveAttribute('aria-pressed', 'false');
  await expect(outcome(page)).toContainText('The version is live.');
  await expect(outcome(page)).not.toContainText(rolledBack);
  await expect(news(page).getByRole('listitem')).toHaveText(['stock check']);
  expect(await saved(page)).toMatchObject({ decision: 'publish' });

  // A hotfix keeps the version live, so pressing "Publish" again changes nothing.
  await button(page, 'Hotfix').click();
  await button(page, 'Publish').click();
  await expect(button(page, 'Hotfix')).toHaveAttribute('aria-pressed', 'true');
  expect(await saved(page)).toMatchObject({ decision: 'hotfix' });
});

test('QA: a version that was rolled back cannot be hotfixed, by button or by command', async ({ page }) => {
  await openWith(page, { character: 'qa', findings: [{ rule: 'stock', severity: 'critical' }] });
  await button(page, 'Publish').click();
  await button(page, 'Rollback').click();
  await expect(button(page, 'Hotfix')).toBeDisabled();

  const prompt = page.getByPlaceholder(/'help'/);
  await prompt.fill('hotfix');
  await prompt.press('Enter');
  const refusal = page.locator('span.whitespace-pre-wrap').filter({ hasText: CONTENT.en!.translations.termNotLive.rolled_back });
  await expect(refusal).toBeVisible();
  await expect(outcome(page)).toContainText(CONTENT.en!.translations.outcomes.rollback);
  expect(await saved(page)).toMatchObject({ decision: 'rollback' });

  // Published again, the version is live and can be fixed.
  await button(page, 'Publish').click();
  await button(page, 'Hotfix').click();
  await expect(button(page, 'Hotfix')).toHaveAttribute('aria-pressed', 'true');
  expect(await saved(page)).toMatchObject({ decision: 'hotfix' });
});

test('Developer: the bug to fix first is picked, and the version goes live', async ({ page }) => {
  await openWith(page, { character: 'dev' }, ['stock', 'expiry']);
  await expect(question(page)).toHaveText('Which bug would you fix first?');
  const pick = main(page).getByRole('combobox', { name: 'The bug to fix first (optional)' });
  await pick.selectOption('coupon expiry');
  await button(page, 'Publish').click();
  await expect(outcome(page)).toContainText('The version is live.');
  await expect(outcome(page)).toContainText('2 bugs went live without being found.');
  expect(await saved(page)).toMatchObject({ fixFirst: 'expiry', decision: 'publish' });

  await page.reload();
  await expect(pick).toHaveValue('expiry');
  await expect(button(page, 'Publish')).toHaveAttribute('aria-pressed', 'true');
});

test('Analyst: the rule that stops the release is picked, and the version does not go live', async ({ page }) => {
  await openWith(page, { character: 'analyst' }, ['minimum', 'discount']);
  await expect(question(page)).toHaveText('Which broken rule stops the release?');
  const pick = main(page).getByRole('combobox', { name: 'The rule that stops the release (optional)' });
  await pick.selectOption('discount calculation');
  await button(page, 'Stop').click();
  await expect(outcome(page)).toContainText('The version does not go live.');
  await expect(outcome(page)).toContainText('2 bugs in this version are still not found.');
  expect(await saved(page)).toMatchObject({ releaseBlocker: 'discount', decision: 'stop' });

  await page.reload();
  await expect(pick).toHaveValue('discount');
  await expect(button(page, 'Stop')).toHaveAttribute('aria-pressed', 'true');
});

test('PM: stops with an empty reason, and the must-fix pick finishes the role task', async ({ page }) => {
  await openWith(page, { character: 'pm' }, ['stock', 'expiry']);
  await expect(question(page)).toHaveText('Do you keep the date, or wait for the fix?');
  await severity(page, 'stock check').selectOption('Critical');
  await main(page).getByRole('combobox', { name: /What must be fixed/ }).selectOption('coupon expiry');
  await button(page, 'Stop').click();
  await expect(outcome(page)).toContainText('The version does not go live.');
  await expect(news(page)).toHaveCount(0);
  await button(page, 'See the report').click();
  await expect(releaseReport(page)).toContainText('Reason: No reason was written');
  await expect(releaseReport(page)).toContainText('Tests: The tests were not run');
  await page.reload();
  await expectTasksDone(page, ['decide_release', 'pick_must_fix']);
});

test('PO: the most harmful finding is picked', async ({ page }) => {
  await openWith(page, { character: 'po' }, ['minimum']);
  await main(page).getByRole('combobox', { name: /hurts users the most/ }).selectOption('minimum cart total');
  await expectTasksDone(page, ['pick_most_harmful']);
});

test('Lead: rollback, and the ready findings stay out of the own work', async ({ page }) => {
  await openWith(page, { character: 'lead', subRole: 'tech_lead', reason: 'mine', decision: 'stop' }, ['stock']);
  await expect(question(page)).toHaveText('Rollback, hotfix or keep it live?');
  await button(page, 'Ready findings (4)').click();
  await expect(main(page).locator('[data-ready-finding]')).toHaveCount(4);
  await reason(page).fill('İade şikâyeti çok & süre kısa');
  for (const [name, text] of [
    ['Keep it live', 'nothing is taken back'],
    ['Hotfix', 'prepares the fix'],
    ['Rollback', 'back on the previous version'],
  ] as const) {
    await button(page, name).click();
    await expect(outcome(page)).toContainText(text);
  }
  await button(page, 'See the report').click();
  await expect(reportFindings(page)).toHaveCount(4);
  const body = await mailBody(page);
  expect(body).toContain('Decision: Rollback');
  expect(body).toContain('Reason: İade şikâyeti çok & süre kısa');

  await page.reload();
  await expect(reason(page)).toHaveValue('İade şikâyeti çok & süre kısa');
  await expectTasksDone(page, ['review_ready_findings', 'decide_live_release', 'see_report']);
  expect(await saved(page)).toMatchObject({
    findings: [{ rule: 'stock', severity: null }],
    decision: 'stop',
    reason: 'mine',
    leadDecision: 'rollback',
  });

  // The same record seen by a QA: only the visitor's own finding, decision and reason.
  await page.evaluate(() => {
    const record = JSON.parse(window.localStorage.getItem('qa-lab-progress')!);
    window.localStorage.setItem('qa-lab-progress', JSON.stringify({ ...record, character: 'qa', subRole: null }));
  });
  await page.reload();
  await expect(reason(page)).toHaveValue('mine');
  await button(page, 'See the report').click();
  await expect(reportFindings(page)).toHaveCount(1);
  await expect(releaseReport(page)).toContainText('Decision: Stop');
});

test('a report opened as QA leaves the report task of the Lead open', async ({ page }) => {
  await openWith(page, { character: 'qa' });
  await button(page, 'See the report').click();
  await expect(releaseReport(page)).toBeVisible();

  // On a narrow screen the panel is closed until asked for.
  const panel = page.locator('aside:visible').filter({ has: page.getByTestId('profile-name') });
  if ((await panel.count()) === 0) await page.getByRole('button', { name: 'Open profile' }).click();
  await panel.getByRole('radio', { name: 'Lead', exact: true }).check({ force: true });
  await expect(panel.locator('[data-task="see_report"]')).toBeVisible();
  await expect(panel.locator('[data-task="see_report"]')).not.toContainText('Done:');

  await page.reload();
  await button(page, 'See the report').click();
  await expectTasksDone(page, ['see_report']);
});

test('HR: a sample report instead of a question', async ({ page }) => {
  await openWith(page, { character: 'hr', name: 'Ayşe' });
  await expect(question(page)).toHaveCount(0);
  await button(page, 'See the report').click();
  await expect(releaseReport(page)).toContainText('Sample report');
  await expect(releaseReport(page)).toContainText('Sample Visitor');
  await expect(releaseReport(page)).not.toContainText('Ayşe');
  await expectTasksDone(page, ['see_sample_report']);
  expect(await saved(page)).toMatchObject({ findings: [], decision: null });
});

test('a decision without any finding, made with the keyboard only', async ({ page }) => {
  await open(page, '/qa-lab');
  await expect(main(page).getByText('You have not reported a bug yet.')).toBeVisible();
  await reason(page).focus();
  await page.keyboard.type('a'.repeat(5));
  await page.keyboard.press('Tab');
  await expect(button(page, 'Publish')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(outcome(page)).toContainText('4 bugs went live without being found.');
  await expect(news(page)).toHaveCount(0);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(outcome(page)).toContainText('4 bugs in this version are still not found.');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(releaseReport(page)).toContainText('Name: Guest');
  await expect(releaseReport(page)).toContainText('No bugs were reported.');
  await expect(releaseReport(page)).toContainText('Reason: aaaaa');
  await main(page).getByRole('link', { name: 'See the projects' }).press('Enter');
  await expect(page).toHaveURL(/\/projects$/);
});

test('the reason stops at 300 characters', async ({ page }) => {
  await open(page, '/qa-lab');
  await reason(page).fill('b'.repeat(310));
  await expect(reason(page)).toHaveValue('b'.repeat(300));
  await expect(main(page).getByText('300/300')).toBeVisible();
  await expect(reason(page)).toHaveAccessibleDescription('300/300');
});

test('a screen reader is told once that the reason is full', async ({ page }) => {
  await open(page, '/qa-lab');
  const notice = main(page).getByTestId('lab-reason-limit');
  await expect(notice).toHaveRole('status');
  await reason(page).fill('b'.repeat(299));
  await expect(notice).toBeEmpty();
  await reason(page).press('End');
  await page.keyboard.type('b');
  await expect(notice).toHaveText('Character limit reached.');

  // More typing at the limit must not touch the live region, or it would be announced again.
  await notice.evaluate((element) => {
    element.dataset['changes'] = '0';
    new MutationObserver((records) => {
      element.dataset['changes'] = String(Number(element.dataset['changes']) + records.length);
    }).observe(element, { childList: true, characterData: true, subtree: true });
  });
  await page.keyboard.type('xyz');
  await expect(reason(page)).toHaveValue('b'.repeat(300));
  await expect(notice).toHaveAttribute('data-changes', '0');

  await page.keyboard.press('Backspace');
  await expect(notice).toBeEmpty();
  await reason(page).fill('c'.repeat(310));
  await expect(notice).toHaveText('Character limit reached.');
});

test('writing in the middle of the reason keeps its end', async ({ page }) => {
  await open(page, '/qa-lab');
  const caret = () => reason(page).evaluate((field: HTMLTextAreaElement) => field.selectionStart);
  // Room for two more characters, written after the first five.
  const start = 'start';
  const rest = `${'a'.repeat(290)}END`;
  await reason(page).fill(start + rest);
  await reason(page).evaluate((field: HTMLTextAreaElement) => field.setSelectionRange(5, 5));
  await page.keyboard.insertText('XYZ');
  await expect(reason(page)).toHaveValue(`${start}XY${rest}`);
  expect(await caret()).toBe(7);
  // Now full: nothing is added, and the caret stays where it was.
  await page.keyboard.type('Q');
  await expect(reason(page)).toHaveValue(`${start}XY${rest}`);
  expect(await caret()).toBe(7);
  await expect(main(page).getByText('300/300')).toBeVisible();
});

test('the report is copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openWith(page, { character: 'qa', name: 'Ayşe' }, ['stock']);
  await button(page, 'See the report').click();
  await button(page, 'Copy the report').click();
  await expect(main(page).getByTestId('lab-copy-status')).toHaveText('The report is copied.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('Name: Ayşe');
  expect(copied).toContain('Decision: No decision was made');
  // A changed report has not been copied yet.
  await button(page, 'Stop').click();
  await expect(main(page).getByTestId('lab-copy-status')).toBeEmpty();
});

test('without the permission to copy, the report stays selected', async ({ page }) => {
  await page.addInitScript(() => {
    const writeText = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
    Object.defineProperty(navigator, 'clipboard', { value: { writeText } });
  });
  await openWith(page, { character: 'qa', name: 'Ayşe' });
  await button(page, 'See the report').click();
  await button(page, 'Copy the report').click();
  await expect(main(page).getByTestId('lab-copy-status')).toContainText('did not allow copying');
  const selected = await page.evaluate(() => window.getSelection()!.toString());
  expect(selected).toContain('Name: Ayşe');
  expect(selected).toContain('Reason: No reason was written');
});

test('every character gets its own question, in both languages', async ({ page }) => {
  await open(page, '/qa-lab');
  for (const language of ['en', 'tr'] as const) {
    const questions = CONTENT[language]!.translations.decisionQuestions;
    await page.locator('select:visible').first().selectOption(language);
    for (const [record, text] of [
      [{}, questions.qa],
      [{ character: 'qa' }, questions.qa],
      [{ character: 'dev' }, questions.dev],
      [{ character: 'analyst' }, questions.analyst],
      [{ character: 'po' }, questions.po],
      [{ character: 'pm' }, questions.pm],
      [{ character: 'lead' }, questions.lead],
      [{ character: 'other' }, questions.qa],
      [{ character: 'other', triedRole: 'po' }, questions.po],
    ] as const) {
      await page.evaluate(
        (value) => window.localStorage.setItem('qa-lab-progress', value),
        JSON.stringify({ version: 1, ...record }),
      );
      await page.reload();
      await page.locator('select:visible').first().selectOption(language);
      await expect(question(page)).toHaveText(text);
    }
  }
});
