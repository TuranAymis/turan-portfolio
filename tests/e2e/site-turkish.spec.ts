import { expect, test, type Page } from '@playwright/test';
import { open, trackErrors } from './helpers';

const TITLES = [
  { path: '/', en: 'Turan Aymis - Senior Software QA Engineer | Portfolio', tr: 'Turan Aymis - Kıdemli Yazılım KG Mühendisi | Portfolyo' },
  { path: '/about', en: 'About Turan Aymis | QA Automation Expert', tr: 'Turan Aymis Hakkında | KG Otomasyon Uzmanı' },
  { path: '/skills', en: 'QA Skills & Tech Stack | Playwright, Selenium, Appium', tr: 'KG Yetenekleri ve Teknolojiler | Playwright, Selenium, Appium' },
  { path: '/experience', en: 'Work Experience | Monster Notebook, Doğuş Technology, Akbank', tr: 'İş Deneyimi | Monster Notebook, Doğuş Teknoloji, Akbank' },
  { path: '/contact', en: 'Contact Turan Aymis | Hire a Senior QA Engineer', tr: 'Turan Aymis ile İletişim | Kıdemli KG Mühendisi' },
];

const chooseLanguage = (page: Page, language: 'en' | 'tr') =>
  page.locator('select:visible').first().selectOption(language);

test.describe('tab title and description', () => {
  for (const route of TITLES) {
    test(`${route.path} follows the chosen language`, async ({ page }) => {
      await open(page, route.path);
      const description = page.locator('meta[name="description"]');
      await expect(page).toHaveTitle(route.en);
      const english = await description.getAttribute('content');

      await chooseLanguage(page, 'tr');
      await expect(page).toHaveTitle(route.tr);
      await expect(description).not.toHaveAttribute('content', english!);

      await chooseLanguage(page, 'en');
      await expect(page).toHaveTitle(route.en);
      await expect(description).toHaveAttribute('content', english!);
    });
  }
});

test.describe('loading screen', () => {
  for (const [language, expected, other] of [
    ['tr', ['Sinir bağlantısı kuruluyor...', 'MODÜLLER YÜKLENİYOR'], 'Initializing Neural Link...'],
    ['en', ['Initializing Neural Link...', 'LOADING MODULES'], 'Sinir bağlantısı kuruluyor...'],
  ] as const) {
    test(`is in the saved language from the start (${language})`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.addInitScript((value) => window.localStorage.setItem('site-language', value), language);
      // Hold the page's own script back so the loading screen stays up.
      let release = () => {};
      const held = new Promise<void>((resolve) => { release = resolve; });
      await page.route('**/assets/AboutPage-*.js', async (route) => {
        await held;
        await route.continue();
      });

      await page.goto('/about', { waitUntil: 'commit' });
      for (const text of expected) await expect(page.getByText(text, { exact: true })).toBeVisible();
      await expect(page.getByText(other)).toHaveCount(0);
      // Turkish capitals need the language on the screen itself: "i" becomes "İ".
      await expect(page.locator(`div[lang="${language}"]`)).toBeVisible();
      release();
      expect(errors).toEqual([]);
    });
  }
});

test.describe('texts on the home and about pages', () => {
  test('are Turkish when Turkish is chosen', async ({ page }) => {
    await open(page, '/');
    await chooseLanguage(page, 'tr');
    await expect(page.locator('#main-scroll')).toContainText('SİSTEM DURUMU: ÇEVRİMİÇİ');
    await expect(page.getByAltText('Turan Aymis profil fotoğrafı')).toBeAttached();

    await open(page, '/about');
    for (const text of ['Nadirlik: Nadir', 'Nadirlik: Efsanevi', 'Nadirlik: Sıra dışı', 'KG Mühendisi']) {
      await expect(page.getByText(text, { exact: true })).toBeVisible();
    }
    await expect(page.getByAltText('Karakter görseli')).toBeAttached();
    await expect(page.locator('body')).not.toContainText('Rarity');
  });
});

test.describe('contact form', () => {
  for (const [language, texts] of [
    ['en', { name: 'IDENT_CODE_OR_NAME', email: 'USER@DOMAIN.COM', message: '> INITIATE TRANSMISSION SEQUENCE...', emailLink: 'EMAIL', callLink: 'CALL', toast: 'Uplink Successful' }],
    ['tr', { name: 'ADINIZ', email: 'AD@ORNEK.COM', message: '> MESAJINIZI YAZIN...', emailLink: 'E-POSTA', callLink: 'ARA', toast: 'Bağlantı kuruldu' }],
  ] as const) {
    test(`hints, links and confirmation are in the chosen language (${language})`, async ({ page }) => {
      await open(page, '/contact');
      await chooseLanguage(page, language);
      const content = page.locator('#main-scroll');
      await expect(content.locator('a[href^="mailto:"]')).toHaveText(texts.emailLink);
      await expect(content.locator('a[href^="tel:"]')).toHaveText(texts.callLink);

      await content.getByPlaceholder(texts.name, { exact: true }).fill('Şule Işık');
      await content.getByPlaceholder(texts.email, { exact: true }).fill('test@example.com');
      await content.getByPlaceholder(texts.message, { exact: true }).fill('Merhaba');
      await content.locator('button[type="submit"]').click();
      await expect(page.getByText(texts.toast, { exact: true })).toBeVisible();
      await expect(content.locator('textarea')).toHaveValue('');
    });
  }
});
