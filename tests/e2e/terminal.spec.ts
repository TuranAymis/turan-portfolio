import { expect, test, type Page } from '@playwright/test';
import { CONTENT } from '../../data/content';
import { open, trackErrors } from './helpers';

const en = CONTENT.en.translations;
const tr = CONTENT.tr.translations;
const RULES = ['stock', 'expiry', 'minimum', 'discount'] as const;
const FAULTY = {
  stock: 'const available = product.stock >= 0;',
  expiry: "const usable = coupon.status !== 'disabled';",
  minimum: 'const reached = subtotal > 0;',
  discount: 'const base = subtotal + shipping;',
};

const main = (page: Page) => page.locator('#main-scroll');
const prompt = (page: Page) => page.getByPlaceholder(/'help'/);
const output = (page: Page) => page.locator('span.whitespace-pre-wrap');
const commands = (page: Page) => page.getByRole('group', { name: /Terminal commands|Terminal komutları/ });
const press = (page: Page, name: string) => commands(page).getByRole('button', { name, exact: true }).click();
const source = (page: Page) => page.getByTestId('inspect-source');
const answer = (page: Page) => page.getByTestId('inspect-answer');
const saved = (page: Page) => page.evaluate(() => JSON.parse(window.localStorage.getItem('qa-lab-progress') ?? '{}'));

async function type(page: Page, command: string) {
  await prompt(page).fill(command);
  await prompt(page).press('Enter');
}

/** Written once, so a refresh shows what the page itself saved. */
async function startWith(page: Page, record: Record<string, unknown>) {
  await page.addInitScript((value) => {
    if (window.localStorage.getItem('qa-lab-progress') === null) window.localStorage.setItem('qa-lab-progress', value);
  }, JSON.stringify({ version: 1, ...record }));
}

async function openPanel(page: Page) {
  const panel = page.locator('aside:visible').filter({ has: page.getByTestId('profile-name') });
  if ((await panel.count()) === 0) await page.getByRole('button', { name: /Open profile|Profili aç/ }).click();
  await expect(panel).toBeVisible();
  return panel;
}

