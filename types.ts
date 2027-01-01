
import type { RuleId } from './lab/catalog';
import type { Decision, LeadDecision, Severity } from './lab/progress';
import type { NotLiveReason, PickRole, QuestionRole } from './lab/release';
import type { CharacterId, SubRoleId } from './lab/roles';
import type { TaskId } from './lab/tasks';
import type { CheckId } from './lab/testRunner';
import type { CommandId, PageId } from './utils/terminalCommands';

/** `{count}` in `other` is replaced with the number. */
export type CountText = Record<'one' | 'other', string>;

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
  testsPassingLabel: string;
  consoleInit: string;
  consoleMocks: string;
  consoleDeps: string;
  passedStamp: string;
  runningSkill: string;
  /** Skill names by skill id. Only names that are not a tool or product; the rest stay as in SKILLS. */
  skillNames: Record<string, string>;
  testFrameworkLabel: string;
  testScopeLabel: string;
  cloningText: string;
  openingText: string;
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
  contactUplinkLog: string;
  contactToastTitle: string;
  contactNamePlaceholder: string;
  contactEmailPlaceholder: string;
  contactMessagePlaceholder: string;
  contactEmailLink: string;
  contactCallLink: string;
  /** The e-mail drafts of the contact and feedback forms. */
  mail: {
    contactSubject: string; // {name} = sender
    feedbackSubjects: Record<'bug' | 'feature' | 'other', string>; // {name} = sender
    name: string;
    reporter: string;
    email: string;
    type: string;
    message: string;
    tooLong: string; // {email} = address to write to
  };
  syncedLabel: string;
  expandingJobLog: string; // {value} = job id
  openingLogText: string;
  introBoot: string;
  introInit: string;
  feedback: {
    title: string;
    reporter: string;
    reporterPlaceholder: string;
    email: string;
    emailPlaceholder: string;
    reportType: string;
    types: Record<'bug' | 'feature' | 'other', string>;
    message: string;
    messagePlaceholder: string;
    transmitting: string;
    submit: string;
    close: string;
    openingMailLog: string;
    mailOpenedLog: string;
    toastTitle: string;
    toastText: string;
  };
  // Sidebar
  navOverview: string;
  navAbout: string;
  navSkills: string;
  navHistory: string;
  navContact: string;
  navProjects: string;
  navQaLab: string;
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
  loadingLink: string;
  loadingModules: string;
  statusOnline: string;
  rarityRare: string;
  rarityLegendary: string;
  rarityUncommon: string;
  qaBadge: string;
  avatarAlt: string;
  profilePhotoAlt: string;
  homeSeoTitle: string;
  homeSeoDesc: string;
  aboutSeoTitle: string;
  aboutSeoDesc: string;
  skillsSeoTitle: string;
  skillsSeoDesc: string;
  experienceSeoTitle: string;
  experienceSeoDesc: string;
  contactSeoTitle: string;
  contactSeoDesc: string;
  errorScreen: {
    heading: string;
    message: string;
    diagnostics: string;
    exception: string;
    stack: string;
    prompt: string;
    reboot: string;
  };
  extDeps: string;
  serverOnline: string;
  // Terminal
  termReady: string;
  termHeader: string;
  termPlaceholder: string;
  // Terminal Help
  termHelpIntro: string;
  commandHelp: Record<CommandId, string>;
  termNavigating: string;
  termOpen: string;
  termMinimize: string;
  termClose: string;
  termPrompt: string;
  termSimulationOff: string;
  termCommands: string;
  termUnknownCommand: string;
  termUnknownBug: string;
  termUnknownPage: string;
  termUsage: string;
  termWords: Record<'inspect' | 'goto', string>;
  termRulesHint: string;
  termReportOpened: string;
  termNotLive: Record<NotLiveReason, string>;
  // Code shown by `inspect`
  inspectHelp: string;
  inspectWrongLine: string;
  inspectFound: string;
  inspectCauses: Record<RuleId, string>;
  // Test Suite (run-tests)
  testChecks: Record<CheckId, string>;
  testsPassed: string;
  testsFailed: string;
  testsOutOfScope: string;
  testRules: Record<RuleId, string>;
  // Sidebar
  languageLabel: string;
  menuOpen: string;
  menuClose: string;
  workspaceTitle: string;
  portfolioProject: string;
  downloadCV: string;
  downloadResume: string;
  reportIssue: string;
  // Command Palette
  openCmdPalette: string;
  cmdPaletteTitle: string;
  cmdPalettePlaceholder: string;
  cmdPaletteHelp: string;
  cmdPalettePages: Record<PageId, string>;
  // Profile Panel
  profileTitle: string;
  profileOpen: string;
  profileClose: string;
  profileNameLabel: string;
  profileGuest: string;
  profilePrivacy: string;
  profileContact: string;
  profileReset: string;
  profileCharacter: string;
  profileSubRole: string;
  profileSubRoleNone: string;
  profileTriedRole: string;
  profileTriedRoleNone: string;
  profileHint: string;
  profileTasks: string;
  profileTasksDone: string; // Follows the counter: "4/7 done"
  profileTaskDone: string;
  profileTaskNotDone: string;
  profileSummary: string;
  profileFindings: string;
  profileDecision: string;
  profileNoDecision: string;
  profileReport: string;
  profileReportReady: string;
  profileReportMissing: string;
  profileReportNeedsTests: string;
  profileReportNeedsDecision: string;
  characters: Record<CharacterId, string>;
  characterHints: Record<CharacterId, string>;
  subRoles: Record<SubRoleId, string>;
  subRoleHints: Record<SubRoleId, string>;
  tasks: Record<TaskId, string>;
  decisions: Record<Decision | LeadDecision, string>;
  // QA Lab
  labSeoTitle: string;
  labSeoDesc: string;
  labCardTitle: string;
  labCardDesc: string;
  labTitle: string;
  labIntro: string;
  labNotice: string;
  labRulesTitle: string;
  labRules: Record<RuleId, string>;
  labStoreTitle: string;
  labProducts: Record<string, string>;
  labInStock: string;
  labSoldOut: string;
  labAdd: string;
  labRemove: string;
  labCartTitle: string;
  labCartEmpty: string;
  labCoupon: string;
  labCouponDisabled: string;
  labCouponValid: string;
  labCouponExpired: string;
  labSubtotal: string;
  labShipping: string;
  labDiscount: string;
  labTotal: string;
  labReportTitle: string;
  labReportHelp: string;
  labReportRule: string;
  labReport: string;
  labReportAdded: string;
  labReportAlready: string;
  labReportNotInCart: string;
  labReportSoldOutInCart: string;
  labHint: string;
  labHints: Record<RuleId, string>;
  labAllFound: string;
  labFindingsTitle: string;
  labFindingsEmpty: string;
  labFindingCart: string;
  labExpected: string;
  labShown: string;
  // Parts of a finding's expected and shown results: "Mouse added, total 300 TL"
  labProductAdded: string;
  labProductRefused: string;
  labCouponAccepted: string;
  labCouponRejected: string;
  labEvidenceTotal: string;
  labTestsTitle: string;
  labTestsHelp: string;
  labTestsRerun: string;

  // QA Lab decision and report
  severities: Record<Severity, string>;
  severityLabel: string;
  severityNone: string;
  decisionQuestions: Record<QuestionRole, string>;
  decisionHelp: string;
  decisionNoFindings: string;
  decisionPicks: Record<PickRole, string>;
  decisionPickNone: string;
  decisionReason: string;
  reasonLimitReached: string;
  liveNewsTitle: string;
  liveNews: string;
  liveNewsQuestion: string;
  leadIntro: string;
  leadFindings: string;
  leadOptions: Record<LeadDecision, string>;
  outcomeTitle: string;
  outcomes: Record<Decision | LeadDecision, string>;
  missedReleased: CountText;
  missedStopped: CountText;
  reportTitle: string;
  reportHelp: string;
  reportShow: string;
  reportHide: string;
  reportName: string;
  reportRole: string;
  reportNoRole: string;
  reportNoFindings: string;
  reportNoTests: string;
  reportNoDecision: string;
  reportReason: string;
  reportNoReason: string;
  reportCopy: string;
  reportCopied: string;
  reportCopyFailed: string;
  reportSend: string;
  reportSendHelp: string;
  reportSendShortened: string;
  reportMailShortened: string;
  reportMailNoReason: string;
  reportProjects: string;
  reportSampleTitle: string;
  reportSampleHelp: string;
  reportSampleName: string;
  reportSampleReason: string;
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
  /** Written by the page on its own, not because the visitor did something. */
  unasked?: boolean;
}


export enum ViewState {
  HOME = 'overview',
  ABOUT = 'about.md',
  SKILLS = 'skills.spec.ts',
  EXPERIENCE = 'history.log',
  PROJECTS = 'projects.json',
  QA_LAB = 'qa_lab.test.ts',
  CONTACT = 'report_bug.form'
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
  type: 'success' | 'info';
}
