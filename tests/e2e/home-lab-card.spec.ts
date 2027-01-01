import { expect, test, type Page } from '@playwright/test';
import { open } from './helpers';

const CARD_TITLE = { en: 'Make the release call, 3 minutes', tr: 'Yayın kararını sen ver, 3 dakika' } as const;
const ROLE = { en: '"Senior Software QA Engineer"', tr: '"Kıdemli Yazılım KG Mühendisi"' } as const;

const DESKTOPS = [
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 950 },
];
// Lower (or, at 1024, narrower) windows: the name must still clear the open terminal.
const SHORT_DESKTOPS = [
  { width: 1280, height: 650 },
  { width: 1366, height: 650 },
  { width: 1024, height: 768 },
  { width: 1024, height: 801 },
  { width: 1024, height: 860 },
];
const PHONES = [
  { width: 360, height: 640 },
  { width: 412, height: 839 },
];

const card = (page: Page) => page.locator('#main-scroll a[href="/qa-lab"]');

/** Bottom edge of an element, after the page's entry animation has stopped moving it. */
async function bottomOf(page: Page, selector: ReturnType<typeof card>): Promise<number> {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ),
  );
  const box = await selector.boundingBox();
  if (!box) throw new Error('element is not on screen');
  return box.y + box.height;
}

const terminalTop = async (page: Page) => {
  const header = page.getByRole('button', { name: /Minimize|küçült/i });
  await expect(header).toBeVisible();
  return header.evaluate((el) => el.closest('.fixed')!.getBoundingClientRect().top);
};

test.describe('QA Lab card on a desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop sizes');

  for (const viewport of [...DESKTOPS, ...SHORT_DESKTOPS]) {
    for (const language of ['en', 'tr'] as const) {
      test(`card and name need no scrolling at ${viewport.width}x${viewport.height} (${language})`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await open(page, '/');
        await page.locator('select:visible').first().selectOption(language);

        await expect(card(page)).toHaveCount(1);
        await expect(card(page)).toContainText(CARD_TITLE[language]);
        const top = await terminalTop(page);
        expect(await bottomOf(page, card(page))).toBeLessThanOrEqual(top);
        expect(await bottomOf(page, page.getByRole('heading', { name: 'TURAN AYMIS' }))).toBeLessThanOrEqual(top);
        if (viewport.width === 1280 && viewport.height === 720) {
          const role = page.locator('#main-scroll').getByText(ROLE[language], { exact: true });
          expect(await bottomOf(page, role)).toBeLessThanOrEqual(top);
        }
      });
    }
  }
});

test.describe('QA Lab card on a phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone sizes');

  for (const viewport of PHONES) {
    test(`name and title come first at ${viewport.width}x${viewport.height}, the card opens the lab`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page, '/');

      await expect(card(page)).toHaveCount(1);
      const name = page.getByRole('heading', { name: 'TURAN AYMIS' });
      const role = page.locator('#main-scroll').getByText(ROLE.en, { exact: true });
      expect(await bottomOf(page, name)).toBeLessThanOrEqual(viewport.height);
      expect(await bottomOf(page, role)).toBeLessThanOrEqual(viewport.height);
      const nameBottom = await bottomOf(page, name);
      const roleBottom = await bottomOf(page, role);
      const box = await card(page).boundingBox();
      if (!box) throw new Error('card is not on screen');
      expect(box.y, 'card below the name').toBeGreaterThanOrEqual(nameBottom);
      expect(box.y, 'card below the title').toBeGreaterThanOrEqual(roleBottom);
      // The scroll container hides horizontal overflow, so the document itself never grows.
      const overflow = await page.locator('#main-scroll').evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(overflow, 'horizontal overflow').toBeLessThanOrEqual(0);

      await card(page).click();
      await expect(page).toHaveURL(/\/qa-lab$/);
    });
  }
});

test.describe('home actions', () => {
  test('CV download and section buttons still work', async ({ page }) => {
    await open(page, '/');
    const main = page.locator('#main-scroll');

    const download = page.waitForEvent('download');
    await page.locator('a[href="/resume.pdf"]:visible').click();
    expect((await download).url()).toContain('/resume.pdf');

    await main.getByRole('button', { name: 'View Specs' }).click();
    await expect(page).toHaveURL(/\/skills$/);
    await page.goBack();
    await main.getByRole('button', { name: 'View Projects' }).click();
    await expect(page).toHaveURL(/\/projects$/);
  });
});
