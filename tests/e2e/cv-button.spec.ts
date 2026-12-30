import { expect, test, type Page } from '@playwright/test';
import { open } from './helpers';

const PAGES = ['/', '/about', '/skills', '/experience', '/projects', '/qa-lab', '/contact'];
const DESKTOPS = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
];
const PHONES = [
  { width: 360, height: 640 },
  { width: 412, height: 839 },
];
const TABLET = { width: 768, height: 1024 };

const visibleCv = (page: Page) => page.locator('a[href="/resume.pdf"]:visible');

test.describe('one CV link per page', () => {
  test.skip(({ isMobile }) => isMobile, 'viewport is set by the test');

  for (const viewport of DESKTOPS) {
    for (const language of ['en', 'tr'] as const) {
      test(`desktop ${viewport.width}x${viewport.height} (${language}): only the left menu has it`, async ({ page }) => {
        await page.setViewportSize(viewport);
        for (const path of PAGES) {
          await open(page, path);
          if (language === 'tr') await page.locator('select:visible').first().selectOption('tr');
          await expect(visibleCv(page)).toHaveCount(1);
          await expect(page.locator('#main-scroll a[href="/resume.pdf"]:visible')).toHaveCount(0);
        }
      });
    }
  }

  test('tablet 768x1024: exactly one', async ({ page }) => {
    await page.setViewportSize(TABLET);
    for (const path of ['/', '/about']) {
      await open(page, path);
      await expect(visibleCv(page)).toHaveCount(1);
    }
  });

  for (const viewport of PHONES) {
    test(`phone ${viewport.width}x${viewport.height}: one on home and about, none hidden-but-reachable`, async ({ page }) => {
      await page.setViewportSize(viewport);
      for (const path of ['/', '/about']) {
        await open(page, path);
        await expect(visibleCv(page)).toHaveCount(1);
        await expect(page.locator('#main-scroll a[href="/resume.pdf"]:visible')).toHaveCount(1);
      }
      await open(page, '/skills');
      await expect(visibleCv(page)).toHaveCount(0);
    });
  }

  test('the visible link downloads resume.pdf', async ({ page }) => {
    await page.setViewportSize(DESKTOPS[0]!);
    await open(page, '/about');
    const [download] = await Promise.all([page.waitForEvent('download'), visibleCv(page).click()]);
    expect(download.suggestedFilename()).toBe('resume.pdf');
  });

  test('the right panel keeps contact and reset, without a CV link', async ({ page }) => {
    await page.setViewportSize(DESKTOPS[0]!);
    await open(page, '/');
    const panel = page.locator('aside:visible').filter({ has: page.getByTestId('profile-name') });
    await expect(panel.locator('a[href="/resume.pdf"]')).toHaveCount(0);
    await expect(panel.getByRole('link', { name: 'Contact' })).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Reset progress' })).toBeVisible();
  });
});
