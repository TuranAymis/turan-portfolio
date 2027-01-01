import { expect, test } from '@playwright/test';
import { open, trackErrors } from './helpers';

const ROUTES = [
  { path: '/', title: /Senior Software QA Engineer/, canonical: 'https://turanaymis.com/' },
  { path: '/about', title: /About Turan Aymis/, canonical: 'https://turanaymis.com/about' },
  { path: '/skills', title: /QA Skills & Tech Stack/, canonical: 'https://turanaymis.com/skills' },
  { path: '/experience', title: /Work Experience/, canonical: 'https://turanaymis.com/experience' },
  { path: '/projects', title: /Projects/, canonical: 'https://turanaymis.com/projects' },
  { path: '/qa-lab', title: /QA Lab/, canonical: 'https://turanaymis.com/qa-lab' },
  { path: '/contact', title: /Contact Turan Aymis/, canonical: 'https://turanaymis.com/contact' },
];

test.describe('every page', () => {
  for (const route of ROUTES) {
    test(`${route.path} renders cleanly with correct SEO tags`, async ({ page }) => {
      const errors = trackErrors(page);
      await open(page, route.path);

      await expect(page).toHaveTitle(route.title);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', route.canonical);

      // The static defaults in index.html must be replaced, not duplicated.
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', route.title);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, 'horizontal overflow').toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }

  test('unknown routes redirect to the home page', async ({ page }) => {
    await open(page, '/does-not-exist');
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe('profile photo', () => {
  const PHOTOS = [
    { path: '/', alt: 'Turan Aymis Profile', size: { desktop: '192px', mobile: '128px' } },
    // 96px circle minus its 4px border on each side.
    { path: '/about', alt: 'Character Avatar', size: { desktop: '88px', mobile: '88px' } },
  ];

  for (const photo of PHOTOS) {
    test(`${photo.path} loads the photo from the site itself`, async ({ page }, testInfo) => {
      const githubRequests: string[] = [];
      page.on('request', (request) => {
        const { hostname } = new URL(request.url());
        if (/(^|\.)(github\.com|githubusercontent\.com)$/.test(hostname)) githubRequests.push(request.url());
      });
      await open(page, photo.path);

      const img = page.getByAltText(photo.alt);
      await expect(img).toHaveAttribute('src', '/profile.jpg');
      // A missing file still answers 200 (SPA fallback), so check that an image really decoded.
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
      const size = photo.size[testInfo.project.name as 'desktop' | 'mobile'];
      await expect(img).toHaveCSS('width', size);
      await expect(img).toHaveCSS('height', size);
      expect(githubRequests).toEqual([]);
    });
  }
});

test.describe('content matches the CV', () => {
  test('home shows the senior title and summary', async ({ page }) => {
    await open(page, '/');
    await expect(page.getByText('Senior Software QA Engineer').first()).toBeVisible();
    await expect(page.getByText(/LLM-as-a-Judge system that evaluates 400\+/)).toBeVisible();
  });

  test('experience lists employers with correct dates', async ({ page }) => {
    await open(page, '/experience');
    const text = page.locator('body');
    await expect(text).toContainText('Monster Notebook');
    await expect(text).toContainText('Sep 2021 – Present');
    await expect(text).toContainText('Sep 2018 – Apr 2021');
    await expect(text).toContainText('TypeScript + Playwright framework');
  });

  test('skills include the CV tooling', async ({ page }) => {
    await open(page, '/skills');
    for (const skill of ['Playwright', 'Pytest', 'Allure Report', 'GitHub Actions']) {
      await expect(page.getByText(skill, { exact: true }).first()).toBeVisible();
    }
  });

  test('about lists education and certifications', async ({ page }) => {
    await open(page, '/about');
    await expect(page.getByText('CS50x: Intro to Computer Science')).toBeVisible();
    await expect(page.getByText('LinkedIn Learning Courses')).toBeVisible();
    await expect(page.getByRole('link', { name: /Technical Writing/ })).toHaveAttribute('href', 'https://medium.com/@turanaymis');
  });

  test('projects link to the stores and repositories', async ({ page }) => {
    await open(page, '/projects');
    await expect(page.getByRole('heading', { name: 'Vento: Riding Conditions' })).toBeVisible();
    const hrefs = await page.locator('a[target="_blank"]').evaluateAll((els) => els.map((a) => (a as HTMLAnchorElement).href));
    expect(hrefs).toEqual(
      expect.arrayContaining([
        'https://apps.apple.com/us/app/vento-riding-conditions/id6762660260',
        'https://play.google.com/store/apps/details?id=com.galamor.VentoAntigravity',
        'https://ventoride.com/',
        'https://github.com/TuranAymis/llm-judge-chatbot-testing',
        'https://github.com/TuranAymis/ai-assisted-playwright-qa-framework',
        'https://dev-toolbox.site/',
        'https://kurala.fun/',
        'https://todoquest.fun/',
      ]),
    );
  });

  test('contact exposes the social and mail links', async ({ page }) => {
    await open(page, '/contact');
    const hrefs = await page.locator('a').evaluateAll((els) => els.map((a) => (a as HTMLAnchorElement).href));
    expect(hrefs).toEqual(
      expect.arrayContaining([
        'https://github.com/TuranAymis',
        'https://www.linkedin.com/in/turan-aymis/',
        'https://medium.com/@turanaymis',
        'mailto:aymis.dev@gmail.com',
      ]),
    );
  });
});

test.describe('language switch', () => {
  test('switching to Turkish translates navigation and content', async ({ page }) => {
    await open(page, '/');
    // The desktop top bar and the mobile header each have a language select; only one is visible.
    await page.locator('select:visible').first().selectOption('tr');
    // Client-side navigation keeps the selected language (the mobile sidebar is a hidden drawer).
    await page.evaluate(() => {
      window.history.pushState({}, '', '/experience');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect(page.locator('body')).toContainText('4 ülke sitesi');
    await expect(page.locator('body')).toContainText('Nis 2021');
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'tr_TR');
  });
});

test.describe('saved language', () => {
  test('is English on the first visit and stays Turkish after a refresh', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, '/experience');
    const select = page.locator('select:visible').first();
    await expect(select).toHaveValue('en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await select.selectOption('tr');
    await page.reload();
    await expect(select).toHaveValue('tr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await expect(page.locator('body')).toContainText('Nis 2021');

    await select.selectOption('en');
    await page.reload();
    await expect(select).toHaveValue('en');
    await expect(page.locator('body')).toContainText('Apr 2021');
    expect(errors).toEqual([]);
  });

  test('opens in English when the saved value is broken', async ({ page }) => {
    const errors = trackErrors(page);
    await page.addInitScript(() => window.localStorage.setItem('site-language', '{"language":'));
    await open(page, '/experience');
    await expect(page.locator('select:visible').first()).toHaveValue('en');
    await expect(page.locator('body')).toContainText('Apr 2021');
    expect(errors).toEqual([]);
  });
});

test.describe('boot intro', () => {
  test('plays on the first visit only', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByText('SYSTEM BOOT')).toBeVisible();
    await expect(page.locator('a[href="/about"]').first()).toBeAttached({ timeout: 10_000 });
    await page.reload();
    await expect(page.locator('a[href="/about"]').first()).toBeAttached();
    await expect(page.getByText('SYSTEM BOOT')).toHaveCount(0);
  });
});

test.describe('static assets', () => {
  test('resume.pdf is served as the current CV', async ({ request }) => {
    const res = await request.get('/resume.pdf');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    expect((await res.body()).length).toBeGreaterThan(50_000);
  });

  test('link previews work without JavaScript', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toContain('property="og:title"');
    expect(html).toContain('https://turanaymis.com/og-preview.png');
    expect((await request.get('/og-preview.png')).headers()['content-type']).toContain('image/png');
  });

  test('robots.txt and sitemap.xml are served', async ({ request }) => {
    expect((await request.get('/robots.txt')).status()).toBe(200);
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain('https://turanaymis.com/projects');
  });
});

test.describe('floating click text', () => {
  for (const [language, expected] of [
    ['en', 'Cloning...'],
    ['tr', 'Kod açılıyor...'],
  ] as const) {
    test(`stays fully on a 360px screen near the right edge (${language})`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await open(page, '/projects');
      await page.locator('select:visible').first().selectOption(language);
      const link = page.locator('a[href*="github.com/"]', { hasText: /Code|Kod/ }).first();
      await link.scrollIntoViewIfNeeded();

      // The text lives for one second, so click and measure every frame inside the page.
      const clickAt = (x: number) =>
        link.evaluate(async (anchor, clientX) => {
          anchor.addEventListener('click', (e) => e.preventDefault(), { once: true });
          const clientY = anchor.getBoundingClientRect().top;
          anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX, clientY }));
          const frames: { text: string; left: number; right: number }[] = [];
          let seen = false;
          for (let i = 0; i < 600; i++) {
            await new Promise(requestAnimationFrame);
            const el = document.querySelector('.animate-float-up');
            if (!el) {
              if (seen) break;
              continue;
            }
            seen = true;
            const { left, right } = el.getBoundingClientRect();
            frames.push({ text: el.textContent ?? '', left, right });
          }
          return frames;
        }, x);

      for (const x of [355, 120]) {
        const frames = await clickAt(x);
        expect(frames.length).toBeGreaterThan(0);
        expect(frames[0]!.text).toBe(expected);
        expect(Math.min(...frames.map((f) => f.left))).toBeGreaterThanOrEqual(0);
        expect(Math.max(...frames.map((f) => f.right))).toBeLessThanOrEqual(360);
        // Away from the edge the text still starts where the click was (it grows a little while floating).
        if (x === 120) expect(Math.abs(frames[0]!.left - x)).toBeLessThanOrEqual(8);
      }
    });
  }
});
