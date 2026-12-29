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
