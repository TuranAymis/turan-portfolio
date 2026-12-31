import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTENT, SKILLS } from '../../data/content';
import { PRODUCTS, RULE_IDS } from '../../lab/catalog';
import { DECISIONS, EMPTY_PROGRESS, LEAD_DECISIONS, SEVERITIES } from '../../lab/progress';
import { PICK_FIELDS, getQuestionRole } from '../../lab/release';
import { CHARACTER_IDS, CHARACTER_SUB_ROLES } from '../../lab/roles';
import { TASK_IDS } from '../../lab/tasks';
import { CHECK_IDS } from '../../lab/testRunner';

const en = CONTENT.en;
const tr = CONTENT.tr;

/** Every text with its full path, for example `labRules.stock`. */
const collectTexts = (value: unknown, path = ''): [string, string][] =>
  typeof value === 'object' && value !== null
    ? Object.entries(value).flatMap(([key, child]) => collectTexts(child, path ? `${path}.${key}` : key))
    : [[path, String(value)]];

const enTexts = new Map(collectTexts(en.translations));
const trTexts = new Map(collectTexts(tr.translations));

/** Names, abbreviations and terms that are written the same way in Turkish. */
const SAME_IN_BOTH = new Set([
  'Agile / Scrum', 'qa_lab', 'QA Lab', 'Rollback', 'Hotfix', 'Mouse',
  'DEV', 'QA', 'PM', 'PO', 'CTO', 'FE', 'BE', 'FS', 'DevOps', 'Business', 'Data',
  'Tech Lead', 'Team Lead', 'QA Lead', 'Engineering Manager', 'Scrum Master',
]);

describe('translations', () => {
  it('has the same number of terminal start-up lines in both languages', () => {
    expect(tr.logs).toHaveLength(en.logs.length);
  });

  it('has the same keys in English and Turkish, at every depth', () => {
    expect([...trTexts.keys()].sort()).toEqual([...enTexts.keys()].sort());
  });

  it('translates the feedback window, intro, contact log and page texts outside the game', () => {
    const paths = ['feedback.title', 'feedback.submit', 'feedback.types.bug', 'contactUplinkLog', 'contactToastTitle', 'contactNamePlaceholder', 'contactEmailLink', 'mail.contactSubject', 'mail.name', 'syncedLabel', 'expandingJobLog', 'introBoot', 'introInit'];
    for (const path of paths) {
      expect(enTexts.has(path), path).toBe(true);
      expect(trTexts.get(path), path).not.toBe(enTexts.get(path));
    }
    expect(trTexts.get('expandingJobLog')).toContain('{value}');
  });

  it('keeps the same placeholders in both languages', () => {
    const placeholders = (text: string | undefined) => (text?.match(/\{\w+\}/g) ?? []).sort();
    for (const [path, text] of enTexts) expect(placeholders(trTexts.get(path)), path).toEqual(placeholders(text));
  });

  it('leaves no English text in Turkish', () => {
    const same = [...enTexts].filter(([path, text]) => trTexts.get(path) === text).map(([, text]) => text);
    expect(same.filter((text) => !SAME_IN_BOTH.has(text))).toEqual([]);
  });

  it('names every store check and rule in both languages', () => {
    for (const { translations } of [en, tr]) {
      expect(Object.keys(translations.testChecks)).toEqual([...CHECK_IDS]);
      expect(Object.keys(translations.testRules)).toEqual([...RULE_IDS]);
      for (const label of [...Object.values(translations.testChecks), ...Object.values(translations.testRules)]) {
        expect(label.trim()).not.toBe('');
      }
    }
  });

  it('names every character, sub-role, task and decision in both languages', () => {
    const subRoles = Object.values(CHARACTER_SUB_ROLES).flat();
    for (const { translations: t } of [en, tr]) {
      for (const [labels, ids] of [
        [t.characters, CHARACTER_IDS],
        [t.characterHints, CHARACTER_IDS],
        [t.subRoles, subRoles],
        [t.subRoleHints, subRoles],
        [t.tasks, TASK_IDS],
        [t.decisions, new Set([...DECISIONS, ...LEAD_DECISIONS])],
        [t.outcomes, new Set([...DECISIONS, ...LEAD_DECISIONS])],
        [t.leadOptions, LEAD_DECISIONS],
        [t.severities, SEVERITIES],
        [t.decisionPicks, Object.keys(PICK_FIELDS)],
      ] as const) {
        expect(Object.keys(labels).sort()).toEqual([...ids].sort());
        for (const label of Object.values(labels)) expect(label.trim()).not.toBe('');
      }
    }
  });

  it('names every product, rule text and hint of the QA Lab in both languages', () => {
    for (const { translations: t } of [en, tr]) {
      for (const [labels, ids] of [
        [t.labProducts, PRODUCTS.map((product) => product.id)],
        [t.labRules, RULE_IDS],
        [t.labHints, RULE_IDS],
      ] as const) {
        expect(Object.keys(labels)).toEqual([...ids]);
        for (const label of Object.values(labels)) expect(label.trim()).not.toBe('');
      }
    }
  });

  it('asks every role the question written in the spec, in both languages', () => {
    const spec = readFileSync('docs/specs/001-qa-lab.md', 'utf-8');
    expect(Object.keys(tr.translations.decisionQuestions)).toHaveLength(6);
    // Each character is looked up in its own row of the question table; "other" and no character share QA's.
    const rows = [
      ['qa', 'QA'],
      ['dev', 'DEV'],
      ['analyst', 'Analist'],
      ['po', 'PO'],
      ['pm', 'PM'],
      ['lead', 'Lider'],
      ['other', 'QA'],
      [null, 'QA'],
    ] as const;
    expect(spec).toContain("| Diğer, karakter yok | QA'nın sorusu");
    for (const [character, label] of rows) {
      const role = getQuestionRole({ ...EMPTY_PROGRESS, character });
      expect(role, String(character)).not.toBeNull();
      if (role === null) continue;
      expect(spec, String(character)).toContain(`| ${label} | ${tr.translations.decisionQuestions[role]} |`);
    }
    expect(en.translations.decisionQuestions).toEqual({
      qa: 'Would you approve the release with this evidence?',
      dev: 'Which bug would you fix first?',
      analyst: 'Which broken rule stops the release?',
      po: 'Which one hurts users the most?',
      pm: 'Do you keep the date, or wait for the fix?',
      lead: 'Rollback, hotfix or keep it live?',
    });
  });

  it('tells what a decision leads to without judging it', () => {
    const judging = /doğru|yanlış|hatalı karar|\b(right|wrong|correct|incorrect|mistake|should have|Turan)\b/i;
    for (const { translations: t } of [en, tr]) {
      const texts = [
        ...Object.values(t.outcomes),
        ...Object.values(t.missedReleased),
        ...Object.values(t.missedStopped),
        t.liveNews,
        t.liveNewsQuestion,
      ];
      for (const text of texts) expect(text).not.toMatch(judging);
      expect(t.missedReleased.other).toContain('{count}');
      expect(t.missedStopped.other).toContain('{count}');
    }
  });

  it('has no empty translation values', () => {
    for (const texts of [enTexts, trTexts]) {
      for (const [path, text] of texts) expect(text.trim(), path).not.toBe('');
    }
  });

  it('presents the current seniority and experience', () => {
    expect(en.translations.role).toContain('Senior Software QA Engineer');
    expect(tr.translations.role).toContain('Kıdemli');
    expect(en.translations.summary).toMatch(/8\+ years/);
    expect(tr.translations.summary).toMatch(/8\+ yıl/);
  });
});

