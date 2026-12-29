import { expect, test, type Page } from '@playwright/test';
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
  await page.getByText('Run Automation Suite').click();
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

  test('downloads the CV and opens the contact page', async ({ page }) => {
    await open(page, '/');
    const panel = await openPanel(page);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'Download CV' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('resume.pdf');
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

  test('prints the real result from the home page button', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'INITIALIZE SEQUENCE' }).click();
    await expectTestRun(page, RUN_EN);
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
