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
      // The 2 s intro comes first, and the page's code can arrive seconds late while many browsers start; same limit as open().
      for (const text of expected) await expect(page.getByText(text, { exact: true })).toBeVisible({ timeout: 10_000 });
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

test('the feedback window opens a Turkish e-mail draft', async ({ page, isMobile }) => {
  await open(page, '/');
  await chooseLanguage(page, 'tr');
  if (isMobile) await page.locator('button:has(svg.lucide-menu)').click();
  await page.getByRole('button', { name: 'Sorun Bildir' }).locator('visible=true').click();
  await expect(page.getByRole('dialog', { name: 'Geri Bildirim // Hata Raporu' })).toBeVisible();
  await page.getByPlaceholder('Ajan Adı').fill('Şule Işık');
  await page.getByPlaceholder('ajan@merkez.com').fill('test@example.com');
  await page.getByRole('button', { name: 'özellik', exact: true }).click();
  await page.getByPlaceholder(/Anomaliyi/).fill('Çok güzel');

  // The browser hands the link to an e-mail app; read it on its way out.
  const client = await page.context().newCDPSession(page);
  await client.send('Page.enable');
  const requested = new Promise<string>((resolve) =>
    client.on('Page.frameRequestedNavigation', ({ url }) => resolve(url)));
  await page.getByRole('button', { name: 'Yüklemeyi Başlat' }).click();
  const link = decodeURIComponent(await requested);
  expect(link).toContain('subject=[QA Portfolio] ÖZELLİK isteği, gönderen: Şule Işık');
  expect(link).toContain('body=Bildiren: Şule Işık\r\nE-posta: test@example.com\r\nTür: özellik\r\n\r\nMesaj:\r\nÇok güzel');
  await expect(page.getByText('E-posta Taslağı Hazır')).toBeVisible();
});

test.describe('a message too long for an e-mail link', () => {
  /** Every link the page hands to an e-mail app from now on. */
  const trackMailLinks = async (page: Page) => {
    const links: string[] = [];
    const client = await page.context().newCDPSession(page);
    await client.send('Page.enable');
    client.on('Page.frameRequestedNavigation', ({ url }) => links.push(url));
    return links;
  };

  for (const [language, texts] of [
    ['en', { warning: /too long for an e-mail draft/, contactToast: 'Uplink Successful', report: 'Report Issue', feedbackToast: 'Mail Draft Ready' }],
    ['tr', { warning: /e-posta taslağı için çok uzun/, contactToast: 'Bağlantı kuruldu', report: 'Sorun Bildir', feedbackToast: 'E-posta Taslağı Hazır' }],
  ] as const) {
    for (const form of ['contact form', 'feedback window'] as const) {
      test(`is kept and explained, and goes out once shortened (${form}, ${language})`, async ({ page, isMobile }) => {
        const isContact = form === 'contact form';
        await open(page, isContact ? '/contact' : '/');
        await chooseLanguage(page, language);
        if (!isContact) {
          if (isMobile) await page.locator('button:has(svg.lucide-menu)').click();
          await page.getByRole('button', { name: texts.report }).locator('visible=true').click();
        }
        const area = isContact ? page.locator('#main-scroll') : page.getByRole('dialog').filter({ has: page.locator('textarea') });
        const toast = page.getByText(isContact ? texts.contactToast : texts.feedbackToast, { exact: true });
        const message = area.locator('textarea');
        const submit = area.locator('button[type="submit"]');
        const links = await trackMailLinks(page);
        const long = 'ş'.repeat(400);

        await area.locator('input[type="text"]').fill('Şule Işık');
        await area.locator('input[type="email"]').fill('test@example.com');
        await message.fill(long);
        await submit.click();
        await expect(area.getByRole('alert')).toHaveText(texts.warning);
        await expect(area.getByRole('alert')).toBeInViewport({ ratio: 1 });
        await expect(message).toHaveValue(long);
        await expect(toast).toHaveCount(0);
        expect(links).toEqual([]);

        await message.fill('Merhaba');
        await expect(area.getByRole('alert')).toHaveCount(0);
        await submit.click();
        await expect(toast).toBeVisible();
        await expect.poll(() => links.length).toBe(1);
        expect(links[0]).toMatch(/^mailto:.*Merhaba$/);
      });
    }
  }
});

