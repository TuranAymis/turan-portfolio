import { expect, type Page } from '@playwright/test';

/** Collects console errors and uncaught exceptions so tests can assert the page is clean. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    // Many browsers at once can run Windows out of sockets; that is the machine, not the page.
    if (msg.text().includes('ERR_NO_BUFFER_SPACE') && /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(msg.location().url)) return;
    errors.push(`${msg.text()} (${msg.location().url})`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

/** Opens a route and waits for the intro animation to finish (the sidebar is mounted afterwards). */
export async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await expect(page.locator('a[href="/about"]').first()).toBeAttached({ timeout: 10_000 });
}

/** Matches what is not served by the tested site, whether that is the local build or an https preview. */
export function outsideSite(baseURL: string | undefined): (url: URL) => boolean {
  const { origin } = new URL(baseURL!);
  return (url) => url.origin !== origin;
}
