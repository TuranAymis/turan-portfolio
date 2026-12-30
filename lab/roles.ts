// Identifiers only: labels live in data/content.ts, and saved progress must not depend on a language.
export const CHARACTER_SUB_ROLES = {
  lead: ['tech_lead', 'team_lead', 'engineering_manager', 'cto'],
  dev: ['frontend', 'backend', 'fullstack'],
  qa: ['manual', 'automation', 'qa_lead'],
  analyst: ['business', 'data', 'system'],
  pm: ['project_manager', 'scrum_master'],
  po: [],
  hr: ['recruiter', 'hr_manager'],
  other: ['student', 'designer', 'devops'],
} as const satisfies Record<string, readonly string[]>;

export type CharacterId = keyof typeof CHARACTER_SUB_ROLES;
export type SubRoleId = (typeof CHARACTER_SUB_ROLES)[CharacterId][number];

export const CHARACTER_IDS = Object.keys(CHARACTER_SUB_ROLES) as CharacterId[];

/** Roles with a seventh task of their own; "other" borrows the task of one of these. */
export const TASK_ROLES = ['qa', 'dev', 'analyst', 'po', 'pm'] as const satisfies readonly CharacterId[];
export type TaskRole = (typeof TASK_ROLES)[number];
