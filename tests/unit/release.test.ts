import { describe, expect, it } from 'vitest';
import { RULE_IDS } from '../../lab/catalog';
import { judgeSavedCart } from '../../lab/findings';
import { DECISIONS, EMPTY_PROGRESS } from '../../lab/progress';
import type { Finding, Progress } from '../../lab/progress';
import { READY_FINDINGS, countMissedBugs, getQuestionRole, hasLiveNews, wasPublished } from '../../lab/release';

const progress = (changes: Partial<Progress>): Progress => ({ ...EMPTY_PROGRESS, ...changes });
const finding = (rule: Finding['rule'], severity: Finding['severity']): Finding => ({ rule, severity });

describe('role question', () => {
  it('belongs to the character; HR has none', () => {
    for (const character of ['qa', 'dev', 'analyst', 'po', 'pm', 'lead'] as const) {
      expect(getQuestionRole(progress({ character }))).toBe(character);
    }
    expect(getQuestionRole(progress({ character: 'hr' }))).toBeNull();
  });

  it('is the QA one without a character, and for Other until a role task is chosen', () => {
    expect(getQuestionRole(EMPTY_PROGRESS)).toBe('qa');
    expect(getQuestionRole(progress({ character: 'other' }))).toBe('qa');
    expect(getQuestionRole(progress({ character: 'other', triedRole: 'pm' }))).toBe('pm');
    expect(getQuestionRole(progress({ character: 'dev', triedRole: 'pm' }))).toBe('dev');
  });
});

describe('news from the live version', () => {
  const critical = [finding('stock', 'critical'), finding('expiry', 'low')];
  const milder = [finding('stock', 'medium'), finding('expiry', 'low'), finding('minimum', null)];

  it('comes only with "Publish" and a critical finding together', () => {
    for (const decision of [null, ...DECISIONS]) {
      expect(hasLiveNews(progress({ decision, findings: critical })), String(decision)).toBe(decision === 'publish');
      expect(hasLiveNews(progress({ decision, findings: milder }))).toBe(false);
      expect(hasLiveNews(progress({ decision }))).toBe(false);
    }
  });

  it('does not come from the ready findings of the Lead', () => {
    expect(hasLiveNews(progress({ character: 'lead', leadDecision: 'keep_live' }))).toBe(false);
  });

  it('counts a rollback and a hotfix as published', () => {
    expect([null, ...DECISIONS].filter((decision) => wasPublished(progress({ decision })))).toEqual([
      'publish',
      'rollback',
      'hotfix',
    ]);
  });
});

it('counts the bugs that were not found', () => {
  expect(countMissedBugs(EMPTY_PROGRESS)).toBe(4);
  expect(countMissedBugs(progress({ findings: [finding('stock', null), finding('expiry', null)] }))).toBe(2);
});

it('gives the Lead one real finding for every rule, each with a severity', () => {
  expect(READY_FINDINGS.map(({ rule }) => rule).sort()).toEqual([...RULE_IDS].sort());
  for (const { rule, severity, cart } of READY_FINDINGS) {
    expect(severity, rule).not.toBeNull();
    // The store really breaks this rule with the ready cart.
    expect(judgeSavedCart(cart!).brokenRules, rule).toContain(rule);
  }
});
