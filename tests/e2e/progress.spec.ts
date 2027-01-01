import { expect, test, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { CONTENT } from '../../data/content';
import { CHARACTER_IDS, CHARACTER_SUB_ROLES } from '../../lab/roles';
import { open, trackErrors } from './helpers';

const PROGRESS_KEY = 'qa-lab-progress';

const RUN_TR = [
  'PASS  stoktaki ürün sepete eklenir',
  'PASS  kuponsuz toplam doğru',
  'PASS  geçerli kupon kabul edilir',
  'FAIL  tükenen ürün eklenemez',
  'FAIL  süresi dolan kupon reddedilir',
  'FAIL  500 TL altında kupon geçmez',
  '3 geçti, 3 kaldı',
  'Kapsam dışı: indirim hesabı',
];

const RUN_EN = [
  'PASS  in-stock product is added to the cart',
  'PASS  total without a coupon is correct',
  'PASS  valid coupon is accepted',
  'FAIL  sold-out product cannot be added',
  'FAIL  expired coupon is rejected',
  'FAIL  coupon is rejected below 500 TL',
  '3 passed, 3 failed',
  'Out of scope: discount calculation',
];

const savedRecord = (page: Page) => page.evaluate((key) => window.localStorage.getItem(key), PROGRESS_KEY);

/** The panel is always on screen on desktop; on a phone it opens from the top button. */
async function openPanel(page: Page) {
  const panel = page.locator('aside:visible').filter({ has: page.getByTestId('profile-name') });
  if ((await panel.count()) === 0) await page.getByRole('button', { name: /Open profile|Profili aç/ }).click();
  await expect(panel).toBeVisible();
  return panel;
}

/** One run is printed without a gap; start-up and telemetry lines may come before or after it. */
async function expectTestRun(page: Page, lines: string[]) {
  const messages = page.locator('span.whitespace-pre-wrap');
  await expect
    .poll(async () => {
      const all = await messages.allTextContents();
      const start = all.findIndex((message) => /^(PASS|FAIL) /.test(message));
      return start === -1 ? [] : all.slice(start, start + lines.length);
    })
    .toEqual(lines);
}

async function runFromPalette(page: Page) {
  await page.keyboard.press('Control+k');
  await page.getByText(/Run Automation Suite|Otomasyon paketini çalıştır/i).click();
}

test.describe('profile panel', () => {
  test('keeps the typed name after a refresh and deletes it on reset', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, '/');
    let panel = await openPanel(page);
    await expect(panel.getByTestId('profile-name')).toHaveText('Guest');
    await panel.getByLabel('Your name').fill('Ayşe');
    await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');

    await open(page, '/about');
    panel = await openPanel(page);
    await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');

    await panel.getByRole('button', { name: 'Reset progress' }).click();
    await expect(panel.getByTestId('profile-name')).toHaveText('Guest');
    expect(await savedRecord(page)).toBeNull();

    await open(page, '/');
    panel = await openPanel(page);
    await expect(panel.getByTestId('profile-name')).toHaveText('Guest');
    await expect(panel.getByLabel('Your name')).toHaveValue('');
    expect(await savedRecord(page)).toBeNull();
    expect(errors).toEqual([]);
  });

  test('cuts a long name at 40 characters and shows markup as text', async ({ page }) => {
    await open(page, '/');
    const panel = await openPanel(page);
    const name = panel.getByTestId('profile-name');
    await panel.getByLabel('Your name').fill('a'.repeat(60));
    await expect(name).toHaveText('a'.repeat(40));
    expect(await panel.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);

    await panel.getByLabel('Your name').fill('<b>x</b>');
    await expect(name).toHaveText('<b>x</b>');
    await expect(name.locator('b')).toHaveCount(0);
  });

  test('opens the contact page, and the panel has no CV link', async ({ page }) => {
    await open(page, '/');
    const panel = await openPanel(page);
    await expect(panel.locator('a[href="/resume.pdf"]')).toHaveCount(0);
    await panel.getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  for (const [name, record] of [
    ['corrupt', '{"version":1,"name":'],
    ['older', '{"version":0,"name":"Ayşe"}'],
  ] as const) {
    test(`opens without error on a record that is ${name}`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.addInitScript(([key, value]) => window.localStorage.setItem(key!, value!), [PROGRESS_KEY, record]);
      await open(page, '/');
      const panel = await openPanel(page);
      await expect(panel.getByTestId('profile-name')).toHaveText('Guest');
      expect(errors).toEqual([]);
    });
  }

  test('works with localStorage turned off', async ({ page }) => {
    const errors = trackErrors(page);
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('denied', 'SecurityError');
        },
      });
    });
    await open(page, '/');
    const panel = await openPanel(page);
    await panel.getByLabel('Your name').fill('Ayşe');
    await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');
    await panel.getByRole('button', { name: 'Reset progress' }).click();
    await expect(panel.getByTestId('profile-name')).toHaveText('Guest');
    expect(errors).toEqual([]);
  });
});

