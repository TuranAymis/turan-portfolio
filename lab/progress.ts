// The visitor's QA Lab progress: one versioned localStorage record that holds identifiers, the
// visitor's own text and two random ids (of the write and of the game). Anything unreadable falls back to empty progress, so the site always opens.
import { COUPONS, PRODUCTS, RULE_IDS } from './catalog';
import type { RuleId } from './catalog';
import { CHARACTER_IDS, CHARACTER_SUB_ROLES, TASK_ROLES } from './roles';
import type { CharacterId, SubRoleId, TaskRole } from './roles';
import { CHECK_IDS } from './testRunner';
import type { CheckResult } from './testRunner';

export const PROGRESS_KEY = 'qa-lab-progress';
export const PROGRESS_VERSION = 1;
export const NAME_MAX_LENGTH = 40;
export const REASON_MAX_LENGTH = 300;

export const SEVERITIES = ['critical', 'medium', 'low'] as const;
export type Severity = (typeof SEVERITIES)[number];

export const DECISIONS = ['publish', 'stop', 'rollback', 'hotfix'] as const;
export type Decision = (typeof DECISIONS)[number];

export const LEAD_DECISIONS = ['rollback', 'hotfix', 'keep_live'] as const;
export type LeadDecision = (typeof LEAD_DECISIONS)[number];

/** Things the visitor did that no other field shows. */
export const STEPS = [
  'root_cause_shown',
  'ready_findings_reviewed',
  'report_seen',
  'lead_report_seen',
  'featured_project_opened',
  'sample_report_seen',
] as const;
export type Step = (typeof STEPS)[number];

/** The cart a bug was reported in; the expected and shown results are worked out from it. */
export interface SavedCart {
  productIds: string[];
  couponCode: string | null;
}

export interface Finding {
  rule: RuleId;
  severity: Severity | null;
  /** Missing only when the saved cart could not be read. */
  cart?: SavedCart;
}

export interface Progress {
  name: string;
  character: CharacterId | null;
  subRole: SubRoleId | null;
  /** The role whose task the "other" character tries. */
  triedRole: TaskRole | null;
  openedRules: RuleId[];
  findings: Finding[];
  testResults: CheckResult[] | null;
  decision: Decision | null;
  /** The Lead scenario has its own release, so its decision never touches the visitor's own one. */
  leadDecision: LeadDecision | null;
  /** The finding a DEV would fix first. */
  fixFirst: RuleId | null;
  /** The finding an analyst would stop the release for. */
  releaseBlocker: RuleId | null;
  /** The finding a PO picks as the most harmful one. */
  mostHarmful: RuleId | null;
  /** The finding a PM wants fixed before the release. */
  mustFix: RuleId | null;
  steps: Step[];
  reason: string;
  /** Kept apart from `reason` for the same reason as `leadDecision`. */
  leadReason: string;
}

export const EMPTY_PROGRESS: Progress = {
  name: '',
  character: null,
  subRole: null,
  triedRole: null,
  openedRules: [],
  findings: [],
  testResults: null,
  decision: null,
  leadDecision: null,
  fixFirst: null,
  releaseBlocker: null,
  mostHarmful: null,
  mustFix: null,
  steps: [],
  reason: '',
  leadReason: '',
};

/** Reading `window.localStorage` can itself throw, so storage is passed as a getter. */
export type StorageGetter = () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Counts characters, not UTF-16 units, so an emoji is never cut in half. */
const limitText = (text: string, max: number) => Array.from(text).slice(0, max).join('');
export const limitName = (name: string) => limitText(name, NAME_MAX_LENGTH);
export const limitReason = (reason: string) => limitText(reason, REASON_MAX_LENGTH);

