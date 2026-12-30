// The release decision (docs/specs/001-qa-lab.md, section 5): which question a role gets, when bad news
// arrives from the live version, and the ready findings of the Lead scenario. Identifiers only.
import { RULE_IDS } from './catalog';
import type { RuleId } from './catalog';
import type { Finding, Progress } from './progress';
import type { TaskRole } from './roles';

export type QuestionRole = TaskRole | 'lead';

/** The role whose question is on the screen. HR gets the sample report instead of a question. */
export function getQuestionRole({ character, triedRole }: Progress): QuestionRole | null {
  switch (character) {
    case null:
      return 'qa';
    case 'hr':
      return null;
    case 'other':
      return triedRole ?? 'qa';
    default:
      return character;
  }
}

/** Where a role's optional answer (one of the findings) is kept. The QA question has no such answer. */
export const PICK_FIELDS = {
  dev: 'fixFirst',
  analyst: 'releaseBlocker',
  po: 'mostHarmful',
  pm: 'mustFix',
} as const satisfies Partial<Record<TaskRole, keyof Progress>>;
export type PickRole = keyof typeof PICK_FIELDS;

/** `rollback` and `hotfix` are only offered after "Publish", so they also mean the version went live. */
export const wasPublished = ({ decision }: Progress) => decision !== null && decision !== 'stop';

/** Bad news needs both: the visitor published, and called at least one of the findings critical. */
export const hasLiveNews = ({ decision, findings }: Progress) =>
  decision === 'publish' && findings.some((finding) => finding.severity === 'critical');

/** Why there is no live version to take back or to fix. */
export type NotLiveReason = 'no_release' | 'not_published' | 'stopped' | 'rolled_back';

/** The Lead's version is live from the start; everybody else's only after "Publish". Null means live. */
export function getNotLiveReason(progress: Progress): NotLiveReason | null {
  const { character, decision, leadDecision } = progress;
  if (character === 'lead') return leadDecision === 'rollback' ? 'rolled_back' : null;
  switch (decision) {
    case null:
      return getQuestionRole(progress) === null ? 'no_release' : 'not_published';
    case 'stop':
      return 'stopped';
    case 'rollback':
      return 'rolled_back';
    default:
      return null;
  }
}

export const countMissedBugs = ({ findings }: Progress) => RULE_IDS.length - findings.length;

const readyFinding = (
  rule: RuleId,
  severity: Finding['severity'],
  productId: string,
  couponCode: string | null,
): Finding => ({ rule, severity, cart: { productIds: [productId], couponCode } });

/** What the Lead scenario starts with. Never copied into the visitor's own findings. */
export const READY_FINDINGS: readonly Finding[] = [
  readyFinding('stock', 'critical', 'mouse', null),
  readyFinding('expiry', 'medium', 'keyboard', 'ESKI20'),
  readyFinding('minimum', 'medium', 'headphones', 'YENIYIL10'),
  readyFinding('discount', 'low', 'keyboard', 'YENIYIL10'),
];

/** The findings a report is about: a Lead's are the ready ones, everybody else's are their own. */
export const getReportFindings = ({ character, findings }: Progress): readonly Finding[] =>
  character === 'lead' ? READY_FINDINGS : findings;
