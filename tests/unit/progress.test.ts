import { describe, expect, it } from 'vitest';
import {
  EMPTY_PROGRESS,
  PROGRESS_KEY,
  PROGRESS_VERSION,
  clearProgress,
  isResetEvent,
  isResetSince,
  isWrittenOverReset,
  limitName,
  limitReason,
  limitReasonAtCaret,
  loadProgress,
  readRecord,
  saveProgress,
} from '../../lab/progress';
import type { Progress, StorageGetter } from '../../lab/progress';
import { store } from '../../lab/store';
import { runStoreTests } from '../../lab/testRunner';

function memoryStorage(record?: string) {
  const data = new Map<string, string>();
  if (record !== undefined) data.set(PROGRESS_KEY, record);
  const getStorage: StorageGetter = () => ({
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  });
  return { data, getStorage };
}

const load = (record: unknown) =>
  loadProgress(memoryStorage(typeof record === 'string' ? record : JSON.stringify(record)).getStorage);

const FULL: Progress = {
  name: 'Ayşe',
  character: 'qa',
  subRole: 'automation',
  triedRole: 'dev',
  openedRules: ['stock', 'discount'],
  findings: [
    { rule: 'stock', severity: 'critical' },
    { rule: 'expiry', severity: null, cart: { productIds: ['headphones', 'keyboard'], couponCode: 'ESKI20' } },
  ],
  testResults: runStoreTests(store).results,
  decision: 'stop',
  leadDecision: 'keep_live',
  fixFirst: 'minimum',
  releaseBlocker: 'discount',
  mostHarmful: 'stock',
  mustFix: 'expiry',
  steps: ['root_cause_shown', 'report_seen'],
  reason: 'Sold-out product can be bought.',
  leadReason: 'Too many refund requests.',
};