describe('experience', () => {
  it('lists the same employers in the same order for both languages', () => {
    expect(tr.experience.map((e) => e.id)).toEqual(en.experience.map((e) => e.id));
    expect(en.experience.map((e) => e.id)).toEqual(['monster', 'dogus', 'akbank']);
  });

  it('matches the CV dates', () => {
    const byId = Object.fromEntries(en.experience.map((e) => [e.id, e]));
    expect(byId['monster']?.period).toBe('Sep 2021 – Present');
    expect(byId['dogus']?.period).toBe('May 2021 – Sep 2021');
    expect(byId['akbank']?.period).toBe('Sep 2018 – Apr 2021');
  });

  it('has the same number of bullet points in both languages', () => {
    en.experience.forEach((item, i) => {
      expect(tr.experience[i]?.description.length, item.id).toBe(item.description.length);
    });
  });
});

describe('projects', () => {
  it('has the same projects in both languages', () => {
    expect(tr.projects.map((p) => p.id)).toEqual(en.projects.map((p) => p.id));
  });

  it('has valid, absolute https links', () => {
    for (const project of [...en.projects, ...tr.projects]) {
      expect(project.links.length, project.id).toBeGreaterThan(0);
      for (const link of project.links) {
        expect(link.url, `${project.id} ${link.type}`).toMatch(/^https:\/\//);
        if (link.type === 'github') {
          expect(link.url, project.id).toMatch(/^https:\/\/github\.com\/TuranAymis\//);
        }
      }
    }
  });

  it('links the shipped Vento app to both stores', () => {
    const vento = en.projects.find((p) => p.id === 'vento');
    expect(vento?.links.map((l) => l.type)).toEqual(expect.arrayContaining(['ios', 'android', 'website']));
  });
});

describe('content stays accurate', () => {
  const all = JSON.stringify({ CONTENT, SKILLS });

  it('does not claim BrowserStack experience', () => {
    expect(all).not.toMatch(/browserstack/i);
  });

  it('names Doğuş Technology in full', () => {
    expect(all).not.toMatch(/\bDou\b/);
    expect(en.experience.find((e) => e.id === 'dogus')?.company).toContain('Doğuş Technology');
    expect(tr.experience.find((e) => e.id === 'dogus')?.company).toContain('Doğuş Teknoloji');
  });

  it('does not pin an app version that goes stale', () => {
    expect(JSON.stringify([en.projects, tr.projects])).not.toMatch(/v\d+\.\d+\.\d+/);
  });

  it('lists the live web products with their own domains', () => {
    const site = (id: string) => en.projects.find((p) => p.id === id)?.links[0]?.url;
    expect(site('devtoolbox')).toBe('https://dev-toolbox.site/');
    expect(site('kurala')).toBe('https://kurala.fun/');
    expect(site('todo-quest')).toBe('https://todoquest.fun/');
  });

  it('links only to repositories visitors can open', () => {
    const repos = en.projects.flatMap((p) => p.links).filter((l) => l.type === 'github').map((l) => l.url);
    expect(repos).toEqual([
      'https://github.com/TuranAymis/llm-judge-chatbot-testing',
      'https://github.com/TuranAymis/ai-assisted-playwright-qa-framework',
    ]);
  });
});

describe('skills', () => {
  it('has unique ids and levels between 0 and 100', () => {
    const ids = SKILLS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const skill of SKILLS) {
      expect(skill.level, skill.id).toBeGreaterThanOrEqual(0);
      expect(skill.level, skill.id).toBeLessThanOrEqual(100);
    }
  });

  it('translates only the names that are not a tool or product, and keeps the English ones', () => {
    for (const [id, name] of Object.entries(en.translations.skillNames)) {
      expect(SKILLS.find((s) => s.id === id)?.name, id).toBe(name);
    }
    const testingAreas = SKILLS.filter((s) => s.name.endsWith('Testing')).map((s) => s.id);
    expect(Object.keys(en.translations.skillNames)).toEqual(testingAreas);
  });

  it('includes the skills listed on the CV', () => {
    const names = SKILLS.map((s) => s.name);
    for (const expected of ['Playwright', 'Selenium', 'Appium', 'Pytest', 'Allure Report', 'GitHub Actions', 'TypeScript']) {
      expect(names).toContain(expected);
    }
  });
});

describe('static assets', () => {
  it('ships the resume as a real PDF', () => {
    const file = 'public/resume.pdf';
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file).subarray(0, 4).toString()).toBe('%PDF');
    expect(statSync(file).size).toBeGreaterThan(50_000);
  });

  it('lists every route in the sitemap', () => {
    const sitemap = readFileSync('public/sitemap.xml', 'utf-8');
    for (const path of ['', 'about', 'skills', 'experience', 'projects', 'qa-lab', 'contact']) {
      expect(sitemap).toContain(`<loc>https://turanaymis.com/${path}</loc>`);
    }
  });

  it('does not ship a static canonical that would conflict with per-page SEO tags', () => {
    expect(readFileSync('index.html', 'utf-8')).not.toMatch(/rel="canonical"/);
  });

  it('ships static link-preview tags that Helmet can replace', () => {
    const html = readFileSync('index.html', 'utf-8');
    for (const tag of ['property="og:title"', 'property="og:description"', 'property="og:image"', 'name="twitter:card"']) {
      expect(html).toContain(`<meta data-rh="true" ${tag}`);
    }
    expect(existsSync('public/og-preview.png')).toBe(true);
  });
});

describe('Turkish work history', () => {
  it('changes only the language of the job titles, companies, tags and project details', () => {
    const labels = (content: typeof en) => content.experience.map((job) => ({
      id: job.id,
      values: [job.role, job.company, ...job.techStack, ...(job.projects ?? []).flatMap((project) =>
        [project.testStrategy?.automationFramework ?? '', project.testStrategy?.testScope ?? ''])],
    }));
    const english = labels(en);
    const turkish = labels(tr);
    expect(turkish.map((job) => [job.id, job.values.length])).toEqual(english.map((job) => [job.id, job.values.length]));
    const all = turkish.flatMap((job) => job.values).join('\n');
    expect(all).not.toMatch(/Software QA Engineer|\bvia\b|Mobile Testing|Test Management|Mobile Banking|API Integration|Process Management|Documentation|Functional|\bManual\b|Regression|Backend/);
  });
});