test.describe('two tabs', () => {
  const record = async (page: Page) => JSON.parse((await savedRecord(page)) ?? 'null');

  async function reset(page: Page) {
    await (await openPanel(page)).getByRole('button', { name: 'Reset progress' }).click();
    expect(await savedRecord(page)).toBeNull();
  }

  /** What the browser does when a page comes back from the back/forward cache. */
  const wakeUp = (page: Page) =>
    page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));

  async function reportBug(page: Page, product: string, coupon: string | null, rule: string) {
    const main = page.locator('#main-scroll');
    await main.getByRole('button', { name: `Add to cart: ${product}` }).click();
    if (coupon) await main.getByRole('button', { name: coupon }).click();
    await main.getByRole('radio', { name: rule }).check();
    await main.getByRole('button', { name: 'Report', exact: true }).click();
    await expect(main.getByTestId('lab-report-status')).toHaveText(`Added to the report: ${rule}`);
  }

  test('a change in the other open tab does not bring a reset record back', async ({ page, context }) => {
    await open(page, '/');
    await (await openPanel(page)).getByLabel('Your name').fill('Ayşe');
    const other = await context.newPage();
    await open(other, '/');
    const panel = await openPanel(other);
    await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');

    await reset(page);
    await expect(panel.getByTestId('profile-name')).toHaveText('Guest');
    await panel.locator('label', { hasText: /^QA$/ }).click();
    expect(await record(other)).toMatchObject({ name: '', character: 'qa' });
  });

  test('a reset also clears the QA Lab page in the other open tab', async ({ page, context }) => {
    const errors = trackErrors(page);
    await open(page, '/');
    const other = await context.newPage();
    const otherErrors = trackErrors(other);
    await open(other, '/qa-lab');
    const main = other.locator('#main-scroll');
    await reportBug(other, 'Mouse', null, 'stock check');
    await expect(main.locator('[data-finding]')).toHaveCount(1);

    await reset(page);
    await expect(main.locator('[data-finding]')).toHaveCount(0);
    await expect(main.getByTestId('lab-cart-items')).toHaveText('Your cart is empty.');
    expect(await savedRecord(other)).toBeNull();

    await reportBug(other, 'Keyboard', 'ESKI20', 'coupon expiry');
    expect((await record(other)).findings.map((finding: { rule: string }) => finding.rule)).toEqual(['expiry']);
    expect([...errors, ...otherErrors]).toEqual([]);
  });

  // A busy tab still sees the deleted record, and its own change lands in storage after the reset.
  for (const [name, clicks] of [
    ['a new change', ['DEV']],
    ['the same results saved again', ['Run Test Suite']],
    ['a change that is taken back', ['DEV', 'QA']],
  ] as const) {
    test(`${name} before the tab hears of a reset does not bring the old record back`, async ({ page, context }) => {
      await open(page, '/qa-lab');
      await page.locator('#main-scroll').getByRole('button', { name: 'Run Test Suite', exact: true }).click();
      const firstPanel = await openPanel(page);
      await firstPanel.getByLabel('Your name').fill('Ayşe');
      await firstPanel.locator('label', { hasText: /^QA$/ }).click();
      const other = await context.newPage();
      await open(other, '/qa-lab');
      const panel = await openPanel(other);
      await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');
      await other.evaluate(() => {
        window.addEventListener('storage', () => document.body.setAttribute('data-storage-event', ''));
      });
      const controls = await Promise.all(
        clicks.map((label) =>
          label === 'Run Test Suite'
            ? other.locator('#main-scroll button', { hasText: /^Run Test Suite$/ }).elementHandle()
            : panel.getByRole('radio', { name: label, exact: true }).elementHandle(),
        ),
      );

      // The synchronous request keeps the other tab busy until the reset is done, however slow the machine is.
      let release = () => {};
      const isReset = new Promise<void>((resolve) => (release = resolve));
      await other.route('**/busy', async (route) => {
        await isReset;
        await route.fulfill({ body: '' });
      });
      const isBusy = other.waitForRequest('**/busy');
      const lateRecord = other.evaluate(
        ([key, elements]) => {
          const request = new XMLHttpRequest();
          request.open('GET', '/busy', false);
          request.send();
          for (const element of elements) (element as HTMLElement).click();
          return window.localStorage.getItem(key);
        },
        [PROGRESS_KEY, controls] as const,
      );
      await isBusy;
      await reset(page);
      release();
      // The late change really was built on the old record.
      const character = clicks.at(-1) === 'DEV' ? 'dev' : 'qa';
      expect(JSON.parse((await lateRecord) ?? 'null')).toMatchObject({ name: 'Ayşe', character });

      await expect(other.locator('body')).toHaveAttribute('data-storage-event', '');
      await expect.poll(() => savedRecord(other)).toBeNull();
      await expect.poll(() => savedRecord(page)).toBeNull();
      await expect(panel.getByTestId('profile-name')).toHaveText('Guest');
      await expect(panel.getByTestId('profile-role')).toHaveCount(0);

      await panel.locator('label', { hasText: /^DEV$/ }).click();
      expect(await record(other)).toMatchObject({ name: '', character: 'dev', testResults: null });
    });
  }

  // A page restored from the back/forward cache never receives the storage events it slept through.
  async function openSleeping(context: BrowserContext) {
    const other = await context.newPage();
    await other.addInitScript(() => window.addEventListener('storage', (event) => event.stopImmediatePropagation()));
    await open(other, '/qa-lab');
    await other.locator('#main-scroll').getByRole('button', { name: 'Add to cart: Mouse' }).click();
    return other;
  }

  for (const [name, before] of [
    ['the first change', null],
    ['a change', { version: 1, gameId: 5, name: 'Can' }],
    ['a change to a record saved before games had an id', { version: 1, name: 'Can' }],
  ] as const) {
    test(`a return to the tab keeps the cart after ${name} in the other tab`, async ({ page, context }) => {
      await open(page, '/');
      if (before) {
        await page.evaluate(
          ([key, text]) => window.localStorage.setItem(key, text),
          [PROGRESS_KEY, JSON.stringify(before)] as const,
        );
        await page.reload();
      }
      const other = await openSleeping(context);
      await (await openPanel(page)).getByLabel('Your name').fill('Ayşe');
      await wakeUp(other);

      const panel = await openPanel(other);
      await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');
      await expect(other.getByTestId('lab-cart-items')).toHaveText('Mouse');
      await panel.locator('label', { hasText: /^DEV$/ }).click();
      expect(await record(other)).toMatchObject({ name: 'Ayşe', character: 'dev' });
    });
  }

  test('a return to the tab keeps the cart when the other tab saved the same progress again', async ({ page, context }) => {
    await open(page, '/qa-lab');
    const run = page.locator('#main-scroll').getByRole('button', { name: 'Run Test Suite', exact: true });
    await run.click();
    const other = await openSleeping(context);
    const before = await savedRecord(page);
    await run.click();
    expect(await savedRecord(page)).not.toBe(before);
    await wakeUp(other);
    await (await openPanel(other)).getByLabel('Your name').fill('Ayşe');
    await expect(other.getByTestId('lab-cart-items')).toHaveText('Mouse');
  });

  for (const hasNewStart of [false, true]) {
    test(`a return to the tab starts over after a reset${hasNewStart ? ' and a new start' : ''}`, async ({ page, context }) => {
      await open(page, '/');
      await (await openPanel(page)).getByLabel('Your name').fill('Ayşe');
      const other = await openSleeping(context);
      await reset(page);
      if (hasNewStart) await (await openPanel(page)).getByLabel('Your name').fill('Can');
      await wakeUp(other);
      await expect(other.getByTestId('lab-cart-items')).toHaveText('Your cart is empty.');
      await expect((await openPanel(other)).getByTestId('profile-name')).toHaveText(hasNewStart ? 'Can' : 'Guest');
    });
  }

  // This tab is awake for the first save, unlike openSleeping, and only then goes to sleep.
  for (const [name, isReset, newName, cart] of [
    ['starts over after a reset', true, null, 'Your cart is empty.'],
    ['starts over after a reset and a new start', true, 'Can', 'Your cart is empty.'],
    ['keeps the cart when nothing else happened', false, null, 'Mouse'],
    ['keeps the cart after another change', false, 'Can', 'Mouse'],
  ] as const) {
    test(`a tab that was awake for the first save ${name}`, async ({ page, context }) => {
      await open(page, '/');
      const other = await context.newPage();
      await other.addInitScript(() => {
        window.addEventListener('storage', (event) => {
          if (document.body.hasAttribute('data-asleep')) event.stopImmediatePropagation();
          else document.body.setAttribute('data-heard', event.newValue ?? '');
        });
      });
      await open(other, '/qa-lab');
      await other.locator('#main-scroll').getByRole('button', { name: 'Add to cart: Mouse' }).click();
      expect(await savedRecord(other)).toBeNull();

      await (await openPanel(page)).getByLabel('Your name').fill('Ayşe');
      await expect(other.locator('body')).toHaveAttribute('data-heard', /Ayşe/);
      await other.evaluate(() => document.body.setAttribute('data-asleep', ''));
      if (isReset) await reset(page);
      if (newName) await (await openPanel(page)).getByLabel('Your name').fill(newName);
      await wakeUp(other);

      await expect(other.getByTestId('lab-cart-items')).toHaveText(cart);
      const panel = await openPanel(other);
      await expect(panel.getByTestId('profile-name')).toHaveText(newName ?? (isReset ? 'Guest' : 'Ayşe'));
      await expect(other.getByTestId('lab-cart-items')).toHaveText(cart);
    });
  }

  test('a tab that slept through a reset and a new start does not bring the old record back', async ({ page, context }) => {
    await open(page, '/');
    await (await openPanel(page)).getByLabel('Your name').fill('Ayşe');
    const other = await context.newPage();
    await other.addInitScript(() => window.addEventListener('storage', (event) => event.stopImmediatePropagation()));
    await open(other, '/');
    const panel = await openPanel(other);
    await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');

    await reset(page);
    await (await openPanel(page)).locator('label', { hasText: /^DEV$/ }).click();
    await wakeUp(other);
    await expect(panel.getByTestId('profile-name')).toHaveText('Guest');
    await panel.getByLabel('Your specialty (optional)').selectOption({ index: 1 });
    expect(await record(other)).toMatchObject({ name: '', character: 'dev' });
  });

  test('a return to the tab keeps the cart when nothing changed', async ({ page }) => {
    await open(page, '/qa-lab');
    await reportBug(page, 'Mouse', null, 'stock check');
    await wakeUp(page);
    await (await openPanel(page)).getByLabel('Your name').fill('Ayşe');
    await expect(page.getByTestId('lab-cart-items')).toHaveText('Mouse');
    await expect(page.locator('[data-finding]')).toHaveCount(1);
  });

  test('progress that could not be saved survives a return to the tab', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('full', 'QuotaExceededError');
      };
    });
    await open(page, '/');
    const panel = await openPanel(page);
    await panel.getByLabel('Your name').fill('Ayşe');
    await wakeUp(page);
    await panel.locator('label', { hasText: /^QA$/ }).click();
    await expect(panel.getByTestId('profile-role')).toHaveText('QA');
    await expect(panel.getByTestId('profile-name')).toHaveText('Ayşe');
  });
});

