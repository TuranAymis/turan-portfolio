import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../data/content';
import { RULE_IDS } from '../../lab/catalog';
import { EMPTY_PROGRESS } from '../../lab/progress';
import type { Progress } from '../../lab/progress';
import { getNotLiveReason } from '../../lab/release';
import { getTaskList } from '../../lab/tasks';
import { ViewState } from '../../types';
import { COMMAND_IDS, PAGE_IDS, getOfferNotice, normalizeText, runCommand } from '../../utils/terminalCommands';

const en = CONTENT.en.translations;
const tr = CONTENT.tr.translations;
const progress = (changes: Partial<Progress> = {}): Progress => ({ ...EMPTY_PROGRESS, ...changes });
const run = (input: string, changes: Partial<Progress> = {}, t = en) => runCommand(input, progress(changes), t);
const text = (input: string, changes: Partial<Progress> = {}, t = en) => run(input, changes, t).lines.map((line) => line.message).join('\n');

describe.each([['English', en], ['Turkish', tr]] as const)('every command in %s', (_language, t) => {
  it('answers and is explained in help', () => {
    const help = text('help', {}, t);
    for (const id of COMMAND_IDS) {
      expect(help).toContain(`${id}`);
      expect(help).toContain(t.commandHelp[id]);
      const { lines, effect } = run(id, {}, t);
      expect(lines.length > 0 || effect !== undefined, id).toBe(true);
      expect(lines.map((line) => line.message).join(), id).not.toMatch(/undefined|\{value\}/);
    }
  });

  it('warns about what it does not know', () => {
    expect(run('foo', {}, t).lines).toEqual([{ message: t.termUnknownCommand.replace('{value}', 'foo'), level: 'WARN' }]);
    for (const [input, unknown, choices] of [
      ['inspect foo', t.termUnknownBug, RULE_IDS],
      ['goto foo', t.termUnknownPage, PAGE_IDS],
    ] as const) {
      const command = input.split(' ')[0]!;
      const result = run(input, {}, t);
      expect(result.lines[0]).toEqual({ message: unknown.replace('{value}', 'foo'), level: 'WARN' });
      const offered = { type: 'offer' as const, command: command as 'inspect' | 'goto', word: 'foo', choices: choices.map((choice) => `${command} ${choice}`) };
      expect(result.effect).toEqual(offered);
      expect(getOfferNotice(offered, t)).toBe(result.lines[0]!.message);
      const bare = run(command, {}, t);
      expect(bare.lines).toEqual([{ message: `${t.termUsage}: ${command} <${choices.join(' | ')}>`, level: 'WARN' }]);
      expect(bare.effect).toEqual({ ...offered, word: undefined });
      expect(getOfferNotice({ command: offered.command }, t)).toBe(bare.lines[0]!.message);
      expect(text('help', {}, t)).toContain(`${command} <${t.termWords[command as 'inspect' | 'goto']}>`);
    }
  });
});

it('ignores case and extra spaces, also from a Turkish keyboard', () => {
  expect(normalizeText('  HOTFİX ')).toBe('hotfix');
  expect(run('INSPECT   Discount ').effect).toEqual({ type: 'show-source', rule: 'discount' });
  expect(run('İNSPECT DİSCOUNT').effect).toEqual({ type: 'show-source', rule: 'discount' });
  expect(run('test').effect).toEqual({ type: 'run-tests' });
  expect(run('ROLLBACK', { decision: 'publish' }).changes).toEqual({ decision: 'rollback' });
});

it('does not take a word it does not need, a built-in name or a "$" pattern for a command', () => {
  for (const input of ['rollback now', 'constructor', '__proto__', '$&']) {
    const result = run(input, { decision: 'publish' });
    expect(result.lines).toEqual([{ message: `Command not found: ${input}. Type 'help' to see the commands.`, level: 'WARN' }]);
    expect(result.changes).toBeUndefined();
  }
  expect(run('inspect toString').lines[0]?.message).toBe('Bug not found: tostring.');
});