/** Cuts what was just written before the caret, so the text after it is not lost. */
export function limitReasonAtCaret(text: string, caret: number) {
  const tail = text.slice(caret);
  const head = limitText(text.slice(0, caret), Math.max(0, REASON_MAX_LENGTH - Array.from(tail).length));
  return { reason: head + tail, caret: head.length };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const oneOf = <T extends string>(allowed: readonly T[], value: unknown): T | null =>
  allowed.find((item) => item === value) ?? null;

const listOf = <T extends string>(allowed: readonly T[], value: unknown): T[] =>
  Array.isArray(value) ? allowed.filter((item) => value.includes(item)) : [];

const asText = (value: unknown) => (typeof value === 'string' ? value : '');

/** All or nothing: a cart with a part left out would show the wrong evidence. */
function readCart(value: unknown): SavedCart | null {
  if (!isRecord(value) || !Array.isArray(value['productIds'])) return null;
  // The saved order is the order the products were added in, so it is kept.
  const known = PRODUCTS.map((product) => product.id);
  const productIds: string[] = value['productIds'].flatMap((id) => oneOf(known, id) ?? []);
  if (productIds.length === 0 || productIds.length !== value['productIds'].length) return null;
  if (new Set(productIds).size !== productIds.length) return null;
  const couponCode = oneOf(COUPONS.map((coupon) => coupon.code), value['couponCode']);
  if (couponCode === null && value['couponCode'] !== null) return null;
  return { productIds, couponCode };
}

function readFindings(value: unknown): Finding[] {
  if (!Array.isArray(value)) return [];
  const findings: Finding[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const rule = oneOf(RULE_IDS, item['rule']);
    if (rule === null || findings.some((finding) => finding.rule === rule)) continue;
    const cart = readCart(item['cart']);
    findings.push({ rule, severity: oneOf(SEVERITIES, item['severity']), ...(cart && { cart }) });
  }
  return findings;
}

/** A run counts only when every check has a result. */
function readTestResults(value: unknown): CheckResult[] | null {
  if (!Array.isArray(value)) return null;
  const results: CheckResult[] = [];
  for (const id of CHECK_IDS) {
    const saved: unknown = value.find((item) => isRecord(item) && item['id'] === id);
    const status = isRecord(saved) ? oneOf(['pass', 'fail'] as const, saved['status']) : null;
    if (status === null) return null;
    results.push({ id, status });
  }
  return results;
}

function readProgress(record: Record<string, unknown>): Progress {
  const character = oneOf(CHARACTER_IDS, record['character']);
  const subRoles: readonly SubRoleId[] = character === null ? [] : CHARACTER_SUB_ROLES[character];
  return {
    name: limitName(asText(record['name'])),
    character,
    subRole: oneOf(subRoles, record['subRole']),
    triedRole: oneOf(TASK_ROLES, record['triedRole']),
    openedRules: listOf(RULE_IDS, record['openedRules']),
    findings: readFindings(record['findings']),
    testResults: readTestResults(record['testResults']),
    decision: oneOf(DECISIONS, record['decision']),
    leadDecision: oneOf(LEAD_DECISIONS, record['leadDecision']),
    fixFirst: oneOf(RULE_IDS, record['fixFirst']),
    releaseBlocker: oneOf(RULE_IDS, record['releaseBlocker']),
    mostHarmful: oneOf(RULE_IDS, record['mostHarmful']),
    mustFix: oneOf(RULE_IDS, record['mustFix']),
    steps: listOf(STEPS, record['steps']),
    reason: limitReason(asText(record['reason'])),
    leadReason: limitReason(asText(record['leadReason'])),
  };
}

/** The saved text as it is, to tell whether another tab changed it; null when there is none or it cannot be read. */
export function readRecord(getStorage: StorageGetter): string | null {
  try {
    return getStorage().getItem(PROGRESS_KEY);
  } catch {
    return null;
  }
}

/** True when another tab deleted the record, alone or with the whole storage (`key` is then null). */
export const isResetEvent = ({ key, newValue }: Pick<StorageEvent, 'key' | 'newValue'>) =>
  newValue === null && (key === PROGRESS_KEY || key === null);

/**
 * True when storage holds this tab's own write at the moment another tab's reset event arrives: it was written without
 * knowing of the reset and still carries the deleted progress. Reading storage before a write cannot prevent this: a
 * busy tab still reads the deleted record. `lastRecord` is what this tab last saw or wrote, `currentRecord` is what
 * storage holds now. Every write has its own text, so equal records are the same write.
 */
export const isWrittenOverReset = (lastRecord: string | null, currentRecord: string | null) =>
  currentRecord !== null && currentRecord === lastRecord;

/** The id of a record saved before games had one: writes keep it, so such a record is one game too. */
const FIRST_GAME_ID = 0;

/** The game a saved text belongs to: every write keeps the id, only a reset ends it. Null when there is no usable record. */
function readGameId(text: string | null): number | null {
  try {
    const record: unknown = JSON.parse(text ?? 'null');
    if (!isRecord(record) || record['version'] !== PROGRESS_VERSION) return null;
    return typeof record['gameId'] === 'number' ? record['gameId'] : FIRST_GAME_ID;
  } catch {
    return null;
  }
}

/**
 * True when a changed record means that another tab reset the progress, not only changed it. `lastRecord` is the
 * last one this tab saw or heard of. A tab that knows of no record cannot tell: it takes the record as the
 * first one, and so keeps what the visitor has not saved.
 */
export function isResetSince(lastRecord: string | null, currentRecord: string | null): boolean {
  const lastGame = readGameId(lastRecord);
  const currentGame = readGameId(currentRecord);
  return currentGame === null || (lastGame !== null && currentGame !== lastGame);
}

export function loadProgress(getStorage: StorageGetter): Progress {
  try {
    const record: unknown = JSON.parse(readRecord(getStorage) ?? 'null');
    if (!isRecord(record) || record['version'] !== PROGRESS_VERSION) return EMPTY_PROGRESS;
    return readProgress(record);
  } catch {
    // The record is not JSON.
    return EMPTY_PROGRESS;
  }
}

/** `lastRecord` is what this tab last saw or wrote; the write stays in the game of that record. */
export function saveProgress(getStorage: StorageGetter, progress: Progress, lastRecord: string | null): void {
  try {
    // Two tabs can open before anything is saved; the second one to write then joins the game of the first.
    const gameId = readGameId(lastRecord) ?? readGameId(readRecord(getStorage)) ?? Math.random();
    // The write id tells this write from any other write of the same progress. Loading ignores both ids.
    const record = { version: PROGRESS_VERSION, writeId: Math.random(), gameId, ...progress };
    getStorage().setItem(PROGRESS_KEY, JSON.stringify(record));
  } catch {
    // Storage is unavailable or full; progress then lasts until the page is closed.
  }
}

export function clearProgress(getStorage: StorageGetter): void {
  try {
    getStorage().removeItem(PROGRESS_KEY);
  } catch {
    // Nothing could have been saved.
  }
}
