import { describe, expect, it } from 'vitest';
import { EMPTY_PROGRESS } from '../../lab/progress';
import type { Finding, Progress } from '../../lab/progress';
import { store } from '../../lab/store';
import { getMissingReportParts, getTaskList, hasDecisionTask } from '../../lab/tasks';
import type { TaskId } from '../../lab/tasks';
import { runStoreTests } from '../../lab/testRunner';

const progress = (changes: Partial<Progress>): Progress => ({ ...EMPTY_PROGRESS, ...changes });
const idsOf = (changes: Partial<Progress>) => getTaskList(progress(changes)).tasks.map((task) => task.id);
const isDone = (id: TaskId, changes: Partial<Progress>) =>
  getTaskList(progress(changes)).tasks.find((task) => task.id === id)?.done;

const found = (...rules: Finding['rule'][]): Finding[] => rules.map((rule) => ({ rule, severity: null }));

// Written out by hand from docs/specs/001-qa-lab.md, section 2.
const COMMON: TaskId[] = [
  'choose_character',
  'read_rules',
  'find_first_bug',
  'run_tests',
  'set_severity',
  'decide_release',
];

describe('task list of each character', () => {
  it.each<[string, Partial<Progress>, TaskId[]]>([
    ['no character', {}, COMMON],
    ['QA + Automation', { character: 'qa', subRole: 'automation' }, [...COMMON, 'find_all_bugs']],
    ['DEV + BE', { character: 'dev', subRole: 'backend' }, [...COMMON, 'show_root_cause']],
    ['Analyst', { character: 'analyst' }, [...COMMON, 'match_rules']],
    ['PO', { character: 'po' }, [...COMMON, 'pick_most_harmful']],
    ['PM', { character: 'pm' }, [...COMMON, 'pick_must_fix']],
    ['Other', { character: 'other' }, [...COMMON, 'try_role_task']],
    ['Other trying DEV', { character: 'other', triedRole: 'dev' }, [...COMMON, 'try_role_task']],
    [
      'Lead + CTO',
      { character: 'lead', subRole: 'cto' },
      ['choose_character', 'review_ready_findings', 'decide_live_release', 'see_report'],
    ],
    [
      'HR + Recruiter',
      { character: 'hr', subRole: 'recruiter' },
      ['choose_character', 'open_featured_project', 'see_sample_report'],
    ],
  ])('%s', (_name, changes, expected) => {
    expect(idsOf(changes)).toEqual(expected);
  });
});

