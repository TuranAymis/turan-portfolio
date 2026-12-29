
import React from 'react';

export type SkillCategory = 'automation' | 'languages' | 'api' | 'devops' | 'tracking' | 'testing';

// New Language Type
export type Language = 'en' | 'tr';

export interface TranslationDictionary {
  role: string;
  summary: string;
  runTests: string;
  viewSpecs: string;
  experience: string;
  frameworks: string;
  methodology: string;
  expLabel: string;
  testingLabel: string;
  agileLabel: string;
  aboutMe: string;
  education: string;
  bachelor: string;
  bachelorDesc: string;
  cs50: string;
  cs50Desc: string;
  linkedinLearning: string;
  linkedinLearningDesc: string;
  writing: string;
  writingDesc: string;
  writingCta: string;
  skillsTitle: string;
  suiteStability: string; // Replaced confidence
  lastRun: string; // New
  deploymentLog: string;
  viewProject: string;
  hideDetails: string;
  keyAccomplishments: string;
  impact: string;
  contactReq: string;
  reporter: string;
  email: string;
  message: string;
  submit: string;
  sentSuccess: string;
  // Sidebar
  navOverview: string;
  navAbout: string;
  navSkills: string;
  navHistory: string;
  navContact: string;
  navProjects: string;
  // Projects
  projectsTitle: string;
  featuredLabel: string;
  viewCode: string;
  liveReport: string;
  website: string;
  projectsUnit: string;
  viewProjects: string;
  projectsSeoTitle: string;
  projectsSeoDesc: string;
  extDeps: string;
  serverOnline: string;
  // Terminal
  termReady: string;
  termHeader: string;
  termPlaceholder: string;
  // Terminal Help
  termHelpIntro: string;
  termHelpRunTests: string;
  termHelpGoto: string;
  termHelpWhoami: string;
  termHelpClear: string;
  // Test Suite (run-tests)
  testLLMJudgeRun: string;
  testLLMJudgePass: string;
  // System Commands Panel
  cmdRunTestsDesc: string;
  cmdGotoDesc: string;
  cmdWhoamiDesc: string;
  cmdHelpDesc: string;
  // Hints
  hints: string[];
  // Sidebar
  workspaceTitle: string;
  portfolioProject: string;
  downloadCV: string;
  downloadResume: string;
  reportIssue: string;
  // Command Palette
  openCmdPalette: string;
  cmdPalettePlaceholder: string;
  cmdPaletteHelp: string;
  // Gamification
  level: string;
  activeQuest: string;
  allComplete: string;
  coverage: string;
  badges: string;
  sysCmds: string;
  hintSys: string;
  // Game Overlay
  achUnlocked: string;
  levelUp: string;
  questComp: string;
  clickDismiss: string;
  // RPG Stats
  charSheet: string;
  stats: string;
  lore: string;
  inventory: string;
  equipped: string;
  attributes: {
    int: string;
    wis: string;
    cha: string;
    dex: string;
  };
  // Game Dashboard
  missionStart: string;
  missionBrief: string;
  sysStatus: string;
  playerReady: string;
  currentObj: string;
  // Contact Game (Transmission)
  commsTitle: string;
  signalStrength: string;
  encryption: string;
  transmitting: string;
  sourceId: string;
  commFreq: string;
  dataPayload: string;
  initiateUpload: string;
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 1-100
  category: SkillCategory;
  icon: string;
  isMastered: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
  xpValue: number;
}

export interface ProjectDetail {
  title: string;
  desc: string;
  impact: string;
  // Test Strategy
  testStrategy?: {
    automationFramework: string;
    testScope: string;
  };
}

export type ProjectLinkType = 'github' | 'live' | 'ios' | 'android' | 'website';

export interface ProjectLink {
  type: ProjectLinkType;
  url: string;
  /** Optional button label; overrides the default for the link type. */
  label?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  tags: string[];
  links: ProjectLink[];
  featured?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  description: string[];
  techStack: string[];
  projects?: ProjectDetail[];
}

export interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS' | 'COMMAND';
  message: string;
}


export enum ViewState {
  HOME = 'overview',
  ABOUT = 'about.md',
  SKILLS = 'skills.spec.ts',
  EXPERIENCE = 'history.log',
  PROJECTS = 'projects.json',
  CONTACT = 'report_bug.form'
}

// --- BUG HUNT TYPES ---
export type BugType = 'visual' | 'functional' | 'console' | 'security';
export type BugDifficulty = 'easy' | 'medium' | 'hard';

export interface Bug {
  id: string;
  type: BugType;
  difficulty: BugDifficulty;
  title: string;
  description: string;
  location: ViewState | 'global'; // Where it appears
  isCaught: boolean;
  xpReward: number;

  // Positioning for Visual Bugs
  top?: string;
  left?: string;
  style?: React.CSSProperties;

  // Interaction
  glitchEffect?: string; // CSS class for animation
}

// --- GAME TYPES ---

export interface Quest {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  rewardXp: number;
  isCompleted: boolean;
  objectives?: string[]; // Optional sub-objectives
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string; // tailwind class ref
}

export interface ToastNotification {
  id: number;
  title: string;
  subtitle: string;
  type: 'achievement' | 'level-up' | 'quest';
}