// Card texts on the skills, work history and projects pages.
for (const [language, texts] of [
  ['en', {
    skills: ['PASSING: ', 'Initializing environment...', 'Loading mocks...', 'Dependencies loaded.', 'PASSED'],
    running: 'Running Selenium...',
    areas: { manualtesting: 'Manual Testing', apitesting: 'API Testing', aitesting: 'AI/LLM Testing' },
    runningArea: 'Running Manual Testing...',
    labels: ['Framework', 'Scope'],
    history: ['Software QA Engineer', 'via Quality Museum', 'Akbank via Netaş', 'API Integration', 'Process Management', 'Documentation', 'Functional / UAT', 'Manual', 'Mobile Testing', 'Test Management', 'Mobile Banking'],
    cloning: 'Cloning...',
    opening: 'Opening...',
  }],
  ['tr', {
    skills: ['GEÇEN: ', 'Ortam hazırlanıyor...', 'Sahte veriler yükleniyor...', 'Bağımlılıklar yüklendi.', 'GEÇTİ'],
    running: 'Selenium çalışıyor...',
    areas: { manualtesting: 'Manuel Test', apitesting: 'API Testi', aitesting: 'AI/LLM Testi' },
    runningArea: 'Manuel Test çalışıyor...',
    labels: ['Araç', 'Kapsam'],
    history: ['Yazılım KG Mühendisi', 'Quality Museum aracılığıyla', 'Akbank (Netaş aracılığıyla)', 'API Entegrasyonu', 'Süreç Yönetimi', 'Dokümantasyon', 'Fonksiyonel / UAT', 'Manuel', 'Mobil Test', 'Test Yönetimi', 'Mobil Bankacılık'],
    cloning: 'Kod açılıyor...',
    opening: 'Açılıyor...',
  }],
] as const) {
  test.describe(`card texts (${language})`, () => {
    const turkish = language === 'tr';
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => window.localStorage.setItem('site-language', value), language);
    });

    test('skills page', async ({ page }) => {
      await open(page, '/skills');
      const content = page.locator('#main-scroll');
      for (const text of texts.skills) await expect(content).toContainText(text);
      if (turkish) {
        for (const english of [/PASSING/, /Initializing environment/, /Loading mocks/, /Dependencies loaded/, /PASSED/]) {
          await expect(content).not.toContainText(english);
        }
      }
      for (const name of Object.values(texts.areas)) await expect(content.getByText(name, { exact: true })).toBeVisible();
      if (turkish) await expect(content).not.toContainText(/Manual Testing|API Testing|LLM Testing/);
      await content.getByText('selenium.spec.ts').click();
      await expect(page.getByText(texts.running, { exact: true })).toBeVisible();
      await content.getByText('manualtesting.spec.ts').click();
      await expect(page.getByText(texts.runningArea, { exact: true })).toBeVisible();
    });

    test('work history with the details open', async ({ page }) => {
      await open(page, '/experience');
      const content = page.locator('#main-scroll');
      const closed = content.getByRole('button', { name: turkish ? 'Proje Detaylarını Gör' : 'View Project Details' });
      await expect(closed).toHaveCount(3);
      while (await closed.count()) await closed.first().click();

      for (const label of texts.labels) await expect(content.getByText(label, { exact: true })).toHaveCount(6);
      for (const text of texts.history) await expect(content).toContainText(text);
      if (turkish) {
        for (const label of ['Framework', 'Scope']) await expect(content.getByText(label, { exact: true })).toHaveCount(0);
        // "Framework" and "framework'üne" stay part of the Turkish sentences, so only whole labels count above.
        for (const english of [/Software QA Engineer/, /\bvia\b/, /API Integration/, /Process Management/, /Documentation/, /Functional/, /\bManual\b/, /Mobile Testing/, /Test Management/, /Mobile Banking/, /E2E \+ Regression/, /Backend API/]) {
          await expect(content).not.toContainText(english);
        }
      }
    });

    test('projects page', async ({ page, context }) => {
      // The project links leave the site; answer them locally.
      await context.route((url) => url.hostname !== 'localhost', (route) => route.fulfill({ body: '' }));
      await open(page, '/projects');
      const content = page.locator('#main-scroll');
      await content.locator('a[href^="https://github.com/"]').first().click();
      await expect(page.getByText(texts.cloning, { exact: true })).toBeVisible();
      await content.locator('a[target="_blank"]:not([href^="https://github.com/"])').first().click();
      await expect(page.getByText(texts.opening, { exact: true })).toBeVisible();
      if (turkish) await expect(page.getByText(/Cloning\.\.\.|Opening\.\.\./)).toHaveCount(0);
    });
  });
}