describe('when a task is done', () => {
  it('starts with nothing done, and choosing a character is the first one', () => {
    expect(getTaskList(EMPTY_PROGRESS).doneCount).toBe(0);
    expect(getTaskList(progress({ character: 'po' })).doneCount).toBe(1);
  });

  it('reads the rules only when all four are open', () => {
    expect(isDone('read_rules', { openedRules: ['stock', 'expiry', 'minimum'] })).toBe(false);
    expect(isDone('read_rules', { openedRules: ['stock', 'expiry', 'minimum', 'discount'] })).toBe(true);
  });

  it('finds the first bug and runs the tests', () => {
    expect(isDone('find_first_bug', { findings: found('stock') })).toBe(true);
    expect(isDone('run_tests', { testResults: runStoreTests(store).results })).toBe(true);
  });

  it('sets the severity only when there is a finding and none is left without one', () => {
    expect(isDone('set_severity', {})).toBe(false);
    expect(isDone('set_severity', { findings: [{ rule: 'stock', severity: 'low' }, ...found('expiry')] })).toBe(false);
    expect(isDone('set_severity', { findings: [{ rule: 'stock', severity: 'low' }] })).toBe(true);
  });

  it('counts the QA and analyst findings', () => {
    expect(isDone('find_all_bugs', { character: 'qa', findings: found('stock', 'expiry', 'minimum') })).toBe(false);
    expect(
      isDone('find_all_bugs', { character: 'qa', findings: found('stock', 'expiry', 'minimum', 'discount') }),
    ).toBe(true);
    expect(isDone('match_rules', { character: 'analyst', findings: found('stock') })).toBe(false);
    expect(isDone('match_rules', { character: 'analyst', findings: found('stock', 'expiry') })).toBe(true);
  });

  it('accepts a PO or PM pick only from the findings, each for its own task', () => {
    const findings = found('stock');
    expect(isDone('pick_most_harmful', { character: 'po', findings, mostHarmful: 'stock' })).toBe(true);
    expect(isDone('pick_most_harmful', { character: 'po', findings, mostHarmful: 'expiry' })).toBe(false);
    expect(isDone('pick_most_harmful', { character: 'po', findings, mustFix: 'stock' })).toBe(false);
    expect(isDone('pick_must_fix', { character: 'pm', findings, mustFix: 'stock' })).toBe(true);
    expect(isDone('pick_must_fix', { character: 'pm', findings, mostHarmful: 'stock' })).toBe(false);
  });

  it('finishes the Other task with the task of the chosen role', () => {
    const steps: Progress['steps'] = ['root_cause_shown'];
    expect(isDone('show_root_cause', { character: 'dev', steps })).toBe(true);
    expect(isDone('try_role_task', { character: 'other', steps })).toBe(false);
    expect(isDone('try_role_task', { character: 'other', triedRole: 'dev', steps })).toBe(true);
    expect(isDone('try_role_task', { character: 'other', triedRole: 'qa', steps })).toBe(false);
  });

  it('finishes the Lead and HR lists', () => {
    expect(
      getTaskList(
        progress({ character: 'lead', leadDecision: 'keep_live', steps: ['ready_findings_reviewed', 'lead_report_seen'] }),
      ).doneCount,
    ).toBe(4);
    expect(
      getTaskList(progress({ character: 'hr', steps: ['featured_project_opened', 'sample_report_seen'] })).doneCount,
    ).toBe(3);
  });

  it('keeps the report task of each character apart', () => {
    expect(isDone('see_report', { character: 'lead', steps: ['report_seen', 'sample_report_seen'] })).toBe(false);
    expect(isDone('see_report', { character: 'lead', steps: ['lead_report_seen'] })).toBe(true);
    expect(isDone('see_sample_report', { character: 'hr', steps: ['report_seen', 'lead_report_seen'] })).toBe(false);
  });

  it('keeps the Lead decision and the visitor decision apart', () => {
    expect(isDone('decide_release', { character: 'qa', leadDecision: 'rollback' })).toBe(false);
    expect(isDone('decide_live_release', { character: 'lead', decision: 'rollback' })).toBe(false);
  });
});

describe('which characters have a decision task', () => {
  it('has none for HR, even with a decision saved as another character', () => {
    expect(hasDecisionTask(progress({ character: 'hr', decision: 'publish' }))).toBe(false);
  });

  it.each([null, 'qa', 'dev', 'analyst', 'po', 'pm', 'other', 'lead'] as const)('has one for %s', (character) => {
    expect(hasDecisionTask(progress({ character }))).toBe(true);
  });
});

describe('what the panel summary calls missing', () => {
  const testResults = runStoreTests(store).results;

  it('misses nothing once the HR (3/3) or Lead (4/4) list is done', () => {
    const hr = progress({ character: 'hr', steps: ['featured_project_opened', 'sample_report_seen'] });
    const lead = progress({
      character: 'lead',
      leadDecision: 'keep_live',
      steps: ['ready_findings_reviewed', 'lead_report_seen'],
    });
    expect([getTaskList(hr).doneCount, getMissingReportParts(hr)]).toEqual([3, []]);
    expect([getTaskList(lead).doneCount, getMissingReportParts(lead)]).toEqual([4, []]);
  });

  it('asks the Lead for the live release decision, not the visitor one', () => {
    expect(getMissingReportParts(progress({ character: 'lead', decision: 'rollback' }))).toEqual(['decision']);
  });

  it.each([null, 'qa', 'dev', 'analyst', 'po', 'pm', 'other'] as const)(
    'still asks %s for the test run and the decision',
    (character) => {
      const missing = (changes: Partial<Progress>) => getMissingReportParts(progress({ character, ...changes }));
      expect(missing({})).toEqual(['tests', 'decision']);
      expect(missing({ testResults })).toEqual(['decision']);
      expect(missing({ decision: 'rollback' })).toEqual(['tests']);
      expect(missing({ testResults, decision: 'rollback' })).toEqual([]);
    },
  );
});

it('keeps the shared progress when the role changes', () => {
  const qa = progress({
    character: 'qa',
    openedRules: ['stock', 'expiry', 'minimum', 'discount'],
    testResults: runStoreTests(store).results,
  });
  for (const character of ['qa', 'pm'] as const) {
    const { tasks, doneCount } = getTaskList({ ...qa, character });
    expect([doneCount, tasks.length]).toEqual([3, 7]);
  }
});