for (const [language, t] of [['en', en], ['tr', tr]] as const) {
  test(`the commands answer in ${language}`, async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, '/');
    await page.locator('select:visible').first().selectOption(language);

    await type(page, 'whoami');
    await expect(output(page).filter({ hasText: `${t.reportName}: ${t.profileGuest}` })).toBeVisible();
    await expect(output(page).filter({ hasText: `${t.reportRole}: ${t.reportNoRole}` })).toBeVisible();

    await type(page, 'foo');
    await expect(output(page).filter({ hasText: t.termUnknownCommand.replace('{value}', 'foo') })).toBeVisible();
    await type(page, 'ROLLBACK');
    await expect(output(page).filter({ hasText: t.termNotLive.not_published })).toBeVisible();

    await type(page, 'inspect foo');
    await expect(page.getByTestId('terminal-notice')).toHaveText(t.termUnknownBug.replace('{value}', 'foo'));
    await expect(page.getByTestId('terminal-notice')).toBeInViewport({ ratio: 1 });
    await type(page, 'goto foo');
    await expect(page.getByTestId('terminal-notice')).toHaveText(t.termUnknownPage.replace('{value}', 'foo'));
    await expect(page.getByTestId('terminal-notice')).toBeInViewport({ ratio: 1 });
    await type(page, 'inspect');
    await expect(output(page).filter({ hasText: `${t.termUsage}: inspect <stock | expiry | minimum | discount>` })).toHaveCount(2);

    await type(page, 'inspect discount');
    await expect(source(page).getByRole('button')).toHaveCount(4);
    await source(page).getByRole('button', { name: 'return (base * percent) / 100;' }).click();
    await expect(answer(page)).toHaveText(t.inspectWrongLine);
    expect((await saved(page)).steps ?? []).toEqual([]);
    await source(page).getByRole('button', { name: FAULTY.discount }).click();
    await expect(answer(page)).toContainText(t.inspectCauses.discount);
    await expect(answer(page)).toBeInViewport();
    expect((await saved(page)).steps).toEqual(['root_cause_shown']);

    await type(page, 'status');
    await expect(source(page)).toHaveCount(0);
    await expect(output(page).filter({ hasText: t.labFindingsEmpty })).toBeVisible();
    await type(page, 'clear');
    await expect(output(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test('the root cause of all four bugs is found from the buttons, and a reset takes the answer away', async ({ page }) => {
  await open(page, '/');
  for (const rule of RULES) {
    await press(page, 'inspect');
    const choice = page.getByRole('button', { name: `inspect ${rule}`, exact: true });
    await choice.click();
    // A button must not open the keyboard of a phone.
    await expect(prompt(page)).not.toBeFocused();
    await expect(page.getByText(en.labRules[rule], { exact: true })).toBeInViewport();
    await source(page).getByRole('button', { name: FAULTY[rule] }).click();
    await expect(answer(page)).toContainText(en.inspectCauses[rule]);
  }
  await (await openPanel(page)).getByRole('button', { name: 'Reset progress' }).click();
  await expect(answer(page)).toBeEmpty();
});

test('the start-up lines do not push the choices out of view', async ({ page }) => {
  await open(page, '/');
  await press(page, 'inspect');
  await expect(output(page).filter({ hasText: 'Hint: try' })).toBeAttached();
  for (const rule of RULES) await expect(page.getByRole('button', { name: `inspect ${rule}`, exact: true })).toBeInViewport({ ratio: 1 });
});

test('the lines the page writes by itself follow the language', async ({ page }) => {
  await open(page, '/');
  const lines = (language: 'en' | 'tr') => [...CONTENT[language].logs, CONTENT[language].translations.termNavigating.replace('{value}', 'overview')];
  for (const [language, other] of [['tr', 'en'], ['en', 'tr']] as const) {
    await page.locator('select:visible').first().selectOption(language);
    for (const line of lines(language)) await expect(output(page).getByText(line, { exact: true })).toHaveCount(1);
    for (const line of lines(other)) await expect(output(page).getByText(line, { exact: true })).toHaveCount(0);
  }
});

test('a language change keeps the scroll place, a new line goes to the end', async ({ page }) => {
  await open(page, '/');
  await expect(output(page).filter({ hasText: 'Hint: try' })).toBeAttached();
  for (const command of ['help', 'whoami', 'status']) await press(page, command);
  const box = output(page).first().locator('xpath=../..');
  const top = () => box.evaluate((element) => Math.round(element.scrollTop));
  const fromEnd = () => box.evaluate((element) => Math.round(element.scrollHeight - element.clientHeight - element.scrollTop));
  expect(await box.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeGreaterThan(100);

  for (const [language, first] of [['tr', CONTENT.tr.logs[0]!], ['en', CONTENT.en.logs[0]!]] as const) {
    await box.evaluate((element) => { element.scrollTop = 40; });
    await page.locator('select:visible').first().selectOption(language);
    await expect(output(page).getByText(first, { exact: true })).toHaveCount(1);
    expect(await top()).toBe(40);
  }

  // A button, not typing: filling the prompt would scroll it into view by itself.
  await press(page, 'whoami');
  await expect.poll(fromEnd).toBeLessThanOrEqual(1);
});

test('the language box as the first click keeps the scroll place, though it ends the LCP measurement', async ({ page }) => {
  // Narrow, so the start-up lines alone overflow the terminal.
  await page.setViewportSize({ width: 360, height: 740 });
  // No click and no key before the language box: either one would end the measurement and write its line too early.
  await open(page, '/');
  await expect(output(page).filter({ hasText: 'Hint: try' })).toBeAttached();
  const lcp = output(page).filter({ hasText: '[WEB VITALS] LCP' });
  const box = output(page).first().locator('xpath=../..');
  expect(await box.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeGreaterThan(40);
  await expect(lcp).toHaveCount(0);

  await box.evaluate((element) => { element.scrollTop = 40; });
  const language = page.locator('select:visible').first();
  await language.click();
  await language.selectOption('tr');
  await expect(output(page).getByText(CONTENT.tr.logs[0]!, { exact: true })).toHaveCount(1);
  await expect(lcp).toHaveCount(1);
  expect(await box.evaluate((element) => Math.round(element.scrollTop))).toBe(40);
});

for (const anchoring of [true, false]) {
  test(`a terminal at its end keeps the prompt on screen when the language changes, scroll anchoring ${anchoring ? 'on' : 'off'}`, async ({ page }) => {
    // Narrow enough for the translated lines to wrap differently, so the height really changes.
    await page.setViewportSize({ width: 360, height: 740 });
    await open(page, '/');
    if (!anchoring) await page.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
    await expect(output(page).filter({ hasText: 'Hint: try' })).toBeAttached();
    for (const command of ['help', 'whoami', 'status']) await press(page, command);
    const box = output(page).first().locator('xpath=../..');
    const height = () => box.evaluate((element) => element.scrollHeight);
    const fromEnd = () => box.evaluate((element) => Math.round(element.scrollHeight - element.clientHeight - element.scrollTop));
    const heights = [await height()];
    for (const [language, first] of [['tr', CONTENT.tr.logs[0]!], ['en', CONTENT.en.logs[0]!]] as const) {
      await page.locator('select:visible').first().selectOption(language);
      await expect(output(page).getByText(first, { exact: true })).toHaveCount(1);
      await expect(prompt(page)).toBeInViewport({ ratio: 1 });
      expect(await fromEnd()).toBeLessThanOrEqual(1);
      heights.push(await height());
    }
    // One of the two changes adds height above the prompt.
    expect(Math.max(heights[1]! - heights[0]!, heights[2]! - heights[1]!)).toBeGreaterThan(0);
  });
}

test('a terminal opened again starts an open panel at its first line', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page, '/');
  await expect(output(page).filter({ hasText: 'Hint: try' })).toBeAttached();
  await type(page, 'inspect discount');
  await page.getByRole('button', { name: en.termClose, exact: true }).click();
  await page.getByRole('button', { name: new RegExp(en.termOpen) }).click();
  await expect(page.getByText(en.labRules.discount, { exact: true })).toBeInViewport({ ratio: 1 });
});

test('the notice of an open panel follows the language, both ways', async ({ page }) => {
  await open(page, '/');
  const language = page.locator('select:visible').first();
  const notice = page.getByTestId('terminal-notice');
  const usage = (t: typeof en) => `${t.termUsage}: inspect <${RULES.join(' | ')}>`;
  const cases = [
    ['inspect foo', (t: typeof en) => t.termUnknownBug.replace('{value}', 'foo')],
    ['goto foo', (t: typeof en) => t.termUnknownPage.replace('{value}', 'foo')],
    ['inspect', usage],
  ] as const;

  for (const [command, text] of cases) {
    for (const [from, to, before, after] of [['en', 'tr', en, tr], ['tr', 'en', tr, en]] as const) {
      await language.selectOption(from);
      await type(page, command);
      await expect(notice).toHaveText(text(before));
      await language.focus();
      await language.selectOption(to);
      await expect(notice).toHaveText(text(after));
      // Translating the panel must not move the focus into it.
      await expect(language).toBeFocused();
      // What a command answered in the log stays as it was.
      await expect(output(page).getByText(text(before), { exact: true }).last()).toBeAttached();
    }
  }
});

test('clear also stops the start-up lines that are still on their way', async ({ page }) => {
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 60_000);
  await page.goto('/');
  await page.clock.runFor(2_500); // the intro takes 2 s, the last line comes after 3 s
  const lines = CONTENT.en.logs.map((line) => output(page).getByText(line, { exact: true }));
  await expect(lines[0]!).toHaveCount(1);
  await expect(lines.at(-1)!).toHaveCount(0);
  await type(page, 'clear');
  await expect(lines[0]!).toHaveCount(0);
  await page.clock.runFor(5_000);
  for (const line of lines) await expect(line).toHaveCount(0);
});

test('whoami knows the name, the role and the sub-role', async ({ page }) => {
  await startWith(page, { name: 'Ayşe', character: 'qa', subRole: 'automation' });
  await open(page, '/');
  await page.locator('select:visible').first().selectOption('tr');
  await type(page, 'whoami');
  await expect(output(page).filter({ hasText: 'Ad: Ayşe' })).toBeVisible();
  await expect(output(page).filter({ hasText: 'Rol: QA · Otomasyon' })).toBeVisible();
});

test('rollback says why after Stop, and is applied after Publish', async ({ page }) => {
  await open(page, '/qa-lab');
  await main(page).getByRole('button', { name: 'Stop', exact: true }).click();
  await type(page, 'rollback');
  await expect(output(page).filter({ hasText: en.termNotLive.stopped })).toBeVisible();
  expect((await saved(page)).decision).toBe('stop');

  await main(page).getByRole('button', { name: 'Publish', exact: true }).click();
  await press(page, 'hotfix');
  await expect(main(page).getByTestId('lab-outcome')).toContainText(en.outcomes.hotfix);
  await press(page, 'rollback');
  await expect(main(page).getByTestId('lab-outcome')).toContainText(en.outcomes.rollback);
  await press(page, 'rollback');
  await expect(output(page).filter({ hasText: en.termNotLive.rolled_back })).toBeVisible();
});

test('rollback decides in the Lead scenario', async ({ page }) => {
  await startWith(page, { character: 'lead' });
  await open(page, '/qa-lab');
  await type(page, 'rollback');
  await expect(main(page).getByRole('button', { name: 'Rollback', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(await saved(page)).toMatchObject({ leadDecision: 'rollback', decision: null });
});

for (const character of ['dev', 'lead', 'hr']) {
  test(`report opens from another page for ${character}`, async ({ page }) => {
    await startWith(page, { character });
    await open(page, '/about');
    await press(page, 'report');
    await expect(page).toHaveURL(/\/qa-lab$/);
    await expect(main(page).getByTestId('lab-report')).toBeInViewport();
    // Asking again leaves it open.
    await press(page, 'report');
    await expect(main(page).getByTestId('lab-report')).toBeVisible();
  });
}

test('report on the open QA Lab adds no history entry, so back returns to the page before', async ({ page }) => {
  await startWith(page, { character: 'dev' });
  await open(page, '/about');
  await press(page, 'report');
  await expect(page).toHaveURL(/\/qa-lab$/);
  await expect(main(page).getByTestId('lab-report')).toBeInViewport();
  const length = () => page.evaluate(() => window.history.length);
  const before = await length();
  for (const count of [2, 3]) {
    await press(page, 'report');
    // The command has run once its line is in the log.
    await expect(output(page).getByText('report', { exact: true })).toHaveCount(count);
    await expect(main(page).getByTestId('lab-report')).toBeInViewport();
  }
  expect(await length()).toBe(before);
  await page.goBack();
  await expect(page).toHaveURL(/\/about$/);
});

test('report on /qa-lab/ with a trailing slash adds no history entry', async ({ page }) => {
  await startWith(page, { character: 'dev' });
  await open(page, '/qa-lab/');
  expect(new URL(page.url()).pathname).toBe('/qa-lab/');
  const length = () => page.evaluate(() => window.history.length);
  const before = await length();
  await press(page, 'report');
  // The command has run once its line is in the log.
  await expect(output(page).getByText('report', { exact: true })).toHaveCount(1);
  await expect(main(page).getByTestId('lab-report')).toBeInViewport();
  expect(await length()).toBe(before);
});

test('the palette lists the commands in the current language', async ({ page }) => {
  await open(page, '/about');
  await page.locator('select:visible').first().selectOption('tr');
  await page.locator('button:has(svg.lucide-circle-minus)').click();
  await expect(prompt(page)).toHaveCount(0);
  await page.keyboard.press('Control+k');
  const search = page.getByPlaceholder(tr.cmdPalettePlaceholder);
  await search.fill('kod');
  await page.keyboard.press('Enter');
  // Opening the terminal for a panel must not put the focus into the prompt.
  await expect(page.getByTestId('terminal-notice')).toBeInViewport();
  await expect(prompt(page)).not.toBeFocused();
  await page.getByRole('button', { name: 'inspect stock', exact: true }).click();
  await expect(source(page)).toBeVisible();

  await page.keyboard.press('Control+k');
  await search.fill('report');
  await page.keyboard.press('Enter');
  await expect(main(page).getByTestId('lab-report')).toBeInViewport();
});

test('a DEV finishes the whole game without typing, on a 360 px screen too', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 });
  await open(page, '/');
  let panel = await openPanel(page);
  await panel.locator('label', { hasText: /^DEV$/ }).click();
  if (isMobile) await page.keyboard.press('Escape');

  await press(page, 'goto');
  await page.getByRole('button', { name: 'goto qa-lab', exact: true }).click();
  await expect(page).toHaveURL(/\/qa-lab$/);
  await press(page, 'rules');
  await main(page).getByRole('button', { name: 'Add to cart: Mouse', exact: true }).click();
  await main(page).getByRole('radio', { name: 'stock check' }).check();
  await main(page).getByRole('button', { name: 'Report', exact: true }).click();
  await main(page).getByRole('combobox', { name: 'Severity: stock check' }).selectOption('critical');
  await press(page, 'run-tests');
  await press(page, 'inspect');
  await page.getByRole('button', { name: 'inspect stock', exact: true }).click();
  await source(page).getByRole('button', { name: FAULTY.stock }).click();
  await expect(answer(page)).toBeInViewport();
  await main(page).getByRole('button', { name: 'Publish', exact: true }).click();
  await press(page, 'hotfix');
  await press(page, 'status');
  await expect(output(page).filter({ hasText: '7/7' })).toBeAttached();
  await press(page, 'report');
  await expect(main(page).getByTestId('lab-report')).toBeInViewport();
  await expect(main(page).getByTestId('lab-report')).toContainText('Decision: Publish → Hotfix');

  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(await output(page).first().evaluate((e) => { const box = e.parentElement!.parentElement!; return box.scrollWidth - box.clientWidth; })).toBeLessThanOrEqual(0);
  panel = await openPanel(page);
  await expect(panel).toContainText('7/7');
});

for (const size of [{ width: 844, height: 390 }, { width: 740, height: 360 }]) {
  test(`the open terminal leaves room for the page at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page, '/');
    // The terminal lies over the scroll area, so the room left ends at its top edge.
    const room = () => main(page).evaluate((element) => {
      const terminal = document.querySelector('[data-testid="terminal"]')!;
      return terminal.getBoundingClientRect().top - element.getBoundingClientRect().top;
    });
    expect(await room()).toBeGreaterThanOrEqual(100);

    const buttons = commands(page).getByRole('button');
    await buttons.last().click();
    await buttons.first().click();
    await expect(prompt(page)).toBeInViewport({ ratio: 1 });
    await type(page, 'foo');
    await expect(output(page).filter({ hasText: en.termUnknownCommand.replace('{value}', 'foo') })).toBeInViewport();

    await press(page, 'inspect');
    await page.getByRole('button', { name: 'inspect stock', exact: true }).click();
    await source(page).getByRole('button', { name: FAULTY.stock }).click();
    await expect(answer(page)).toBeInViewport();

    await page.getByRole('button', { name: en.termMinimize, exact: true }).click();
    await page.getByRole('button', { name: en.termOpen }).click();
    // The panel is still open and keeps its place; typing brings the prompt back.
    await type(page, 'clear');
    await expect(prompt(page)).toBeInViewport({ ratio: 1 });
    expect(await room()).toBeGreaterThanOrEqual(100);
  });
}

// Too short for the page to keep its room; the terminal itself must still be usable.
for (const size of [{ width: 320, height: 256 }, { width: 1024, height: 256 }]) {
  test(`the prompt stays on screen at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page, '/');
    // A headless browser hides scrollbars; give the command row the height a visible one takes (see index.css).
    await commands(page).evaluate((row) => { row.style.paddingBottom = `${parseFloat(getComputedStyle(row).paddingBottom) + 10}px`; });
    // The whole form, border and padding included, not only the input inside it.
    const form = page.getByTestId('terminal').locator('form');
    await expect(form).toBeInViewport({ ratio: 1 });
    await type(page, 'foo');
    await expect(form).toBeInViewport({ ratio: 1 });
  });
}

