import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ErrorBoundary from '../../components/ErrorBoundary';

/** The crash screen as a visitor with this saved language sees it. */
const crashScreen = (saved: string | null): string => {
  vi.stubGlobal('window', { localStorage: { getItem: () => saved } });
  const boundary = new ErrorBoundary({ children: null });
  boundary.state = ErrorBoundary.getDerivedStateFromError(new Error('boom'));
  return renderToStaticMarkup(createElement(Fragment, null, boundary.render()));
};

afterEach(() => vi.unstubAllGlobals());

describe('crash screen', () => {
  it('is in English when no language is saved', () => {
    const html = crashScreen(null);
    for (const text of ['FATAL EXCEPTION', 'ERROR DIAGNOSTICS:', 'Press any key to continue or...', 'Initiate System Reboot']) {
      expect(html).toContain(text);
    }
    expect(html).toContain('lang="en"');
  });

  it('is in Turkish when Turkish is saved, and keeps the mock error codes', () => {
    const html = crashScreen('tr');
    for (const text of ['ÖLÜMCÜL HATA', 'HATA TANILAMA:', 'Sistemi yeniden başlat', 'SYSTEM_CRITICAL_ERROR', 'STOP: 0x00000050']) {
      expect(html).toContain(text);
    }
    expect(html).not.toContain('Initiate System Reboot');
    expect(html).toContain('lang="tr"');
  });
});
