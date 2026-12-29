import { Skill, ExperienceItem, TranslationDictionary, Quest, Project } from '../types';

export const SKILLS: Skill[] = [
    // Automation
    { id: 'selenium', name: 'Selenium', level: 95, category: 'automation', icon: 'Bot', isMastered: true },
    { id: 'manualtesting', name: 'Manual Testing', level: 95, category: 'testing', icon: 'ClipboardCheck', isMastered: true },
    { id: 'appium', name: 'Appium', level: 90, category: 'automation', icon: 'Smartphone', isMastered: true },
    { id: 'testinium', name: 'Testinium', level: 85, category: 'automation', icon: 'TestTube', isMastered: false },

    // Languages & Frameworks
    { id: 'java', name: 'Java', level: 90, category: 'languages', icon: 'Coffee', isMastered: true },
    { id: 'python', name: 'Python', level: 80, category: 'languages', icon: 'FileCode', isMastered: false },
    { id: 'cucumber', name: 'Cucumber', level: 85, category: 'languages', icon: 'Sprout', isMastered: false },
    { id: 'gauge', name: 'Gauge', level: 85, category: 'languages', icon: 'Gauge', isMastered: false },

    // API
    { id: 'postman', name: 'Postman', level: 95, category: 'api', icon: 'Send', isMastered: true },
    { id: 'soapui', name: 'SOAP UI', level: 80, category: 'api', icon: 'FileJson', isMastered: false },
    { id: 'swagger', name: 'Swagger', level: 85, category: 'api', icon: 'BookOpen', isMastered: false },

    // CI/CD & Management
    { id: 'azure', name: 'Azure', level: 85, category: 'devops', icon: 'Cloud', isMastered: false },
    { id: 'jira', name: 'Jira', level: 80, category: 'tracking', icon: 'Trello', isMastered: true },
    { id: 'tfs', name: 'TFS', level: 85, category: 'tracking', icon: 'GitMerge', isMastered: false },
    { id: 'sql', name: 'SQL', level: 80, category: 'languages', icon: 'Database', isMastered: false },

    // Modern & AI-Assisted Testing
    { id: 'playwright', name: 'Playwright', level: 90, category: 'automation', icon: 'Drama', isMastered: true },
    { id: 'typescript', name: 'TypeScript', level: 75, category: 'languages', icon: 'Braces', isMastered: false },
    { id: 'git', name: 'Git', level: 85, category: 'devops', icon: 'GitBranch', isMastered: false },
    { id: 'apitesting', name: 'API Testing', level: 90, category: 'api', icon: 'Webhook', isMastered: true },
    { id: 'aitesting', name: 'AI/LLM Testing', level: 85, category: 'automation', icon: 'Brain', isMastered: false },
    { id: 'locust', name: 'Locust', level: 80, category: 'automation', icon: 'Gauge', isMastered: false },
    { id: 'lighthouse', name: 'Lighthouse', level: 80, category: 'automation', icon: 'BarChart3', isMastered: false },
    { id: 'windowsserver', name: 'Windows Server', level: 80, category: 'devops', icon: 'Cloud', isMastered: false },
    { id: 'aiassisted', name: 'Cursor / Claude Code / ChatGPT', level: 85, category: 'automation', icon: 'Brain', isMastered: false },
    { id: 'pytest', name: 'Pytest', level: 85, category: 'automation', icon: 'FlaskConical', isMastered: false },
    { id: 'allure', name: 'Allure Report', level: 85, category: 'automation', icon: 'BarChart3', isMastered: false },
    { id: 'testng', name: 'TestNG', level: 80, category: 'automation', icon: 'ListChecks', isMastered: false },
    { id: 'githubactions', name: 'GitHub Actions', level: 80, category: 'devops', icon: 'Workflow', isMastered: false },
];

interface ContentData {
    translations: TranslationDictionary;
    experience: ExperienceItem[];
    projects: Project[];
    quests: Quest[];
    logs: string[];
}

