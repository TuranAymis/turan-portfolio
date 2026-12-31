// What every terminal command answers (docs/specs/001-qa-lab.md, section 4). Pure code: the caller
// prints the lines, saves the changes and carries out the effect.
import { RULE_IDS } from '../lab/catalog';
import type { RuleId } from '../lab/catalog';
import type { Progress } from '../lab/progress';
import { getNotLiveReason, getReportFindings } from '../lab/release';
import { ROLE_TASKS, getTaskList } from '../lab/tasks';
import { ViewState } from '../types';
import type { LogEntry, TranslationDictionary } from '../types';
import { describeVisitor } from './releaseReport';

/** The one list behind `help`, the terminal's buttons and the command palette. */
export const COMMAND_IDS = [
  'help',
  'rules',
  'run-tests',
  'inspect',
  'status',
  'report',
  'rollback',
  'hotfix',
  'whoami',
  'goto',
  'clear',
] as const;
export type CommandId = (typeof COMMAND_IDS)[number];

export const PAGES = {
  home: ViewState.HOME,
  about: ViewState.ABOUT,
  skills: ViewState.SKILLS,
  exp: ViewState.EXPERIENCE,
  projects: ViewState.PROJECTS,
  'qa-lab': ViewState.QA_LAB,
  contact: ViewState.CONTACT,
} as const;
export type PageId = keyof typeof PAGES;
export const PAGE_IDS = Object.keys(PAGES) as PageId[];

function helpName(id: CommandId, t: TranslationDictionary): string {
  if (id === 'run-tests') return 'run-tests (test)';
  return id === 'inspect' || id === 'goto' ? `${id} <${t.termWords[id]}>` : id;
}

export type OutputLine = Pick<LogEntry, 'message' | 'level'>;

export type CommandEffect =
  | { type: 'clear' }
  | { type: 'run-tests' }
  | { type: 'navigate'; view: ViewState }
  | { type: 'open-report' }
  | { type: 'show-source'; rule: RuleId }
  | OfferEffect;

/**
 * The command needs one more word; every choice is a complete command.
 * It carries what was typed, not the sentence, so the notice can follow the language.
 */
export interface OfferEffect {
  type: 'offer';
  command: 'inspect' | 'goto';
  word?: string;
  choices: string[];
}

export interface CommandResult {
  lines: OutputLine[];
  changes?: Partial<Progress>;
  effect?: CommandEffect;
}

/** On a Turkish keyboard the capital of "i" is "İ", which lower-cases to "i" and a combining dot. */
export const normalizeText = (text: string) => text.trim().toLowerCase().replaceAll('\u0307', '');

const info = (message: string): OutputLine => ({ message, level: 'INFO' });
const warn = (message: string): OutputLine => ({ message, level: 'WARN' });
const fill = (text: string, value: string) => text.replace('{value}', () => value);

function listStatus(progress: Progress, t: TranslationDictionary): OutputLine[] {
  const { tasks, doneCount } = getTaskList(progress);
  const { character, triedRole } = progress;
  const findings = getReportFindings(progress);
  return [
    info(`${t.profileTasks}: ${doneCount}/${tasks.length} ${t.profileTasksDone}`),
    ...tasks.map(({ id, done }) => {
      const tried = id === 'try_role_task' && triedRole ? ` (${t.characters[triedRole]}: ${t.tasks[ROLE_TASKS[triedRole]]})` : '';
      return info(`  [${done ? 'x' : ' '}] ${t.tasks[id]}${tried}`);
    }),
    info(`${character === 'lead' ? t.leadFindings : t.labFindingsTitle}: ${findings.length}`),
    ...findings.map(({ rule, severity }) =>
      info(`  - ${t.testRules[rule]} (${t.severityLabel}: ${severity ? t.severities[severity] : t.severityNone})`),
    ),
    ...(findings.length === 0 ? [info(`  ${t.labFindingsEmpty}`)] : []),
  ];
}

function decideLive(decision: 'rollback' | 'hotfix', progress: Progress, t: TranslationDictionary): CommandResult {
  const reason = getNotLiveReason(progress);
  if (reason) return { lines: [warn(t.termNotLive[reason])] };
  return {
    lines: [info(`${t.profileDecision}: ${t.decisions[decision]}`), info(t.outcomes[decision])],
    changes: progress.character === 'lead' ? { leadDecision: decision } : { decision },
  };
}

const OFFER_WORDS = { inspect: RULE_IDS, goto: PAGE_IDS } as const;

const usageLine = (command: OfferEffect['command'], t: TranslationDictionary) =>
  `${t.termUsage}: ${command} <${OFFER_WORDS[command].join(' | ')}>`;

/** What is wrong with a command that was left open: the word is unknown, or it is missing. */
export function getOfferNotice({ command, word }: Pick<OfferEffect, 'command' | 'word'>, t: TranslationDictionary): string {
  if (!word) return usageLine(command, t);
  return fill(command === 'inspect' ? t.termUnknownBug : t.termUnknownPage, word);
}

/** A command that needs one word out of a list: says what is wrong and offers the list. */
function offer(command: OfferEffect['command'], word: string | undefined, t: TranslationDictionary): CommandResult {
  const effect: OfferEffect = { type: 'offer', command, word, choices: OFFER_WORDS[command].map((choice) => `${command} ${choice}`) };
  const usage = usageLine(command, t);
  return { lines: (word ? [getOfferNotice(effect, t), usage] : [usage]).map(warn), effect };
}

export function runCommand(input: string, progress: Progress, t: TranslationDictionary): CommandResult {
  const [name = '', ...words] = normalizeText(input).split(/\s+/);
  const word = words.length === 0 ? undefined : words.join(' ');

  if (name === 'inspect') {
    const rule = RULE_IDS.find((id) => id === word);
    return rule ? { lines: [], effect: { type: 'show-source', rule } } : offer(name, word, t);
  }
  if (name === 'goto') {
    const page = PAGE_IDS.find((id) => id === word);
    return page ? { lines: [], effect: { type: 'navigate', view: PAGES[page] } } : offer(name, word, t);
  }

  // No other command takes a word, so "status now" is as unknown as "statusnow".
  switch (word === undefined ? name : '') {
    case 'help':
      return {
        lines: [
          info(t.termHelpIntro),
          ...COMMAND_IDS.map((id) => info(`  ${helpName(id, t).padEnd(16)} - ${t.commandHelp[id]}`)),
        ],
      };
    case 'clear':
      return { lines: [], effect: { type: 'clear' } };
    case 'run-tests':
    case 'test':
      return { lines: [], effect: { type: 'run-tests' } };
    case 'rules':
      return {
        lines: [
          info(`${t.labRulesTitle}:`),
          ...RULE_IDS.map((rule, index) => info(`  ${index + 1}. ${t.labRules[rule]} [${rule}]`)),
          info(t.termRulesHint),
        ],
        changes: { openedRules: [...RULE_IDS] },
      };
    case 'status':
      return { lines: listStatus(progress, t) };
    case 'report':
      return { lines: [info(t.termReportOpened)], effect: { type: 'open-report' } };
    case 'rollback':
    case 'hotfix':
      return decideLive(name as 'rollback' | 'hotfix', progress, t);
    case 'whoami': {
      const visitor = describeVisitor(progress, t);
      return { lines: [info(`${t.reportName}: ${visitor.name}`), info(`${t.reportRole}: ${visitor.role}`)] };
    }
    case 'system_force_exception':
      return { lines: [warn(t.termSimulationOff)] };
    default:
      return { lines: [warn(fill(t.termUnknownCommand, input.trim()))] };
  }
}