// From a phone to a desktop: the cards are narrowest where a new column appears next to the side bar.
for (const language of ['en', 'tr'] as const) {
  for (const width of [360, 768, 1024, 1366, 1440]) {
    test(`the skill cards (${language}) fit a ${width} px screen and the stamp covers no line`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 360 ? 800 : 813 });
      await page.addInitScript((value) => window.localStorage.setItem('site-language', value), language);
      await open(page, '/skills');
      const content = page.locator('#main-scroll');
      const passed = language === 'tr' ? 'GEÇTİ' : 'PASSED';
      await expect(content.getByText(passed, { exact: true }).first()).toBeAttached();

      // The header counts the skills, so a renamed card cannot drop out of the measurement unnoticed.
      const header = await content.getByText(language === 'tr' ? /GEÇEN: \d+/ : /PASSING: \d+/).innerText();
      const cards = Number(header.match(/\d+/)![0]);
      expect(cards).toBeGreaterThan(0);
      const boxes = content.getByTestId('skill-console');
      await expect(boxes).toHaveCount(cards);
      await expect(content.getByTestId('skill-line')).toHaveCount(cards * 5);
      expect(await content.getByTestId('skill-stamp').count()).toBeGreaterThan(0);

      const problems = await content.evaluate(async (root) => {
        await document.fonts.ready;
        const found: string[] = [];
        if (root.scrollWidth > root.clientWidth) found.push('page scrolls sideways');
        const textRects = (node: Node) => {
          const range = document.createRange();
          range.selectNodeContents(node);
          return [...range.getClientRects()];
        };
        for (const box of root.querySelectorAll<HTMLElement>('[data-testid="skill-console"]')) {
          const name = box.querySelector('.text-yellow-400')?.textContent ?? '';
          const frame = box.getBoundingClientRect();
          const outside = (rect: DOMRect) =>
            rect.left < frame.left || rect.right > frame.right || rect.top < frame.top || rect.bottom > frame.bottom;
          const lines = [...box.querySelectorAll('[data-testid="skill-line"]')].flatMap(textRects);
          if (lines.some(outside)) found.push(`${name}: text leaves the box`);
          // The bounding box of the stamp includes its rotation.
          const stamp = box.querySelector('[data-testid="skill-stamp"]')?.getBoundingClientRect();
          if (!stamp) continue;
          if (outside(stamp)) found.push(`${name}: stamp leaves the box`);
          if (lines.some((line) => line.right > stamp.left && line.left < stamp.right && line.bottom > stamp.top && line.top < stamp.bottom)) {
            found.push(`${name}: stamp covers a line`);
          }
        }
        return found;
      });
      expect(problems).toEqual([]);
    });
  }
}