describe('saved progress', () => {
  it('survives a save and load unchanged, under one versioned key', () => {
    const { data, getStorage } = memoryStorage();
    saveProgress(getStorage, FULL, null);
    expect([...data.keys()]).toEqual([PROGRESS_KEY]);
    expect(JSON.parse(data.get(PROGRESS_KEY)!).version).toBe(PROGRESS_VERSION);
    expect(loadProgress(getStorage)).toEqual(FULL);
  });

  it('is deleted by a reset', () => {
    const { data, getStorage } = memoryStorage();
    saveProgress(getStorage, FULL, null);
    clearProgress(getStorage);
    expect(data.size).toBe(0);
    expect(loadProgress(getStorage)).toEqual(EMPTY_PROGRESS);
  });

  it.each([
    ['no record', undefined],
    ['corrupt JSON', '{"version":1,"name":"Ay'],
    ['an empty string', ''],
    ['an empty record', '{}'],
    ['null', 'null'],
    ['an array', '[]'],
    ['an older version', JSON.stringify({ ...FULL, version: 0 })],
    ['an unknown version', JSON.stringify({ ...FULL, version: 99 })],
    ['a missing version', JSON.stringify(FULL)],
  ])('starts empty with %s', (_name, record) => {
    expect(loadProgress(memoryStorage(record).getStorage)).toEqual(EMPTY_PROGRESS);
  });

  it('drops only the fields it does not recognize', () => {
    expect(
      load({
        version: PROGRESS_VERSION,
        name: 'Ayşe',
        character: 'wizard',
        subRole: 'automation',
        openedRules: ['stock', 'nope', 7],
        findings: [null, { rule: 'nope' }, { rule: 'stock', severity: 'huge' }, { rule: 'stock', severity: 'low' }],
        testResults: [{ id: 'in_stock_product_added', status: 'pass' }],
        triedRole: 'hr',
        decision: 'maybe',
        leadDecision: 'publish',
        fixFirst: 'nope',
        releaseBlocker: ['stock'],
        mostHarmful: 'nope',
        mustFix: 3,
        steps: ['nope', 4],
        reason: 5,
        leadReason: null,
      }),
    ).toEqual({ ...EMPTY_PROGRESS, name: 'Ayşe', openedRules: ['stock'], findings: [{ rule: 'stock', severity: null }] });
  });

  it.each([
    ['is missing', undefined],
    ['is empty', { productIds: [], couponCode: null }],
    ['has an unknown product', { productIds: ['mouse', 'phone'], couponCode: null }],
    ['has a product twice', { productIds: ['mouse', 'mouse'], couponCode: null }],
    ['has an unknown coupon', { productIds: ['mouse'], couponCode: 'FREE' }],
  ])('keeps a finding without its cart when the cart %s', (_name, cart) => {
    expect(load({ version: PROGRESS_VERSION, findings: [{ rule: 'stock', severity: 'low', cart }] }).findings).toEqual([
      { rule: 'stock', severity: 'low' },
    ]);
  });

  it.each([
    ['in the order they were added', ['mouse', 'keyboard', 'headphones']],
    ['in catalog order, as earlier records did', ['headphones', 'keyboard', 'mouse']],
  ])('opens a saved cart that lists the products %s', (_name, productIds) => {
    const findings = [{ rule: 'stock', severity: 'low', cart: { productIds, couponCode: null } }];
    expect(load({ version: PROGRESS_VERSION, findings }).findings).toEqual(findings);
  });

  it('fills in the fields that a record saved before them does not have', () => {
    const { triedRole, leadDecision, fixFirst, releaseBlocker, mostHarmful, mustFix, steps, leadReason, ...older } = FULL;
    expect(load({ version: PROGRESS_VERSION, ...older })).toEqual({
      ...FULL,
      triedRole: null,
      leadDecision: null,
      fixFirst: null,
      releaseBlocker: null,
      mostHarmful: null,
      mustFix: null,
      steps: [],
      leadReason: '',
    });
  });

  it('opens a record saved before the Lead report had its own step', () => {
    const older = { ...FULL, character: 'lead', subRole: 'cto', steps: ['ready_findings_reviewed', 'report_seen'] };
    expect(load({ version: PROGRESS_VERSION, ...older })).toEqual(older);
  });

  it('works without storage', () => {
    const denied: StorageGetter = () => {
      throw new Error('SecurityError');
    };
    const full: StorageGetter = () => ({
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => undefined,
    });
    expect(loadProgress(denied)).toEqual(EMPTY_PROGRESS);
    expect(readRecord(denied)).toBeNull();
    expect(() => saveProgress(denied, FULL, null)).not.toThrow();
    expect(() => clearProgress(denied)).not.toThrow();
    expect(() => saveProgress(full, FULL, null)).not.toThrow();
  });
});

describe('reset in another tab', () => {
  it.each([
    ['the record is deleted', PROGRESS_KEY, null, true],
    ['the whole storage is cleared', null, null, true],
    ['the record is changed', PROGRESS_KEY, '{"version":1}', false],
    ['another key is deleted', 'site-language', null, false],
  ])('when %s', (_name, key, newValue, expected) => {
    expect(isResetEvent({ key, newValue })).toBe(expected);
  });

  it.each([
    ['this tab wrote after the reset', 'late', 'late', true],
    ['the record is gone', 'old', null, false],
    ['nothing was ever saved', null, null, false],
    ['the other tab has already started anew', 'old', 'new', false],
  ])('late write: %s', (_name, lastRecord, currentRecord, expected) => {
    expect(isWrittenOverReset(lastRecord, currentRecord)).toBe(expected);
  });

  it('tells the same progress saved anew by the other tab from a write of this tab', () => {
    const { getStorage } = memoryStorage();
    saveProgress(getStorage, FULL, null);
    const lastRecord = readRecord(getStorage);
    clearProgress(getStorage);
    saveProgress(getStorage, FULL, null);
    expect(loadProgress(getStorage)).toEqual(FULL);
    expect(isWrittenOverReset(lastRecord, readRecord(getStorage))).toBe(false);
  });
});

