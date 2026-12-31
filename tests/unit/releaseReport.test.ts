import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../data/content';
import { EMPTY_PROGRESS, REASON_MAX_LENGTH, limitReason } from '../../lab/progress';
import type { Progress } from '../../lab/progress';
import { READY_FINDINGS } from '../../lab/release';
import { store } from '../../lab/store';
import { runStoreTests } from '../../lab/testRunner';
import { MAX_MAIL_LINK_LENGTH } from '../../utils/contactHandler';
import {
  buildReport,
  buildReportMail,
  buildSampleReport,
  formatReport,
} from '../../utils/releaseReport';

const en = CONTENT['en']!.translations;
const tr = CONTENT['tr']!.translations;
const LANGUAGES = [en, tr];

const FULL: Progress = {
  ...EMPTY_PROGRESS,
  name: 'Ayşe',
  character: 'qa',
  subRole: 'automation',
  findings: READY_FINDINGS.map((finding) => ({ ...finding })),
  testResults: runStoreTests(store).results,
  decision: 'hotfix',
  reason: 'Tükenen ürün satılıyor.',
};

const mailOf = (progress: Progress, t = tr) => {
  const mail = buildReportMail(buildReport(progress, t), t);
  const [address, query] = mail.href.split('?');
  // Decoded by hand: URLSearchParams would hide a "+" or a lost "&".
  const parts = query!.split('&').map((part) => part.split('='));
  expect(parts.map(([key]) => key)).toEqual(['subject', 'body']);
  const [subject, body] = parts.map(([, value]) => decodeURIComponent(value!));
  return { ...mail, address, subject: subject!, body: body! };
};

describe('report', () => {
  it('holds the name, role, findings, test result, decision and reason', () => {
    const text = formatReport(buildReport(FULL, tr), tr);
    for (const part of [
      'QA Lab raporu',
      'Ad: Ayşe',
      `${tr.characters.qa} · ${tr.subRoles.automation}`,
      `1. ${tr.labRules.stock} (Kritik)`,
      `4. ${tr.labRules.discount} (Düşük)`,
      'Yayınla → Hotfix',
      'Neden: Tükenen ürün satılıyor.',
    ]) {
      expect(text).toContain(part);
    }
    expect(text.split('\n').filter((line) => line.startsWith(`${tr.labExpected}: `))).toHaveLength(4);
    expect(text.split('\n').filter((line) => line.startsWith(`${tr.labShown}: `))).toHaveLength(4);
    expect(formatReport(buildReport(FULL, en), en)).toContain('3 passed, 3 failed');
  });

  it('says what is missing', () => {
    for (const t of LANGUAGES) {
      expect(buildReport(EMPTY_PROGRESS, t)).toEqual({
        title: t.reportTitle,
        name: t.profileGuest,
        role: t.reportNoRole,
        findings: [],
        tests: [t.reportNoTests],
        decision: t.reportNoDecision,
        reason: t.reportNoReason,
      });
      expect(formatReport(buildReport(EMPTY_PROGRESS, t), t)).toContain(t.reportNoFindings);
    }
    const [finding] = buildReport({ ...FULL, findings: [{ rule: 'stock', severity: null }] }, en).findings;
    expect(finding).toEqual({ rule: en.labRules.stock, shortRule: en.testRules.stock, severity: en.severityNone });
  });

  it('keeps the ready findings of the Lead and the own ones apart', () => {
    const progress: Progress = {
      ...FULL,
      findings: [{ rule: 'expiry', severity: 'low' }],
      leadDecision: 'rollback',
      leadReason: 'İade şikâyeti çok & süre kısa',
    };
    const own = buildReport(progress, tr);
    expect(own.findings).toHaveLength(1);
    expect([own.decision, own.reason]).toEqual(['Yayınla → Hotfix', 'Tükenen ürün satılıyor.']);

    const lead = buildReport({ ...progress, character: 'lead', subRole: 'tech_lead' }, tr);
    expect(lead.findings).toHaveLength(4);
    expect([lead.decision, lead.reason]).toEqual([tr.decisions.rollback, 'İade şikâyeti çok & süre kısa']);
    expect(progress.findings).toHaveLength(1);
  });

  it('has a sample for HR that is marked as one and has nothing missing', () => {
    for (const t of LANGUAGES) {
      const sample = buildSampleReport(t);
      expect(sample.title).toBe(t.reportSampleTitle);
      expect(sample.findings).toHaveLength(2);
      const text = formatReport(sample, t);
      for (const missing of [t.reportNoRole, t.reportNoTests, t.reportNoDecision, t.reportNoReason]) {
        expect(text).not.toContain(missing);
      }
    }
  });
});

describe('mail link', () => {
  it('carries the whole report when it fits, with "&" and Turkish letters intact', () => {
    const mail = mailOf({
      ...EMPTY_PROGRESS,
      name: 'Çağrı Şahin',
      character: 'lead',
      leadDecision: 'rollback',
      leadReason: 'İade şikâyeti çok & süre kısa + 100%\nikinci satır?',
    });
    expect(mail.isShortened).toBe(false);
    expect(mail.address).toMatch(/^mailto:[^@\s]+@[^@\s]+$/);
    expect(mail.subject).toBe('[QA Lab] QA Lab raporu');
    expect(mail.body).toContain('Ad: Çağrı Şahin');
    expect(mail.body).toContain('Neden: İade şikâyeti çok & süre kısa + 100%\r\nikinci satır?');
  });

  it('is not cut with four findings and an ordinary 300-character reason', () => {
    const sentences = {
      tr: 'Tükenen ürün satıldığı için müşteriye söz verip teslim edemiyoruz, bu yüzden iade ve şikâyet gelir. Süresi dolmuş kupon da geçiyor. ',
      en: 'We sell a product we cannot deliver, so refunds and complaints will follow. The expired coupon works too. ',
    };
    for (const [t, sentence] of [[tr, sentences.tr], [en, sentences.en]] as const) {
      const reason = limitReason(sentence.repeat(3));
      expect(reason.trimEnd().length).toBeGreaterThan(REASON_MAX_LENGTH - 3);
      const mail = mailOf({ ...FULL, name: 'Ş'.repeat(40), reason }, t);
      expect(mail.href.length).toBeLessThanOrEqual(MAX_MAIL_LINK_LENGTH);
      expect(mail.body).toContain(`${t.reportReason}: ${reason.trim()}`);
      expect(mail.body.match(/^\d\. .+ \(.+\)/gm)).toHaveLength(4);
      expect(mail.body.endsWith(t.reportMailShortened)).toBe(mail.isShortened);
    }
  });

  it('says what is left out when even the short version does not fit', () => {
    for (const t of LANGUAGES) {
      for (const reason of ['ş'.repeat(300), '🙂'.repeat(300)]) {
        const mail = mailOf({ ...FULL, name: '🙂'.repeat(40), reason }, t);
        expect(mail.isShortened).toBe(true);
        expect(mail.href.length).toBeLessThanOrEqual(MAX_MAIL_LINK_LENGTH);
        expect(mail.body).toContain(t.reportMailNoReason);
        expect(mail.body.endsWith(t.reportMailShortened)).toBe(true);
        for (const { rule } of READY_FINDINGS) expect(mail.body).toContain(t.testRules[rule]);
      }
    }
  });

  it('survives half an emoji in the name or the reason', () => {
    const mail = mailOf({ ...EMPTY_PROGRESS, name: 'A\uD83D', reason: '\uDE42b 🙂' });
    expect(mail.body).toContain('Ad: A\uFFFD');
    expect(mail.body).toContain('Neden: \uFFFDb 🙂');
  });
});