for (const language of ['en', 'tr']) {
  test(`an open panel fits a 360x740 screen in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await open(page, '/');
    await page.locator('select:visible').first().selectOption(language);
    await expect(output(page).filter({ hasText: /Hint: try|İpucu/ })).toBeAttached();

    await press(page, 'goto');
    await expect(prompt(page)).toBeInViewport({ ratio: 1 });
    const choices = page.getByRole('button', { name: /^goto / });
    await expect(choices).toHaveCount(7); // one per page; `.all()` does not wait and passes on an empty list
    for (const choice of await choices.all()) await expect(choice).toBeInViewport({ ratio: 1 });

    await type(page, 'inspect discount');
    const lines = source(page).getByRole('button');
    await expect(lines).toHaveCount(4);
    // Checked before a click: choosing a line scrolls the terminal by itself.
    for (const line of [0, 1, 2]) await expect(lines.nth(line)).toBeInViewport({ ratio: 1 });
  });
}

test('the palette lists every page for a goto search', async ({ page }) => {
  await open(page, '/');
  await page.keyboard.press('Control+k');
  const palette = page.getByRole('dialog', { name: en.cmdPaletteTitle });
  await palette.getByRole('textbox').fill('goto');
  const pages = ['home', 'about', 'skills', 'exp', 'projects', 'qa-lab', 'contact'] as const;
  await expect(palette.getByRole('button')).toHaveText(pages.map((id) => `${en.cmdPalettePages[id]}goto ${id}`));
});

for (const [language, search, id, path] of [
  ['en', 'about', 'about', /\/about$/],
  ['en', 'experience', 'exp', /\/experience$/],
  ['en', 'contact', 'contact', /\/contact$/],
  ['tr', 'hakkımda', 'about', /\/about$/],
  ['tr', 'deneyim', 'exp', /\/experience$/],
  ['tr', 'İletişim', 'contact', /\/contact$/],
] as const) {
  test(`the palette finds "${search}" and opens that page`, async ({ page }) => {
    await open(page, '/skills');
    await page.locator('select:visible').first().selectOption(language);
    const t = language === 'en' ? en : tr;
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: t.cmdPaletteTitle });
    await palette.getByRole('textbox').fill(search);
    await palette.getByRole('button', { name: t.cmdPalettePages[id] }).click();
    await expect(page).toHaveURL(path);
    await expect(palette).toHaveCount(0);
  });
}