it('opens the code of every bug and every page', () => {
  for (const rule of RULE_IDS) expect(run(`inspect ${rule}`).effect).toEqual({ type: 'show-source', rule });
  expect(PAGE_IDS.map((page) => run(`goto ${page}`).effect)).toEqual(
    [ViewState.HOME, ViewState.ABOUT, ViewState.SKILLS, ViewState.EXPERIENCE, ViewState.PROJECTS, ViewState.QA_LAB, ViewState.CONTACT].map(
      (view) => ({ type: 'navigate', view }),
    ),
  );
});

it('counts the rules as read once they are printed', () => {
  const { lines, changes } = run('rules');
  for (const rule of RULE_IDS) expect(lines.map((line) => line.message).join('\n')).toContain(en.labRules[rule]);
  expect(getTaskList(progress(changes)).tasks.find((task) => task.id === 'read_rules')?.done).toBe(true);
});

describe('whoami', () => {
  it('says Guest without a name and a role', () => {
    expect(text('whoami')).toBe('Name: Guest\nRole: Not chosen');
    expect(text('whoami', {}, tr)).toBe('Ad: Misafir\nRol: Seçilmedi');
  });

  it('says the name, the role and the sub-role', () => {
    const visitor = { name: 'Ayşe', character: 'qa', subRole: 'automation' } as const;
    expect(text('whoami', visitor)).toBe(`Name: Ayşe\nRole: ${en.characters.qa} · ${en.subRoles.automation}`);
    expect(text('whoami', visitor, tr)).toBe('Ad: Ayşe\nRol: QA · Otomasyon');
  });
});

describe('status', () => {
  it('lists the tasks and the findings', () => {
    const output = text('status', { character: 'dev', findings: [{ rule: 'stock', severity: 'critical' }, { rule: 'expiry', severity: null }] });
    expect(output).toContain('2/7');
    expect(output).toContain(`[x] ${en.tasks.find_first_bug}`);
    expect(output).toContain(`[ ] ${en.tasks.show_root_cause}`);
    expect(output).toContain('stock check (Severity: Critical)');
    expect(output).toContain(`coupon expiry (Severity: ${en.severityNone})`);
  });

  it('says when nothing is reported, and shows the ready findings to the Lead', () => {
    expect(text('status')).toContain(en.labFindingsEmpty);
    expect(text('status', { character: 'lead' })).toContain(`${en.leadFindings}: 4`);
  });
});

describe('rollback and hotfix', () => {
  it('decide only on a live version, and say why when it is not live', () => {
    for (const [changes, reason] of [
      [{}, 'not_published'],
      [{ character: 'other' }, 'not_published'],
      [{ character: 'hr' }, 'no_release'],
      [{ decision: 'stop' }, 'stopped'],
      [{ decision: 'rollback' }, 'rolled_back'],
      [{ character: 'lead', leadDecision: 'rollback', decision: 'publish' }, 'rolled_back'],
    ] as const) {
      expect(getNotLiveReason(progress(changes))).toBe(reason);
      for (const command of ['rollback', 'hotfix']) {
        for (const t of [en, tr]) expect(run(command, changes, t)).toEqual({ lines: [{ message: t.termNotLive[reason], level: 'WARN' }] });
      }
    }
  });

  it('save the decision of a published version, with or without a critical finding', () => {
    for (const command of ['rollback', 'hotfix'] as const) {
      for (const decision of ['publish', 'hotfix'] as const) {
        const result = run(command, { decision });
        expect(result.changes).toEqual({ decision: command });
        expect(result.lines.map((line) => line.message)).toEqual([`Decision: ${en.decisions[command]}`, en.outcomes[command]]);
      }
    }
  });

  it("save the Lead's decision apart from the own one", () => {
    for (const leadDecision of [null, 'keep_live', 'hotfix'] as const) {
      expect(run('rollback', { character: 'lead', leadDecision, decision: 'stop' }).changes).toEqual({ leadDecision: 'rollback' });
    }
  });
});
