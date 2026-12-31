import { afterEach, describe, expect, it, vi } from 'vitest';
import { CONTENT } from '../../data/content';
import { buildContactMail, buildFeedbackMail, handleContactSubmit } from '../../utils/contactHandler';

const en = CONTENT.en.translations;
const tr = CONTENT.tr.translations;

const TURKISH = 'ğüşıöç ĞÜŞİÖÇ & %50 + soru?';
const sender = { name: 'Şule Işık', email: 'sule@example.com', message: `Merhaba\n${TURKISH}` };

/** What the e-mail app shows after it decodes the link. */
function readMail(href: string) {
  const [address, query] = href.split('?');
  const parts = Object.fromEntries(query.split('&').map((part) => part.split('=').map(decodeURIComponent)));
  return { address, ...parts };
}

describe('contact form e-mail', () => {
  it('is written in English', () => {
    expect(readMail(buildContactMail(sender, en))).toEqual({
      address: 'mailto:aymis.dev@gmail.com',
      subject: '[QA Portfolio] Transmission from Şule Işık',
      body: `Name: Şule Işık\r\nEmail: sule@example.com\r\n\r\nMessage:\r\nMerhaba\r\n${TURKISH}`,
    });
  });

  it('is Turkish in Turkish, with every letter intact', () => {
    expect(readMail(buildContactMail(sender, tr))).toEqual({
      address: 'mailto:aymis.dev@gmail.com',
      subject: '[QA Portfolio] Yeni mesaj, gönderen: Şule Işık',
      body: `İsim: Şule Işık\r\nE-posta: sule@example.com\r\n\r\nMesaj:\r\nMerhaba\r\n${TURKISH}`,
    });
  });

  it('writes the name as it was typed', () => {
    expect(readMail(buildContactMail({ ...sender, name: '$& {name}' }, en)).subject).toBe('[QA Portfolio] Transmission from $& {name}');
  });
});

describe('feedback e-mail', () => {
  it.each([
    ['bug', 'BUG', 'HATA bildirimi', 'hata'],
    ['feature', 'FEATURE', 'ÖZELLİK isteği', 'özellik'],
    ['other', 'OTHER', 'DİĞER bildirim', 'diğer'],
  ] as const)('names the type "%s" in both languages', (type, english, turkish, turkishType) => {
    expect(readMail(buildFeedbackMail({ ...sender, type }, en))).toEqual({
      address: 'mailto:aymis.dev@gmail.com',
      subject: `[QA Portfolio] ${english} report from Şule Işık`,
      body: `Reporter: Şule Işık\r\nEmail: sule@example.com\r\nType: ${type}\r\n\r\nMessage:\r\nMerhaba\r\n${TURKISH}`,
    });
    expect(readMail(buildFeedbackMail({ ...sender, type }, tr))).toEqual({
      address: 'mailto:aymis.dev@gmail.com',
      subject: `[QA Portfolio] ${turkish}, gönderen: Şule Işık`,
      body: `Bildiren: Şule Işık\r\nE-posta: sule@example.com\r\nTür: ${turkishType}\r\n\r\nMesaj:\r\nMerhaba\r\n${TURKISH}`,
    });
  });
});

describe('line ends in the e-mail draft', () => {
  const lines = { ...sender, message: 'first\nsecond\r\nthird' };

  it.each([
    ['contact form', buildContactMail(lines, en)],
    ['feedback window', buildFeedbackMail({ ...lines, type: 'bug' }, en)],
  ])('are all CRLF in the %s', (_form, href) => {
    expect(href).toContain('first%0D%0Asecond%0D%0Athird');
    expect(href).not.toMatch(/(?<!%0D)%0A|%0D(?!%0A)/);
  });
});

describe('sending the contact form', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['English', en, 'Uplink Successful'],
    ['Turkish', tr, 'Bağlantı kuruldu'],
  ])('confirms and opens the draft in %s', (_language, t, title) => {
    const location = { href: '' };
    vi.stubGlobal('window', { location });
    const spawnToast = vi.fn();
    const onClearForm = vi.fn();
    const event = { preventDefault: vi.fn() } as unknown as React.FormEvent;
    handleContactSubmit(event, { ...sender, addLog: vi.fn(), spawnToast, t, onClearForm });
    expect(spawnToast).toHaveBeenCalledWith(title, t.sentSuccess, 'success');
    expect(location.href).toBe(buildContactMail(sender, t));
    expect(onClearForm).toHaveBeenCalledOnce();
  });
});