export const CONTENT: Record<string, ContentData> = {
    en: {
        translations: {
            role: '"Senior Software QA Engineer"',
            summary: 'Senior Software QA Engineer with 8+ years of experience across banking, e-commerce, web, mobile and API testing. Built and modernized test automation across Java/Selenium/Gauge and TypeScript/Playwright, including an in-house Playwright framework running behind the corporate VPN. Built a Python + Playwright LLM-as-a-Judge system that evaluates 400+ production chatbot scenarios and reports results with Allure. Set up daily scheduled test runs on an internal Windows Server (results emailed and published on an internal portal), and built hourly availability and performance monitoring for 14 domains (Python, Locust, PageSpeed, Lighthouse). Also built and shipped Vento, a production React Native app, to the App Store and Google Play.',
            runTests: 'Run Test Suite',
            viewSpecs: 'View Specs',
            experience: 'EXPERIENCE',
            frameworks: 'FRAMEWORKS',
            methodology: 'METHODOLOGY',
            expLabel: '8+ Years',
            testingLabel: 'Web & Mobile Testing',
            agileLabel: 'Agile / Scrum',
            aboutMe: 'About Me',
            education: 'Education & Certifications',
            bachelor: "Bachelor's Degree in Electronics Teaching",
            bachelorDesc: 'Kocaeli University — 2016',
            cs50: 'CS50x: Intro to Computer Science',
            cs50Desc: 'Harvard University (edX) — 2025',
            linkedinLearning: 'LinkedIn Learning Courses',
            linkedinLearningDesc: 'Test Management · Test Automation Foundations · BDD · APIs and Web Services — 2025',
            writing: 'Technical Writing',
            writingDesc: '25+ articles on software testing in Turkish and English: test design, bug reports, API testing, SQL for QA, Selenium, Playwright and BDD',
            writingCta: 'Read on Medium',
            skillsTitle: 'Test Specifications (Skills)',
            suiteStability: 'Suite Stability',
            lastRun: 'Last Run: PASS',
            deploymentLog: 'deployment_history.log',
            viewProject: 'View Project Details',
            hideDetails: 'Hide Details',
            keyAccomplishments: 'Key Accomplishments',
            impact: 'Impact:',
            contactReq: 'New Ticket: Contact Request',
            reporter: 'Reporter (Name)',
            email: 'Contact Email',
            message: 'Description (Message)',
            submit: 'Submit Ticket',
            sentSuccess: 'Message sent successfully!',
            navOverview: 'overview',
            navAbout: 'about_me',
            navSkills: 'skills',
            navHistory: 'work_history',
            navContact: 'contact',
            navProjects: 'projects',
            projectsTitle: 'Featured Projects',
            featuredLabel: 'Featured',
            viewCode: 'View Code',
            liveReport: 'Live Report',
            website: 'Website',
            projectsUnit: 'PROJECTS',
            viewProjects: 'View Projects',
            projectsSeoTitle: 'Projects | AI-Assisted QA & Test Automation',
            projectsSeoDesc: "Selected projects by Turan Aymis: an LLM-as-a-Judge AI chatbot test framework, an AI-assisted Playwright QA framework, the Vento mobile app, and the live web products DevToolbox, Kurala and To-Do: Quest.",
            extDeps: 'External Dependencies',
            serverOnline: 'Server: Online',
            termReady: 'Ready',
            termHeader: 'Terminal — Local — zsh',
            termPlaceholder: "Type 'help' for commands...",
            termHelpIntro: 'Available commands:',
            termHelpRunTests: 'Execute automation suite',
            termHelpGoto: 'Navigate (home, about, skills, exp, projects, contact)',
            termHelpWhoami: 'Profile info',
            termHelpClear: 'Clear terminal',
            testLLMJudgeRun: 'Running LLM-as-a-Judge scenario pack: 400+ Q&A pairs...',
            testLLMJudgePass: 'All chatbot responses validated',
            cmdRunTestsDesc: 'Execute suite',
            cmdGotoDesc: 'Navigate',
            cmdWhoamiDesc: 'Profile info',
            cmdHelpDesc: 'List cmds',
            hints: [
                "Try 'goto projects' to see my AI testing work",
                "There's a hidden bug in the UI... can you find it?",
                "Complete quests to earn XP",
                "Press Ctrl+K for the command palette"
            ],
            workspaceTitle: 'QA_WORKSPACE',
            portfolioProject: 'Portfolio_Project',
            downloadCV: 'Download CV',
            downloadResume: 'Download Full Resume',
            reportIssue: 'Report Issue',
            openCmdPalette: 'Open command palette',
            cmdPalettePlaceholder: 'Type a command or search...',
            cmdPaletteHelp: '↑↓ navigate · Enter select · Esc close',
            level: 'Player Level',
            activeQuest: 'Active Quest',
            allComplete: 'All quests complete!',
            coverage: 'Coverage',
            badges: 'Badges',
            sysCmds: 'System Commands',
            hintSys: 'Hint System',
            achUnlocked: 'Unlocked',
            levelUp: 'Level Up',
            questComp: 'Complete',
            clickDismiss: 'Dismiss',
            charSheet: 'CHARACTER_SHEET.md',
            stats: 'Attributes',
            lore: 'Character Lore',
            inventory: 'Inventory',
            equipped: 'Equipped',
            attributes: {
                int: 'Intelligence',
                wis: 'Wisdom',
                cha: 'Charisma',
                dex: 'Dexterity'
            },
            missionStart: 'INITIALIZE SEQUENCE',
            missionBrief: 'MISSION BRIEFING',
            sysStatus: 'SYSTEM STATUS',
            playerReady: 'PLAYER READY',
            currentObj: 'CURRENT OBJECTIVE',
            commsTitle: 'SECURE UPLINK // TRANSMISSION CONSOLE',
            signalStrength: 'SIGNAL STRENGTH',
            encryption: 'ENCRYPTION: AES-256 [ACTIVE]',
            transmitting: 'TRANSMITTING DATA...',
            sourceId: 'SOURCE_ID (NAME)',
            commFreq: 'COMM_FREQUENCY (EMAIL)',
            dataPayload: 'DATA_PAYLOAD (MESSAGE)',
            initiateUpload: 'INITIATE DATA UPLOAD'
        },
        experience: [
            {
                id: 'monster',
                role: 'Senior Software QA Engineer',
                company: 'Monster Notebook',
                period: 'Sep 2021 – Present',
                location: 'Istanbul, Türkiye',
                description: [
                    "QA ownership for an e-commerce platform covering 4 country sites and iOS/Android applications.",
                    "Leading the ongoing modernization of the company's web test automation from Testinium / Java / Selenium / Gauge to a TypeScript + Playwright framework that runs on an in-house server behind the corporate VPN.",
                    "Designed and built a production AI chatbot test automation system from scratch with Python + Playwright: 400+ predefined questions, actual-vs-expected evaluation through an LLM-as-a-Judge layer (OpenAI/Gemini), reasoned pass/fail verdicts, Allure HTML reporting, screenshots and Excel export.",
                    "Run the Playwright suite every day on an internal Windows Server behind the corporate VPN: it tests all company websites and an internal IT service screen, emails the results and publishes the latest status on an internal web portal.",
                    "Built an internal availability monitoring system for 14 domains: hourly checks, email alerts when a domain is down, and a live status dashboard inside the company network.",
                    "Performance testing with Python, Locust, PageSpeed and Lighthouse to evaluate load behaviour and front-end performance.",
                    "Previously established the company's first web test automation — first with TestProject, then with Java, Selenium and Gauge on Testinium infrastructure.",
                    "Own test planning, test case design and end-to-end scenarios from user stories; execute REST API testing with Postman across platform services.",
                    "Manage functional, regression and E2E testing of iOS/Android apps on real devices; track defects and documentation in Azure DevOps within Agile/Scrum delivery cycles.",
                    "Use Claude Code, Cursor and ChatGPT as engineering assistants during framework design, debugging and refactoring while retaining technical review and decision ownership."
                ],
                techStack: ['Playwright', 'TypeScript', 'Python', 'Selenium', 'Appium', 'Java', 'Azure', 'Postman'],
                projects: [
                    {
                        title: "Test Automation Architecture",
                        desc: "Designed and implemented web and mobile test automation systems for various platforms.",
                        impact: "Streamlined collaboration using Azure remote repository.",
                        testStrategy: {
                            automationFramework: 'Selenium & Appium',
                            testScope: 'E2E + Regression'
                        }
                    },
                    {
                        title: "Critical Project Testing",
                        desc: "Performed Regression, Integration, and E2E testing for critical releases.",
                        impact: "Authored detailed documentation for software defects to ensure quality.",
                        testStrategy: {
                            automationFramework: 'Postman (API) / Manual',
                            testScope: 'API Integration'
                        }
                    }
                ]
            },
            {
                id: 'dogus',
                role: 'QA Team Lead',
                company: 'Doğuş Technology (via Quality Museum)',
                period: 'May 2021 – Sep 2021',
                location: 'Istanbul, Türkiye',
                description: [
                    "Led a 4-person QA team for Zubizu, Doğuş Group's iOS/Android loyalty application (fixed-term project).",
                    "Created the project's master test plan and structured the testing processes.",
                    "Built the standard test case template used across the team.",
                    "Set up tracking of test scenarios and tasks in Azure DevOps.",
                    "Managed the handover of regression scenarios to the automation team.",
                    "Ran one-on-ones and workload planning with team members."
                ],
                techStack: ['Mobile Testing', 'Azure', 'Test Management', 'Zubizu'],
                projects: [
                    {
                        title: "Zubizu QA Leadership",
                        desc: "Managed the test team and established comprehensive testing strategies.",
                        impact: "Delivered seamless testing processes and quality deliverables.",
                        testStrategy: {
                            automationFramework: 'Azure DevOps',
                            testScope: 'Process Management'
                        }
                    },
                    {
                        title: "Process Optimization",
                        desc: "Created reusable templates for test cases and reviewed test documentation.",
                        impact: "Supported backlog refinement with actionable test items.",
                        testStrategy: {
                            automationFramework: 'Manual / Azure',
                            testScope: 'Documentation'
                        }
                    }
                ]
            },
            {
                id: 'akbank',
                role: 'Software QA Engineer',
                company: 'Akbank via Netaş',
                period: 'Sep 2018 – Apr 2021',
                location: 'Istanbul, Türkiye',
                description: [
                    "Worked as a QA Engineer on mobile banking projects at Akbank (Akbank Mobile and Axess iOS/Android apps).",
                    "Performed UI and E2E integration testing of the mobile applications.",
                    "Wrote test scenarios based on analysis documents and managed them in TFS.",
                    "Conducted web service testing with SOAP UI.",
                    "Supported regression testing and user acceptance testing (UAT) processes.",
                    "Created and maintained test data sets; managed defect reporting and tracking."
                ],
                techStack: ['Mobile Banking', 'TFS', 'SOAP UI', 'SQL'],
                projects: [
                    {
                        title: "Mobile Banking Validation",
                        desc: "Performed manual and regression testing for mobile applications and maintained datasets.",
                        impact: "Maintained functionality and usability across Akbank mobile apps.",
                        testStrategy: {
                            automationFramework: 'Manual',
                            testScope: 'Functional / UAT'
                        }
                    },
                    {
                        title: "Backend Integration",
                        desc: "Conducted web service testing using SOAP UI for robust backend validation.",
                        impact: "Integrated test scenarios based on analysis documents into TFS.",
                        testStrategy: {
                            automationFramework: 'SOAP UI',
                            testScope: 'Backend API'
                        }
                    }
                ]
            }
        ],
        projects: [
            {
                id: 'llm-judge',
                name: 'LLM-as-a-Judge — AI Chatbot Test Framework',
                description: 'Open-source version of the approach I use to test a production AI chatbot with 400+ scenarios, published with safe mock data and no company code. Reads Q&A pairs from JSON, queries the chatbot through the browser and lets a second LLM judge each answer with a reasoned pass/fail verdict. Provider-agnostic judge layer (OpenAI/Gemini) and Allure reporting.',
                tags: ['Playwright', 'Pytest', 'Python', 'OpenAI', 'Gemini', 'Allure'],
                links: [
                    { type: 'github', url: 'https://github.com/TuranAymis/llm-judge-chatbot-testing' }
                ],
                featured: true
            },
            {
                id: 'playwright-framework',
                name: 'AI-Assisted Playwright QA Framework',
                description: 'E2E test framework built with Playwright + TypeScript: POM architecture, GitHub Actions CI, and a live HTML test report auto-published to GitHub Pages on every push.',
                tags: ['Playwright', 'TypeScript', 'GitHub Actions', 'POM', 'CI/CD'],
                links: [
                    { type: 'github', url: 'https://github.com/TuranAymis/ai-assisted-playwright-qa-framework' },
                    { type: 'live', url: 'https://turanaymis.github.io/ai-assisted-playwright-qa-framework/' }
                ]
            },
            {
                id: 'devtoolbox',
                name: 'DevToolbox — Developer & QA Tools',
                description: "36 free tools for developers and testers, most of them running entirely in the browser: regex and XPath testers, image diff, webhook catcher, mock data, JSON and JWT tools. Built with AI-assisted development; I own the scope, test approach and releases. Unit tests with Vitest, E2E with Playwright and CI on GitHub Actions.",
                tags: ['Next.js', 'TypeScript', 'Vitest', 'Playwright', 'CI/CD'],
                links: [
                    { type: 'website', url: 'https://dev-toolbox.site/' }
                ]
            },
            {
                id: 'vento',
                name: 'Vento: Riding Conditions',
                description: "Production mobile app I built and shipped from idea to App Store and Google Play, live on both stores. React Native, Expo and TypeScript with third-party APIs, RevenueCat, location and notifications. The product evaluates wind, precipitation, temperature, visibility, ice and route conditions to assess riding risk for motorcyclists. Covered product definition, development, QA, release management and store submission.",
                tags: ['React Native', 'Expo', 'TypeScript', 'RevenueCat', 'iOS', 'Android'],
                links: [
                    { type: 'ios', url: 'https://apps.apple.com/us/app/vento-riding-conditions/id6762660260' },
                    { type: 'android', url: 'https://play.google.com/store/apps/details?id=com.galamor.VentoAntigravity' },
                    { type: 'website', url: 'https://ventoride.com/' }
                ],
                featured: true
            },
            {
                id: 'kurala',
                name: 'Kurala — Picker Wheel & Name Draw',
                description: "Free picker wheel and name draw tools in six languages. Lists stay in the visitor's browser and can be imported from CSV or Excel. Built with AI-assisted development and covered by Vitest unit tests, Playwright E2E tests with page objects, and CI on GitHub Actions.",
                tags: ['React', 'TypeScript', 'i18n', 'Vitest', 'Playwright'],
                links: [
                    { type: 'website', url: 'https://kurala.fun/' }
                ]
            },
            {
                id: 'todo-quest',
                name: 'To-Do: Quest — Gamified To-Do App',
                description: "To-do and focus app that turns tasks into quests with XP, gold and character progress. Works offline and syncs between devices. Built with AI-assisted development, with Vitest unit tests, Playwright E2E tests and CI on GitHub Actions.",
                tags: ['React', 'TypeScript', 'Cloudflare Workers', 'PWA', 'Playwright'],
                links: [
                    { type: 'website', url: 'https://todoquest.fun/' }
                ]
            }
        ],
        quests: [
            {
                id: 'q1',
                title: 'Cypress Scout',
                description: 'Explore any 3 pages of the portfolio',
                target: 3,
                current: 0,
                rewardXp: 50,
                isCompleted: false
            },
            {
                id: 'q2',
                title: 'Bug Hunter',
                description: 'Find and report the hidden UI bug.',
                target: 1,
                current: 0,
                rewardXp: 150,
                isCompleted: false
            },
            {
                id: 'q3',
                title: 'Console Cowboy',
                description: 'Execute a valid command in the Terminal.',
                target: 1,
                current: 0,
                rewardXp: 75,
                isCompleted: false
            },
            {
                id: 'q4',
                title: 'Polyglot Tester',
                description: 'Toggle the language selector at least once.',
                target: 1,
                current: 0,
                rewardXp: 50,
                isCompleted: false
            },
            {
                id: 'q5',
                title: 'Recruiter Protocol',
                description: "Click the 'Download CV' button or LinkedIn link.",
                target: 1,
                current: 0,
                rewardXp: 100,
                isCompleted: false
            },
            {
                id: 'q6',
                title: 'Grand Master',
                description: 'Complete all other quests.',
                target: 5,
                current: 0,
                rewardXp: 500,
                isCompleted: false,
                objectives: [
                    "Cypress Scout",
                    "Bug Hunter",
                    "Console Cowboy",
                    "Polyglot Tester",
                    "Recruiter Protocol"
                ]
            },
        ],
        logs: [
            "Initializing TestSuite.ui v3.1.0...",
            "Loading profile data for Turan Aymis...",
            "8+ years QA experience detected.",
            "AI testing modules loaded: LLM-as-a-Judge ready.",
            "System ready. Type 'help' for commands.",
            "Hint: try 'run-tests', 'goto projects' — or press Ctrl+K."
        ]
    },
    tr: {
        translations: {
            role: '"Kıdemli Yazılım KG Mühendisi"',
            summary: "8+ yıllık deneyime sahip Kıdemli Yazılım KG Mühendisiyim; bankacılık, e-ticaret, web, mobil ve API testlerinde çalıştım. Java/Selenium/Gauge ve TypeScript/Playwright ile test otomasyonu kurdum ve modernize ettim; bunların arasında kurumsal VPN arkasında çalışan kurum içi bir Playwright framework'ü de var. Python + Playwright ile 400+ üretim chatbot senaryosunu değerlendiren ve sonuçları Allure ile raporlayan bir LLM-as-a-Judge sistemi geliştirdim. Kurum içi bir Windows Server'da her gün çalışan, sonuçları e-postayla ve kurum içi portalda yayınlayan test otomasyonu kurdum; 14 domain için saatlik erişilebilirlik ve performans izleme sistemi geliştirdim (Python, Locust, PageSpeed, Lighthouse). Ayrıca App Store ve Google Play'de yayında olan React Native uygulaması Vento'yu geliştirip yayına aldım.",
            runTests: 'Testleri Çalıştır',
            viewSpecs: 'Özellikleri Gör',
            experience: 'DENEYİM',
            frameworks: 'ÇATILAR',
            methodology: 'METODOLOJİ',
            expLabel: '8+ Yıl',
            testingLabel: 'Web & Mobil Test',
            agileLabel: 'Agile / Scrum',
            aboutMe: 'Hakkımda',
            education: 'Eğitim & Sertifikalar',
            bachelor: "Elektronik Öğretmenliği Lisans Derecesi",
            bachelorDesc: 'Kocaeli Üniversitesi — 2016',
            cs50: 'CS50x: Bilgisayar Bilimlerine Giriş',
            cs50Desc: 'Harvard Üniversitesi (edX) — 2025',
            linkedinLearning: 'LinkedIn Learning Eğitimleri',
            linkedinLearningDesc: 'Test Yönetimi · Test Otomasyonu Temelleri · BDD · API ve Web Servisleri — 2025',
            writing: 'Teknik Yazılar',
            writingDesc: "Yazılım testi üzerine Türkçe ve İngilizce 25'ten fazla yazı: test tasarımı, hata raporu, API testi, QA için SQL, Selenium, Playwright ve BDD",
            writingCta: "Medium'da oku",
            skillsTitle: 'Test Spesifikasyonları (Yetenekler)',
            suiteStability: 'Paket Kararlılığı',
            lastRun: 'Son Koşu: BAŞARILI',
            deploymentLog: 'dağıtım_geçmişi.log',
            viewProject: 'Proje Detaylarını Gör',
            hideDetails: 'Detayları Gizle',
            keyAccomplishments: 'Önemli Başarılar',
            impact: 'Etki:',
            contactReq: 'Yeni Bilet: İletişim İsteği',
            reporter: 'Bildiren (İsim)',
            email: 'İletişim E-postası',
            message: 'Açıklama (Mesaj)',
            submit: 'Bileti Gönder',
            sentSuccess: 'Mesaj başarıyla gönderildi!',
            navOverview: 'özet',
            navAbout: 'hakkımda',
            navSkills: 'yetenekler',
            navHistory: 'iş_geçmişi',
            navContact: 'iletişim',
            navProjects: 'projeler',
            projectsTitle: 'Öne Çıkan Projeler',
            featuredLabel: 'Öne Çıkan',
            viewCode: 'Kodu Gör',
            liveReport: 'Canlı Rapor',
            website: 'Web Sitesi',
            projectsUnit: 'PROJE',
            viewProjects: 'Projeleri Gör',
            projectsSeoTitle: 'Projeler | AI Destekli QA ve Test Otomasyonu',
            projectsSeoDesc: "Turan Aymis'in seçili projeleri: LLM-as-a-Judge AI chatbot test framework'ü, AI destekli Playwright QA framework'ü, Vento mobil uygulaması ve yayındaki web ürünleri DevToolbox, Kurala ve To-Do: Quest.",
            extDeps: 'Harici Bağımlılıklar',
            serverOnline: 'Sunucu: Çevrimiçi',
            termReady: 'Hazır',
            termHeader: 'Terminal — Yerel — zsh',
            termPlaceholder: "Komutlar için 'help' yazın...",
            termHelpIntro: 'Kullanılabilir komutlar:',
            termHelpRunTests: 'Otomasyon paketini çalıştır',
            termHelpGoto: 'Gezin (home, about, skills, exp, projects, contact)',
            termHelpWhoami: 'Profil bilgisi',
            termHelpClear: 'Terminali temizle',
            testLLMJudgeRun: 'LLM-as-a-Judge senaryo paketi çalıştırılıyor: 400+ soru-cevap...',
            testLLMJudgePass: 'Tüm chatbot yanıtları doğrulandı',
            cmdRunTestsDesc: "Suite'i çalıştır",
            cmdGotoDesc: 'Sayfaya git',
            cmdWhoamiDesc: 'Profil bilgisi',
            cmdHelpDesc: 'Komutları listele',
            hints: [
                "AI test projelerim için 'goto projects' yazın",
                "Arayüzde gizli bir bug var... bulabilir misiniz?",
                "Görevleri tamamlayıp XP kazanın",
                "Komut paleti için Ctrl+K"
            ],
            workspaceTitle: 'QA_CALISMA_ALANI',
            portfolioProject: 'PORTFOLYO_PROJESI',
            downloadCV: 'CV İndir',
            downloadResume: "CV'nin Tamamını İndir",
            reportIssue: 'Sorun Bildir',
            openCmdPalette: 'Komut paletini aç',
            cmdPalettePlaceholder: 'Komut yazın veya arayın...',
            cmdPaletteHelp: '↑↓ gezin · Enter seç · Esc kapat',
            level: 'Oyuncu Seviyesi',
            activeQuest: 'Aktif Görev',
            allComplete: 'Tüm görevler tamamlandı!',
            coverage: 'Kapsam',
            badges: 'Rozetler',
            sysCmds: 'Sistem Komutları',
            hintSys: 'İpucu Sistemi',
            achUnlocked: 'Başarım',
            levelUp: 'Seviye Atlandı',
            questComp: 'Tamamlandı',
            clickDismiss: 'Kapat',
            charSheet: 'KARAKTER_KARTI.md',
            stats: 'Nitelikler',
            lore: 'Karakter Hikayesi',
            inventory: 'Envanter',
            equipped: 'Kuşanıldı',
            attributes: {
                int: 'Zeka',
                wis: 'Bilgelik',
                cha: 'Karizma',
                dex: 'Çeviklik'
            },
            missionStart: 'BAŞLAT',
            missionBrief: 'GÖREV ÖZETİ',
            sysStatus: 'SİSTEM DURUMU',
            playerReady: 'OYUNCU HAZIR',
            currentObj: 'MEVCUT HEDEF',
            commsTitle: 'GÜVENLİ BAĞLANTI // İLETİM KONSOLU',
            signalStrength: 'SİNYAL GÜCÜ',
            encryption: 'ŞİFRELEME: AES-256 [AKTİF]',
            transmitting: 'VERİ İLETİLİYOR...',
            sourceId: 'KAYNAK_KİMLİĞİ (İSİM)',
            commFreq: 'İLETİŞİM_FREKANSI (E-POSTA)',
            dataPayload: 'VERİ_YÜKÜ (MESAJ)',
            initiateUpload: 'VERİ YÜKLEMESİNİ BAŞLAT'
        },
        experience: [
            {
                id: 'monster',
                role: 'Kıdemli Yazılım KG Mühendisi',
                company: 'Monster Notebook',
                period: 'Eyl 2021 – Günümüz',
                location: 'İstanbul, Türkiye',
                description: [
                    "4 ülke sitesi ve iOS/Android uygulamalarından oluşan e-ticaret platformunun kalite sorumluluğunu üstleniyorum.",
                    "Şirketin web test otomasyonunun Testinium / Java / Selenium / Gauge yapısından TypeScript + Playwright framework'üne geçişine liderlik ediyorum; geçiş sürüyor ve yeni sistem kurumsal VPN arkasındaki kurum içi bir sunucuda çalışıyor.",
                    "Python + Playwright ile üretimdeki AI chatbot için test otomasyon sistemini sıfırdan tasarlayıp geliştirdim: 400+ önceden tanımlı soru, LLM-as-a-Judge katmanı (OpenAI/Gemini) ile gerçekleşen-beklenen karşılaştırması, gerekçeli pass/fail kararları, Allure HTML raporlama, ekran görüntüleri ve Excel çıktısı.",
                    "Test paketini her gün kurum içi bir Windows Server'da, kurumsal VPN arkasında çalıştırıyorum: tüm şirket sitelerini ve kurum içi bir IT servis ekranını test ediyor, sonuçları e-postayla gönderiyor ve güncel durumu kurum içi bir web portalında yayınlıyor.",
                    "14 domain için kurum içi erişilebilirlik izleme sistemi kurdum: saatlik kontroller, bir domain kapandığında e-posta uyarısı ve kurum ağında canlı durum paneli.",
                    "Python, Locust, PageSpeed ve Lighthouse ile yük davranışını ve front-end performansını ölçen performans testleri yaptım.",
                    "Daha önce şirketin ilk web test otomasyonunu kurdum: önce TestProject ile, ardından Testinium altyapısında Java, Selenium ve Gauge ile.",
                    "Kullanıcı hikayelerinden test planlama, test case tasarımı ve uçtan uca senaryoları yönetiyorum; platform servislerinde Postman ile REST API testleri yürütüyorum.",
                    "iOS/Android uygulamalarının fonksiyonel, regresyon ve E2E testlerini gerçek cihazlarda yönetiyorum; hata ve dokümantasyon takibini Agile/Scrum döngülerinde Azure DevOps ile yapıyorum.",
                    "Framework tasarımı, hata ayıklama ve refactoring süreçlerinde Claude Code, Cursor ve ChatGPT'yi mühendislik asistanı olarak kullanıyorum; teknik inceleme ve karar sorumluluğu bende kalıyor."
                ],
                techStack: ['Playwright', 'TypeScript', 'Python', 'Selenium', 'Appium', 'Java', 'Azure', 'Postman'],
                projects: [
                    {
                        title: "Test Otomasyon Mimarisi",
                        desc: "Çeşitli platformlar için web ve mobil test otomasyon sistemleri tasarladı ve uyguladı.",
                        impact: "Azure uzak deposu kullanılarak işbirliği kolaylaştırıldı.",
                        testStrategy: {
                            automationFramework: 'Selenium & Appium',
                            testScope: 'E2E + Regression'
                        }
                    },
                    {
                        title: "Kritik Proje Testleri",
                        desc: "Kritik sürümler için Regresyon, Entegrasyon ve E2E testleri gerçekleştirdi.",
                        impact: "Kaliteyi sağlamak için yazılım hatalarına dair detaylı dokümantasyon hazırladı.",
                        testStrategy: {
                            automationFramework: 'Postman (API) / Manual',
                            testScope: 'API Integration'
                        }
                    }
                ]
            },
            {
                id: 'dogus',
                role: 'QA Takım Lideri',
                company: 'Doğuş Teknoloji (via Quality Museum)',
                period: 'May 2021 – Eyl 2021',
                location: 'İstanbul, Türkiye',
                description: [
                    "Doğuş Grubu'nun Zubizu sadakat uygulamasında (iOS/Android) 4 kişilik QA ekibine QA Team Lead olarak liderlik ettim (süreli proje).",
                    "Projenin master test planını oluşturdum ve test süreçlerini yapılandırdım.",
                    "Ekipçe kullanılan standart test case şablonunu hazırladım.",
                    "Azure DevOps üzerinde test senaryolarının ve görevlerin takibini kurdum.",
                    "Regresyon senaryolarının otomasyon ekibine devrini yönettim.",
                    "Ekip üyeleriyle birebir görüşmeler ve iş yükü planlaması yürüttüm."
                ],
                techStack: ['Mobile Testing', 'Azure', 'Test Management', 'Zubizu'],
                projects: [
                    {
                        title: "Zubizu KG Liderliği",
                        desc: "Test ekibini yönetti ve kapsamlı test stratejileri belirledi.",
                        impact: "Sorunsuz test süreçleri ve kaliteli teslimatlar sağladı.",
                        testStrategy: {
                            automationFramework: 'Azure DevOps',
                            testScope: 'Process Management'
                        }
                    },
                    {
                        title: "Süreç Optimizasyonu",
                        desc: "Test senaryoları için yeniden kullanılabilir şablonlar oluşturdu ve test dokümantasyonunu inceledi.",
                        impact: "İşleme alınabilir test öğeleri ile backlog iyileştirmesini destekledi.",
                        testStrategy: {
                            automationFramework: 'Manual / Azure',
                            testScope: 'Documentation'
                        }
                    }
                ]
            },
            {
                id: 'akbank',
                role: 'Software QA Engineer',
                company: 'Akbank via Netaş',
                period: 'Eyl 2018 – Nis 2021',
                location: 'İstanbul, Türkiye',
                description: [
                    "Akbank'ın mobil bankacılık projelerinde (Akbank Mobil ve Axess iOS/Android uygulamaları) QA Engineer olarak çalıştım.",
                    "Mobil uygulamaların UI ve E2E entegrasyon testlerini yürüttüm.",
                    "Analiz dokümanlarına dayalı test senaryoları yazdım ve TFS üzerinde yönettim.",
                    "SOAP UI ile web servis testleri gerçekleştirdim.",
                    "Regresyon testleri ve kullanıcı kabul testi (UAT) süreçlerine destek verdim.",
                    "Test verisi setlerini oluşturup yönettim; hata raporlama ve takip süreçlerini yürüttüm."
                ],
                techStack: ['Mobile Banking', 'TFS', 'SOAP UI', 'SQL'],
                projects: [
                    {
                        title: "Mobil Bankacılık Doğrulama",
                        desc: "Mobil uygulamalar için manuel ve regresyon testleri gerçekleştirdi ve veri setlerini korudu.",
                        impact: "Akbank mobil uygulamalarında işlevsellik ve kullanılabilirliği sürdürdü.",
                        testStrategy: {
                            automationFramework: 'Manual',
                            testScope: 'Functional / UAT'
                        }
                    },
                    {
                        title: "Arka Uç Entegrasyonu",
                        desc: "Güçlü arka uç doğrulaması için SOAP UI kullanarak web servis testleri gerçekleştirdi.",
                        impact: "Analiz belgelerine dayalı test senaryolarını TFS'e entegre etti.",
                        testStrategy: {
                            automationFramework: 'SOAP UI',
                            testScope: 'Backend API'
                        }
                    }
                ]
            }
        ],
        projects: [
            {
                id: 'llm-judge',
                name: 'LLM-as-a-Judge — AI Chatbot Test Framework',
                description: "Üretimdeki bir AI chatbot'u 400+ senaryoyla test ederken kullandığım yaklaşımın açık kaynak sürümü; şirket kodu içermez, güvenli örnek verilerle yayınlanır. Soru-cevap çiftlerini JSON'dan okur, chatbot'a tarayıcı üzerinden sorar ve her yanıtı ikinci bir LLM'e gerekçeli pass/fail kararıyla değerlendirtir. Sağlayıcı-bağımsız yargıç katmanı (OpenAI/Gemini) ve Allure raporlama.",
                tags: ['Playwright', 'Pytest', 'Python', 'OpenAI', 'Gemini', 'Allure'],
                links: [
                    { type: 'github', url: 'https://github.com/TuranAymis/llm-judge-chatbot-testing' }
                ],
                featured: true
            },
            {
                id: 'playwright-framework',
                name: 'AI-Assisted Playwright QA Framework',
                description: "Playwright + TypeScript ile geliştirdiğim E2E test framework'ü: POM mimarisi, GitHub Actions CI ve her push'ta GitHub Pages'e otomatik yayımlanan canlı HTML test raporu.",
                tags: ['Playwright', 'TypeScript', 'GitHub Actions', 'POM', 'CI/CD'],
                links: [
                    { type: 'github', url: 'https://github.com/TuranAymis/ai-assisted-playwright-qa-framework' },
                    { type: 'live', url: 'https://turanaymis.github.io/ai-assisted-playwright-qa-framework/' }
                ]
            },
            {
                id: 'devtoolbox',
                name: 'DevToolbox — Geliştirici ve QA Araçları',
                description: "Yazılımcılar ve testçiler için 36 ücretsiz araç; çoğu tamamen tarayıcıda çalışıyor: regex ve XPath denemesi, görsel karşılaştırma, webhook yakalayıcı, örnek veri, JSON ve JWT araçları. Yapay zekâ destekli geliştirdim; kapsam, test yaklaşımı ve yayın bende. Vitest birim testleri, Playwright E2E testleri ve GitHub Actions CI var.",
                tags: ['Next.js', 'TypeScript', 'Vitest', 'Playwright', 'CI/CD'],
                links: [
                    { type: 'website', url: 'https://dev-toolbox.site/' }
                ]
            },
            {
                id: 'vento',
                name: 'Vento: Riding Conditions',
                description: "Fikirden App Store ve Google Play yayınına kadar geliştirdiğim mobil uygulama; iki mağazada da yayında. React Native, Expo ve TypeScript ile; üçüncü parti API'ler, RevenueCat, konum ve bildirimler. Rüzgar, yağış, sıcaklık, görüş mesafesi, buzlanma ve rota koşullarını değerlendirerek motosikletçiler için sürüş riskini hesaplıyor. Ürün tanımı, geliştirme, QA, sürüm yönetimi ve mağaza yayını süreçlerini kapsıyor.",
                tags: ['React Native', 'Expo', 'TypeScript', 'RevenueCat', 'iOS', 'Android'],
                links: [
                    { type: 'ios', url: 'https://apps.apple.com/us/app/vento-riding-conditions/id6762660260' },
                    { type: 'android', url: 'https://play.google.com/store/apps/details?id=com.galamor.VentoAntigravity' },
                    { type: 'website', url: 'https://ventoride.com/' }
                ],
                featured: true
            },
            {
                id: 'kurala',
                name: 'Kurala — Karar Çarkı ve Kura Çekme',
                description: "Altı dilde, ücretsiz karar çarkı ve kura çekme araçları. Listeler ziyaretçinin tarayıcısında kalıyor, CSV ya da Excel'den aktarılabiliyor. Yapay zekâ destekli geliştirdim; Vitest birim testleri, page object yapısında Playwright E2E testleri ve GitHub Actions CI ile korunuyor.",
                tags: ['React', 'TypeScript', 'i18n', 'Vitest', 'Playwright'],
                links: [
                    { type: 'website', url: 'https://kurala.fun/' }
                ]
            },
            {
                id: 'todo-quest',
                name: 'To-Do: Quest — Oyunlaştırılmış Yapılacaklar',
                description: "Görevleri XP, altın ve karakter gelişimiyle oyuna çeviren yapılacaklar ve odak uygulaması. Çevrimdışı çalışıyor, cihazlar arasında eşitleniyor. Yapay zekâ destekli geliştirdim; Vitest birim testleri, Playwright E2E testleri ve GitHub Actions CI var.",
                tags: ['React', 'TypeScript', 'Cloudflare Workers', 'PWA', 'Playwright'],
                links: [
                    { type: 'website', url: 'https://todoquest.fun/' }
                ]
            }
        ],
        quests: [
            {
                id: 'q1',
                title: 'Cypress İzci',
                description: 'Portfolyoda 3 farklı sayfayı keşfet',
                target: 3,
                current: 0,
                rewardXp: 50,
                isCompleted: false
            },
            {
                id: 'q2',
                title: 'Böcek Avcısı',
                description: 'Gizli UI hatasını bul ve raporla.',
                target: 1,
                current: 0,
                rewardXp: 150,
                isCompleted: false
            },
            {
                id: 'q3',
                title: 'Konsol Kovboyu',
                description: 'Terminalde geçerli bir komut çalıştır.',
                target: 1,
                current: 0,
                rewardXp: 75,
                isCompleted: false
            },
            {
                id: 'q4',
                title: 'Çok Dilli Test Uzmanı',
                description: 'Dil seçiciyi en az bir kez değiştir.',
                target: 1,
                current: 0,
                rewardXp: 50,
                isCompleted: false
            },
            {
                id: 'q5',
                title: 'İşe Alım Protokolü',
                description: "'CV İndir' butonuna veya LinkedIn bağlantısına tıkla.",
                target: 1,
                current: 0,
                rewardXp: 100,
                isCompleted: false
            },
            {
                id: 'q6',
                title: 'Büyük Usta',
                description: 'Diğer tüm görevleri tamamla.',
                target: 5,
                current: 0,
                rewardXp: 500,
                isCompleted: false,
                objectives: [
                    "Cypress İzci",
                    "Böcek Avcısı",
                    "Konsol Kovboyu",
                    "Çok Dilli Test Uzmanı",
                    "İşe Alım Protokolü"
                ]
            },
        ],
        logs: [
            "TestSuite.ui v3.1.0 başlatılıyor...",
            "Turan Aymis profil verisi yükleniyor...",
            "8+ yıl QA deneyimi algılandı.",
            "AI test modülleri yüklendi: LLM-as-a-Judge hazır.",
            "Sistem hazır. Komutlar için 'help' yazın.",
            "İpucu: 'run-tests', 'goto projects' deneyin — veya Ctrl+K'ya basın."
        ]
    }
    // Spanish, Chinese, Hindi, Arabic use English fallback via constants.tsx
};
