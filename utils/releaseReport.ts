import type { Progress } from '../lab/progress';
import { EMPTY_PROGRESS } from '../lab/progress';
import { READY_FINDINGS, getReportFindings } from '../lab/release';
import { store } from '../lab/store';
import { runStoreTests, summarizeRun } from '../lab/testRunner';
import type { TranslationDictionary } from '../types';
import { describeCart } from './cartEvidence';
import { CONTACT_EMAIL } from './contactHandler';
import { formatTestRun } from './testRunReport';

export interface ReportFinding {
  rule: string;
  shortRule: string;
  /** Missing only when the saved cart could not be read. */
  evidence?: { cart: string; expected: string; shown: string };
  severity: string;
}

/** The report in the visitor's language. Whatever is missing is said in words, never left out. */
export interface ReleaseReport {
  title: string;
  name: string;
  role: string;
  findings: ReportFinding[];
  tests: string[];
  decision: string;
  reason: string;
}

/** The visitor's name and role in words, the same in the report and in `whoami`. */
export function describeVisitor({ name, character, subRole }: Progress, t: TranslationDictionary) {
  return {
    name: name.trim() || t.profileGuest,
    role: character ? [t.characters[character], ...(subRole ? [t.subRoles[subRole]] : [])].join(' · ') : t.reportNoRole,
  };
}

function describeDecision(progress: Progress, t: TranslationDictionary): string {
  const { character, decision, leadDecision } = progress;
  if (character === 'lead') return leadDecision ? t.decisions[leadDecision] : t.reportNoDecision;
  if (decision === null) return t.reportNoDecision;
  if (decision === 'publish' || decision === 'stop') return t.decisions[decision];
  return `${t.decisions.publish} → ${t.decisions[decision]}`;
}

/** A Lead's report is about the ready scenario; everybody else's holds only their own work. */
export function buildReport(progress: Progress, t: TranslationDictionary): ReleaseReport {
  const { testResults } = progress;
  const reason = progress.character === 'lead' ? progress.leadReason : progress.reason;
  return {
    title: t.reportTitle,
    ...describeVisitor(progress, t),
    findings: getReportFindings(progress).map((finding) => ({
      rule: t.labRules[finding.rule],
      shortRule: t.testRules[finding.rule],
      ...(finding.cart && { evidence: describeCart(finding.cart, t) }),
      severity: finding.severity ? t.severities[finding.severity] : t.severityNone,
    })),
    tests: testResults
      ? formatTestRun(summarizeRun(testResults), t).flatMap(({ message, level }) => (level === 'INFO' ? [message] : []))
      : [t.reportNoTests],
    decision: describeDecision(progress, t),
    reason: reason.trim() || t.reportNoReason,
  };
}

/** What HR sees: the report of a made-up visitor, built the same way as a real one. */
export function buildSampleReport(t: TranslationDictionary): ReleaseReport {
  const sample: Progress = {
    ...EMPTY_PROGRESS,
    name: t.reportSampleName,
    character: 'qa',
    findings: READY_FINDINGS.slice(0, 2),
    testResults: runStoreTests(store).results,
    decision: 'stop',
    reason: t.reportSampleReason,
  };
  return { ...buildReport(sample, t), title: t.reportSampleTitle };
}

type Detail = 'full' | 'short' | 'rules';

function toLines(report: ReleaseReport, t: TranslationDictionary, detail: Detail, reason = report.reason): string[] {
  const findingLines = ({ rule, shortRule, evidence, severity }: ReportFinding, index: number) => {
    const heading = `${index + 1}. ${detail === 'full' ? rule : shortRule} (${severity})`;
    if (!evidence || detail === 'rules') return [heading];
    return [
      heading,
      `${t.labFindingCart}: ${evidence.cart}`,
      `${t.labExpected}: ${evidence.expected}`,
      `${t.labShown}: ${evidence.shown}`,
    ];
  };
  return [
    report.title,
    `${t.reportName}: ${report.name}`,
    `${t.reportRole}: ${report.role}`,
    '',
    `${t.labFindingsTitle}:`,
    ...(report.findings.length === 0 ? [t.reportNoFindings] : report.findings.flatMap(findingLines)),
    '',
    `${t.labTestsTitle}: ${report.tests.join('. ')}`,
    `${t.profileDecision}: ${report.decision}`,
    `${t.reportReason}: ${reason}`,
  ];
}

export const formatReport = (report: ReleaseReport, t: TranslationDictionary) => toLines(report, t, 'full').join('\n');

/** Browsers on Windows ignore a mail link of more than 2048 characters without a word. */
export const MAX_MAIL_LINK_LENGTH = 2000;

// Half of a broken emoji makes `encodeURIComponent` throw.
const encode = (text: string) => encodeURIComponent(text.replace(/\p{Surrogate}/gu, '\uFFFD'));

/**
 * The link that opens the visitor's e-mail app with the report in it. A report that does not fit gets
 * shorter findings first; only then is the reason left out, and the e-mail says what is missing.
 */
export function buildReportMail(report: ReleaseReport, t: TranslationDictionary): { href: string; isShortened: boolean } {
  const toLink = (lines: string[]) =>
    `mailto:${CONTACT_EMAIL}?subject=${encode(`[QA Lab] ${report.title}`)}&body=${encode(lines.join('\n')).replaceAll('%0A', '%0D%0A')}`;
  const fits = (link: string) => link.length <= MAX_MAIL_LINK_LENGTH;

  const complete = [toLink(toLines(report, t, 'full')), toLink(toLines(report, t, 'short'))].find(fits);
  if (complete) return { href: complete, isShortened: false };

  const note = ['', t.reportMailShortened];
  const withReason = toLink([...toLines(report, t, 'rules'), ...note]);
  return {
    href: fits(withReason) ? withReason : toLink([...toLines(report, t, 'rules', t.reportMailNoReason), ...note]),
    isShortened: true,
  };
}
