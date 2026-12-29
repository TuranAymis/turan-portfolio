// The visitor's QA Lab progress: one versioned localStorage record that holds identifiers and the
// visitor's own text. Anything unreadable falls back to empty progress, so the site always opens.
import { RULE_IDS } from './catalog';
import type { RuleId } from './catalog';
import { CHARACTER_SUB_ROLES } from './roles';
import type { CharacterId, SubRoleId } from './roles';
import { CHECK_IDS } from './testRunner';
import type { CheckResult } from './testRunner';

export const PROGRESS_KEY = 'qa-lab-progress';
export const PROGRESS_VERSION = 1;
export const NAME_MAX_LENGTH = 40;

export const SEVERITIES = ['critical', 'medium', 'low'] as const;
export type Severity = (typeof SEVERITIES)[number];

export const DECISIONS = ['publish', 'stop', 'rollback', 'hotfix', 'keep_live'] as const;
export type Decision = (typeof DECISIONS)[number];

export interface Finding {
  rule: RuleId;
  severity: Severity | null;
}

export interface Progress {
  name: string;
  character: CharacterId | null;
  subRole: SubRoleId | null;
  openedRules: RuleId[];
  findings: Finding[];
  testResults: CheckResult[] | null;
  decision: Decision | null;
  reason: string;
}

export const EMPTY_PROGRESS: Progress = {
  name: '',
  character: null,
  subRole: null,
  openedRules: [],
  findings: [],
  testResults: null,
  decision: null,
  reason: '',
};

/** Reading `window.localStorage` can itself throw, so storage is passed as a getter. */
export type StorageGetter = () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Counts characters, not UTF-16 units, so an emoji is never cut in half. */
export const limitName = (name: string) => Array.from(name).slice(0, NAME_MAX_LENGTH).join('');

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const oneOf = <T extends string>(allowed: readonly T[], value: unknown): T | null =>
  allowed.find((item) => item === value) ?? null;

const asText = (value: unknown) => (typeof value === 'string' ? value : '');

function readFindings(value: unknown): Finding[] {
  if (!Array.isArray(value)) return [];
  const findings: Finding[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const rule = oneOf(RULE_IDS, item['rule']);
    if (rule === null || findings.some((finding) => finding.rule === rule)) continue;
    findings.push({ rule, severity: oneOf(SEVERITIES, item['severity']) });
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
  const character = oneOf(Object.keys(CHARACTER_SUB_ROLES) as CharacterId[], record['character']);
  const subRoles: readonly SubRoleId[] = character === null ? [] : CHARACTER_SUB_ROLES[character];
  const openedRules = record['openedRules'];
  return {
    name: limitName(asText(record['name'])),
    character,
    subRole: oneOf(subRoles, record['subRole']),
    openedRules: Array.isArray(openedRules) ? RULE_IDS.filter((rule) => openedRules.includes(rule)) : [],
    findings: readFindings(record['findings']),
    testResults: readTestResults(record['testResults']),
    decision: oneOf(DECISIONS, record['decision']),
    reason: asText(record['reason']),
  };
}

export function loadProgress(getStorage: StorageGetter): Progress {
  try {
    const record: unknown = JSON.parse(getStorage().getItem(PROGRESS_KEY) ?? 'null');
    if (!isRecord(record) || record['version'] !== PROGRESS_VERSION) return EMPTY_PROGRESS;
    return readProgress(record);
  } catch {
    // Storage is unavailable or the record is not JSON.
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(getStorage: StorageGetter, progress: Progress): void {
  try {
    getStorage().setItem(PROGRESS_KEY, JSON.stringify({ version: PROGRESS_VERSION, ...progress }));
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