test.describe('saved finding', () => {
  test('lists the cart products in the order they were added, also after a refresh', async ({ page }) => {
    await open(page, '/qa-lab');
    const main = page.locator('#main-scroll');
    // The reverse of the catalog order.
    await main.getByRole('button', { name: 'Add to cart: Mouse' }).click();
    await main.getByRole('button', { name: 'Add to cart: Headphones' }).click();
    await main.getByRole('radio', { name: 'stock check' }).check();
    await main.getByRole('button', { name: 'Report', exact: true }).click();
    const finding = main.locator('[data-finding="stock"]');
    await expect(finding).toContainText('Mouse + Headphones');

    await page.reload();
    await expect(finding).toContainText('Mouse + Headphones');
  });
});

test.describe('character and tasks', () => {
  const taskState = (panel: Locator, id: string) => panel.locator(`[data-task="${id}"]`);

  test('is used with the keyboard and keeps the character and sub-role after a refresh', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, '/');
    let panel = await openPanel(page);
    await expect(panel.getByTestId('profile-task-count')).toHaveText('0/6 done');
    await expect(panel.getByRole('radio')).toHaveCount(8);

    await panel.getByLabel('Your name').focus();
    await page.keyboard.press('Tab');
    await expect(panel.getByRole('radio', { name: 'Lead' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    const group = panel.getByRole('group', { name: 'Choose your character' });
    await expect(group.getByRole('radio', { name: 'QA' })).toBeChecked();
    await expect(group.getByRole('radio', { checked: true })).toHaveCount(1);
    await page.keyboard.press('Tab');
    const subRole = panel.getByLabel('Your specialty (optional)');
    await expect(subRole).toBeFocused();
    await subRole.selectOption('Automation');
    await expect(panel.getByTestId('profile-role')).toHaveText('QA · Automation');
    await expect(panel.getByTestId('profile-hint')).toContainText('Run the tests, then ask what they do not cover.');
    await expect(panel.getByTestId('profile-task-count')).toHaveText('1/7 done');
    await expect(taskState(panel, 'choose_character')).toHaveText('Done: Choose your character');
    await expect(taskState(panel, 'find_all_bugs')).toHaveText('Not done: Find all four bugs');

    await page.reload();
    await expect(page.getByTestId('profile-name').first()).toBeAttached();
    panel = await openPanel(page);
    await expect(panel.getByRole('radio', { name: 'QA' })).toBeChecked();
    await expect(panel.getByTestId('profile-role')).toHaveText('QA · Automation');

    await panel.getByRole('radio', { name: 'PO' }).press('Space');
    await expect(panel.getByTestId('profile-role')).toHaveText('PO');
    await expect(subRole).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('gives each character its own sub-role back when arrow keys pass over it', async ({ page }) => {
    await open(page, '/');
    const panel = await openPanel(page);
    const role = panel.getByTestId('profile-role');
    const subRole = panel.getByLabel('Your specialty (optional)');
    const radio = (name: string) => panel.getByRole('radio', { name, exact: true });

    await panel.locator('label', { hasText: /^QA$/ }).click();
    await subRole.selectOption('Automation');

    await radio('QA').focus();
    await page.keyboard.press('ArrowUp');
    await expect(radio('DEV')).toBeChecked();
    await expect(role).toHaveText('DEV');
    await expect(subRole).toHaveValue('');
    await page.keyboard.press('ArrowDown');
    await expect(radio('QA')).toBeChecked();
    await expect(role).toHaveText('QA · Automation');
    await expect(subRole).toHaveValue('automation');

    // Reset forgets the remembered sub-roles too.
    await page.keyboard.press('ArrowUp');
    await panel.getByRole('button', { name: 'Reset progress' }).click();
    await panel.locator('label', { hasText: /^QA$/ }).click();
    await expect(role).toHaveText('QA');
    await expect(subRole).toHaveValue('');
  });

  test('keeps 3 of 7 tasks when QA becomes PM', async ({ page }) => {
    await open(page, '/');
    await page.evaluate(
      ([key, record]) => window.localStorage.setItem(key!, record!),
      [
        PROGRESS_KEY,
        JSON.stringify({ version: 1, character: 'qa', openedRules: ['stock', 'expiry', 'minimum', 'discount'] }),
      ],
    );
    await page.reload();
    await expect(page.getByTestId('profile-name').first()).toBeAttached();
    await expect((await openPanel(page)).getByTestId('profile-task-count')).toHaveText('2/7 done');
    if (await page.getByRole('button', { name: 'Close profile' }).isVisible()) await page.keyboard.press('Escape');

    await runFromPalette(page);
    const panel = await openPanel(page);
    await expect(panel.getByTestId('profile-task-count')).toHaveText('3/7 done');
    await panel.locator('label', { hasText: /^PM$/ }).click();
    await expect(panel.getByTestId('profile-task-count')).toHaveText('3/7 done');
    await expect(taskState(panel, 'pick_must_fix')).toBeVisible();
    await expect(panel.getByTestId('profile-summary')).toHaveText(
      'Findings0DecisionNot made yetReportMissing: decision',
    );
  });

  test('leaves the decision out of the HR summary, and brings it back for a role that decides', async ({ page }) => {
    await open(page, '/');
    await page.evaluate(
      ([key, record]) => window.localStorage.setItem(key!, record!),
      [PROGRESS_KEY, JSON.stringify({ version: 1, character: 'hr', decision: 'publish' })],
    );
    await page.reload();
    await expect(page.getByTestId('profile-name').first()).toBeAttached();
    const panel = await openPanel(page);
    const summary = panel.getByTestId('profile-summary');
    await expect(summary).toHaveText('Findings0ReportReady');

    await panel.locator('label', { hasText: /^Lead$/ }).click();
    await expect(summary).toHaveText('Findings0DecisionNot made yetReportMissing: decision');
    await panel.locator('label', { hasText: /^QA$/ }).click();
    await expect(summary).toContainText('DecisionPublish');
  });

  test('lets Other try the task of a role', async ({ page }) => {
    await open(page, '/');
    const panel = await openPanel(page);
    await panel.locator('label', { hasText: /^Other$/ }).click();
    await panel.getByLabel('Role to try').selectOption('DEV');
    await expect(taskState(panel, 'try_role_task')).toContainText(
      'DEV: Show the root cause of a bug in the terminal',
    );
  });

  test('finishes the HR task when a featured project is opened', async ({ page, context, isMobile }) => {
    await context.route(/^https:/, (route) => route.abort());
    await open(page, '/projects');
    let panel = await openPanel(page);
    await panel.locator('label', { hasText: /^HR$/ }).click();
    await expect(panel.getByTestId('profile-task-count')).toHaveText('1/3 done');
    if (await page.getByRole('button', { name: 'Close profile' }).isVisible()) await page.keyboard.press('Escape');
    await page.locator('#main-scroll a[target="_blank"]').first().click({ button: isMobile ? 'left' : 'middle' });
    panel = await openPanel(page);
    await expect(panel.getByTestId('profile-task-count')).toHaveText('2/3 done');
  });

  for (const { language, specialty, done, characters } of [
    {
      language: 'en' as const,
      specialty: 'Your specialty (optional)',
      done: 'done',
      characters: ['Lead', 'DEV', 'QA', 'Analyst', 'PM', 'PO', 'HR', 'Other'],
    },
    {
      language: 'tr' as const,
      specialty: 'Alt rol (isteğe bağlı)',
      done: 'tamam',
      characters: ['Lider', 'DEV', 'QA', 'Analist', 'PM', 'PO', 'İK', 'Diğer'],
    },
  ]) {
    test(`never scrolls the panel or the page sideways (${language}), with every sub-role`, async ({ page, isMobile }) => {
      if (isMobile) await page.setViewportSize({ width: 360, height: 740 });
      await open(page, '/');
      await page.locator('select:visible').first().selectOption(language);
      const panel = await openPanel(page);

      // The layout clips its own overflow, so the document alone would not show what spills out of the content.
      async function expectNoSideways(state: string) {
        for (const [name, target] of [
          ['panel', panel],
          ['content', page.locator('#main-scroll')],
          ['document', page.locator('html')],
        ] as const) {
          const overflow = await target.evaluate((element) => element.scrollWidth - element.clientWidth);
          expect(overflow, `${language} ${state}: ${name}`).toBeLessThanOrEqual(0);
        }
      }

      for (const [index, id] of CHARACTER_IDS.entries()) {
        const character = characters[index]!;
        const total = id === 'lead' ? 4 : id === 'hr' ? 3 : 7;
        await panel.locator('label', { hasText: new RegExp(`^${character}$`) }).click();
        await expect(panel.getByTestId('profile-task-count')).toHaveText(`1/${total} ${done}`);
        await expectNoSideways(character);

        const select = panel.getByLabel(specialty);
        const subRoles = CHARACTER_SUB_ROLES[id];
        await expect(select).toHaveCount(subRoles.length > 0 ? 1 : 0);
        for (const subRole of subRoles) {
          await select.selectOption(subRole);
          await expect(select).toHaveValue(subRole);
          await expect(panel.getByTestId('profile-role')).toHaveText(`${character} · ${CONTENT[language].translations.subRoles[subRole]}`);
          await expectNoSideways(`${character} ${subRole}`);
        }
      }
    });
  }

  test('keeps the focus in the phone panel and returns it on close', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the desktop panel is always open');
    await open(page, '/');
    await openPanel(page);
    const close = page.getByRole('button', { name: 'Close profile' });
    const reset = page.locator('aside:visible').getByRole('button', { name: 'Reset progress' });
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(reset).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await close.evaluate((element) => element.blur());
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Open profile' })).toBeFocused();
    await expect(close).toHaveCount(0);

    await openPanel(page);
    await page.keyboard.press('Control+k');
    await expect(page.getByPlaceholder(/./).last()).toBeFocused();
    await expect(close).toHaveCount(0);
  });
});

test.describe('run-tests', () => {
  test('prints the real result from the terminal', async ({ page }) => {
    await open(page, '/about');
    const terminal = page.getByPlaceholder("Type 'help' for commands...");
    await terminal.fill('run-tests');
    await terminal.press('Enter');
    await expectTestRun(page, RUN_EN);
    const record = JSON.parse((await savedRecord(page)) ?? 'null');
    expect(record.testResults.map((result: { status: string }) => result.status)).toEqual([
      'pass', 'pass', 'pass', 'fail', 'fail', 'fail',
    ]);
  });

  test('uses the current language and reopens the terminal from the palette', async ({ page }) => {
    await open(page, '/');
    await page.locator('select:visible').first().selectOption('tr');
    const terminal = page.getByPlaceholder(/help/);
    await page.locator('button:has(svg.lucide-circle-minus)').click();
    await expect(terminal).toHaveCount(0);
    await runFromPalette(page);
    await expect(terminal).toBeVisible();
    await expectTestRun(page, RUN_TR);
  });
});

test.describe('forms', () => {
  test('contact form confirms and clears', async ({ page }) => {
    await open(page, '/contact');
    const form = page.locator('#main-scroll form');
    await form.getByPlaceholder('IDENT_CODE_OR_NAME').fill('Test');
    await form.getByPlaceholder('USER@DOMAIN.COM').fill('test@example.com');
    await form.locator('textarea').fill('Hello');
    await form.locator('button[type="submit"]').click();
    await expect(page.getByText('Uplink Successful')).toBeVisible();
    await expect(form.locator('textarea')).toHaveValue('');
  });

  test('feedback form confirms and closes', async ({ page, isMobile }) => {
    await open(page, '/');
    if (isMobile) await page.locator('button:has(svg.lucide-menu)').click();
    await page.getByRole('button', { name: 'Report Issue' }).locator('visible=true').click();
    await expect(page.getByText('Feedback // Bug Report')).toBeVisible();
    await page.getByPlaceholder('Agent Name').fill('Test');
    await page.getByPlaceholder('agent@hq.com').fill('test@example.com');
    await page.getByPlaceholder(/Describe the anomaly/).fill('Hello');
    await page.getByRole('button', { name: 'Initiate Upload' }).click();
    await expect(page.getByText('Mail Draft Ready')).toBeVisible();
    await expect(page.getByText('Feedback // Bug Report')).toHaveCount(0);
  });
});