describe('return to a tab that heard nothing', () => {
  const saved = (record: object) => JSON.stringify({ version: PROGRESS_VERSION, ...record });

  it.each([
    ['the record is gone', saved({ gameId: 1 }), null, true],
    ['the record can no longer be read', saved({ gameId: 1 }), 'not json', true],
    ['a new game has started', saved({ gameId: 1 }), saved({ gameId: 2 }), true],
    ['a new game has replaced a record without an id', saved({}), saved({ gameId: 2 }), true],
    ['the same game has changed', saved({ gameId: 1 }), saved({ gameId: 1, name: 'Ayşe' }), false],
    ['a record without an id has changed', saved({}), saved({ gameId: 0, name: 'Ayşe' }), false],
    ['the first record has appeared', null, saved({ gameId: 1 }), false],
  ])('when %s', (_name, lastRecord, currentRecord, expected) => {
    expect(isResetSince(lastRecord, currentRecord)).toBe(expected);
  });

  it.each([
    ['a saved game', saved({ gameId: 5 })],
    ['a record without an id', saved({})],
  ])('writes to %s are not a reset, a new start after a reset is', (_name, first) => {
    const { getStorage } = memoryStorage(first);
    saveProgress(getStorage, FULL, first);
    saveProgress(getStorage, EMPTY_PROGRESS, readRecord(getStorage));
    expect(isResetSince(first, readRecord(getStorage))).toBe(false);

    clearProgress(getStorage);
    saveProgress(getStorage, FULL, null);
    expect(isResetSince(first, readRecord(getStorage))).toBe(true);
  });

  it('a tab that has seen no record joins the game another tab started', () => {
    const { getStorage } = memoryStorage();
    saveProgress(getStorage, FULL, null);
    const first = readRecord(getStorage);
    saveProgress(getStorage, EMPTY_PROGRESS, null);
    expect(isResetSince(first, readRecord(getStorage))).toBe(false);
  });
});

describe('visitor name', () => {
  it('is cut at 40 characters, also when loaded', () => {
    expect(limitName('Ayşe')).toBe('Ayşe');
    expect(limitName('a'.repeat(60))).toBe('a'.repeat(40));
    expect(limitName('🙂'.repeat(41))).toBe('🙂'.repeat(40));
    expect(load({ version: PROGRESS_VERSION, name: 'a'.repeat(60) }).name).toBe('a'.repeat(40));
  });

  it('keeps markup as plain text', () => {
    expect(load({ version: PROGRESS_VERSION, name: '<b>x</b>' }).name).toBe('<b>x</b>');
  });
});

describe('reason of a decision', () => {
  it('is cut at 300 characters, also when loaded, and never in the middle of an emoji', () => {
    expect(limitReason('ş'.repeat(301))).toBe('ş'.repeat(300));
    expect(limitReason(`${'a'.repeat(299)}🙂b`)).toBe(`${'a'.repeat(299)}🙂`);
    const long = 'a'.repeat(400);
    const { reason, leadReason } = load({ version: PROGRESS_VERSION, reason: long, leadReason: long });
    expect([reason, leadReason]).toEqual(['a'.repeat(300), 'a'.repeat(300)]);
  });

  it('cuts the new text before the caret, not the end of the reason', () => {
    const full = `${'a'.repeat(297)}END`;
    expect(limitReasonAtCaret(`XY${full}`, 2)).toEqual({ reason: full, caret: 0 });
    expect(limitReasonAtCaret(`${full}XY`, 302)).toEqual({ reason: full, caret: 300 });
    const almost = 'a'.repeat(299);
    expect(limitReasonAtCaret(`🙂🙂${almost}`, 4)).toEqual({ reason: `🙂${almost}`, caret: 2 });
  });
});
