// The task list is never stored: it is worked out from the character and the saved progress
// (docs/specs/001-qa-lab.md, section 2). Identifiers only; labels live in data/content.ts.
import { RULE_IDS } from './catalog';
import type { RuleId } from './catalog';
import type { Progress } from './progress';
import type { TaskRole } from './roles';

export const TASK_IDS = [
  'choose_character',
  'read_rules',
  'find_first_bug',
  'run_tests',
  'set_severity',
  'decide_release',
  'find_all_bugs',
  'show_root_cause',
  'match_rules',
  'pick_most_harmful',
  'pick_must_fix',
  'try_role_task',
  'review_ready_findings',
  'decide_live_release',
  'see_report',
  'open_featured_project',
  'see_sample_report',
] as const;
export type TaskId = (typeof TASK_IDS)[number];

export interface Task {
  id: TaskId;
  done: boolean;
}

export interface TaskList {
  tasks: Task[];
  doneCount: number;
}

const COMMON_TASKS: readonly TaskId[] = [
  'choose_character',
  'read_rules',
  'find_first_bug',
  'run_tests',
  'set_severity',
  'decide_release',
];

export const ROLE_TASKS: Record<TaskRole, TaskId> = {
  qa: 'find_all_bugs',
  dev: 'show_root_cause',
  analyst: 'match_rules',
  po: 'pick_most_harmful',
  pm: 'pick_must_fix',
};

function taskIdsFor(character: Progress['character']): readonly TaskId[] {
  switch (character) {
    case null:
      return COMMON_TASKS;
    case 'lead':
      return ['choose_character', 'review_ready_findings', 'decide_live_release', 'see_report'];
    case 'hr':
      return ['choose_character', 'open_featured_project', 'see_sample_report'];
    case 'other':
      return [...COMMON_TASKS, 'try_role_task'];
    default:
      return [...COMMON_TASKS, ROLE_TASKS[character]];
  }
}

function isDone(id: TaskId, progress: Progress): boolean {
  const { findings, steps } = progress;
  const isFinding = (rule: RuleId | null) => findings.some((finding) => finding.rule === rule);
  switch (id) {
    case 'choose_character':
      return progress.character !== null;
    case 'read_rules':
      return RULE_IDS.every((rule) => progress.openedRules.includes(rule));
    case 'find_first_bug':
      return findings.length > 0;
    case 'run_tests':
      return progress.testResults !== null;
    case 'set_severity':
      return findings.length > 0 && findings.every((finding) => finding.severity !== null);
    case 'decide_release':
      return progress.decision !== null;
    case 'find_all_bugs':
      return RULE_IDS.every(isFinding);
    case 'show_root_cause':
      return steps.includes('root_cause_shown');
    case 'match_rules':
      // A finding is only accepted with the rule it breaks, so two findings are two correct matches.
      return findings.length >= 2;
    case 'pick_most_harmful':
      return isFinding(progress.mostHarmful);
    case 'pick_must_fix':
      return isFinding(progress.mustFix);
    case 'try_role_task':
      return progress.triedRole !== null && isDone(ROLE_TASKS[progress.triedRole], progress);
    case 'review_ready_findings':
      return steps.includes('ready_findings_reviewed');
    case 'decide_live_release':
      return progress.leadDecision !== null;
    case 'see_report':
      return steps.includes('lead_report_seen');
    case 'open_featured_project':
      return steps.includes('featured_project_opened');
    case 'see_sample_report':
      return steps.includes('sample_report_seen');
  }
}

export function getTaskList(progress: Progress): TaskList {
  const tasks = taskIdsFor(progress.character).map((id): Task => ({ id, done: isDone(id, progress) }));
  return { tasks, doneCount: tasks.filter((task) => task.done).length };
}

const DECISION_TASKS: readonly TaskId[] = ['decide_release', 'decide_live_release'];

export function hasDecisionTask(progress: Progress): boolean {
  return taskIdsFor(progress.character).some((id) => DECISION_TASKS.includes(id));
}

export type ReportPart = 'tests' | 'decision';

/** What the panel summary calls missing: only steps that are on the role's own task list. */
export function getMissingReportParts(progress: Progress): ReportPart[] {
  const open = getTaskList(progress).tasks.filter((task) => !task.done).map((task) => task.id);
  const parts: ReportPart[] = [];
  if (open.includes('run_tests')) parts.push('tests');
  if (open.includes('decide_release') || open.includes('decide_live_release')) parts.push('decision');
  return parts;
}
