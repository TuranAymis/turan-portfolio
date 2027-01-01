import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Terminal from './Terminal';
import ProfilePanel from './ProfilePanel';
import GameOverlay from './GameOverlay';
import CommandPalette from './CommandPalette';
import MatrixIntro from './MatrixIntro';
import { useGame } from '../context/GameContext';
import { useTerminalContext } from '../context/TerminalContext';
import PerformanceMonitor from './PerformanceMonitor';
import FeedbackModal from './FeedbackModal';
import { TRANSLATIONS } from '../constants';
import { useAppContext } from '../context/AppContext';
import { useLocaleContext } from '../context/LocaleContext';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { ViewState, type Language } from '../types';
import { store } from '../lab/store';
import { runStoreTests } from '../lab/testRunner';
import type { CommandId } from '../utils/terminalCommands';
import { formatTestRun } from '../utils/testRunReport';
import {
    Globe,
    Terminal as TermIcon,
    Code,
    AlertCircle,
    FlaskConical,
    Menu,
    User,
    FolderGit2,
    Command
} from 'lucide-react';

// --- ICONS ---
const FileTextIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
    </svg>
);

const XCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="15" y1="9" x2="9" y2="15" />
        <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
);

const VIEW_PATH_MAP: Record<string, ViewState> = {
    '/': ViewState.HOME,
    '/overview': ViewState.HOME,
    '/about': ViewState.ABOUT,
    '/skills': ViewState.SKILLS,
    '/experience': ViewState.EXPERIENCE,
    '/projects': ViewState.PROJECTS,
    '/qa-lab': ViewState.QA_LAB,
    '/contact': ViewState.CONTACT
};

const INTRO_SEEN_KEY = 'matrix-intro-seen';

function hasSeenIntro(): boolean {
    try {
        return window.localStorage.getItem(INTRO_SEEN_KEY) === '1';
    } catch {
        return false;
    }
}

function markIntroSeen(): void {
    try {
        window.localStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
        // Storage can be unavailable (private mode); the intro then simply plays again next time.
    }
}

const MainLayout: React.FC = () => {
    const { registerNavigate, registerRunTests, isFeedbackOpen } = useAppContext();
    const { language, setLanguage, t } = useLocaleContext();
    const location = useLocation();
    const navigate = useNavigate();

    // Determine current view from path
    const currentPath = location.pathname;
    const currentView = VIEW_PATH_MAP[currentPath] || ViewState.HOME;

    // --- STATE ---
    // The boot animation plays on the first visit only; afterwards visitors go straight to the content.
    const [showIntro, setShowIntro] = useState(() => !hasSeenIntro());
    const [showCmdPalette, setShowCmdPalette] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isTerminalOpen, setIsTerminalOpen] = useState(true);

    const closeMenu = () => setIsMobileMenuOpen(false);
    const closeProfile = () => setIsProfileOpen(false);
    const menuRef = useDialogFocus<HTMLDivElement>(isMobileMenuOpen, closeMenu);
    const profileRef = useDialogFocus<HTMLDivElement>(isProfileOpen, closeProfile);

    // Logic from Contexts
    const { addLog, handleCommand } = useTerminalContext();
    const { updateProgress } = useGame();

    useEffect(() => {
        addLog((lang) => TRANSLATIONS[lang].termNavigating.replace('{value}', currentView), 'INFO');
    }, [currentView]);

    // Handle Programmatic Navigation (from Terminal)
    const handleProgrammaticNavigate = (view: ViewState) => {
        // Map view to path
        let path = '/';
        switch (view) {
            case ViewState.HOME: path = '/'; break;
            case ViewState.ABOUT: path = '/about'; break;
            case ViewState.SKILLS: path = '/skills'; break;
            case ViewState.EXPERIENCE: path = '/experience'; break;
            case ViewState.PROJECTS: path = '/projects'; break;
            case ViewState.QA_LAB: path = '/qa-lab'; break;
            case ViewState.CONTACT: path = '/contact'; break;
        }
// Asking for the open page again must not leave the back button a step that changes nothing.
        // The address bar, not `location`: a page that is still loading has already changed it.
        // A trailing slash names the same page.
        const openPath = window.location.pathname.replace(/(?!^)\/+$/, '');
        navigate(path, { replace: openPath === path });
    };

    // Runs the demo store's real checks and shows the result in the terminal.
    const handleRunTests = () => {
        const run = runStoreTests(store);
        setIsTerminalOpen(true);
        formatTestRun(run, t).forEach(({ message, level }) => addLog(message, level));
        updateProgress({ testResults: run.results });
    };

    const handlePaletteCommand = (command: CommandId) => {
        setShowCmdPalette(false);
        // The report opens on the page; everything else is answered in the terminal.
        if (command !== 'report') setIsTerminalOpen(true);
        handleCommand(command);
    };

    // No dependency list: the handlers must always see the current language.
    useEffect(() => {
        registerNavigate(handleProgrammaticNavigate);
        registerRunTests(handleRunTests);
    });

    // Intro Timer
    useEffect(() => {
        if (!showIntro) return;
        const timer = setTimeout(() => {
            markIntroSeen();
            setShowIntro(false);
        }, 2000);
        return () => clearTimeout(timer);
    }, [showIntro]);

    // Command Palette Keyboard Shortcut
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                // The palette would open under the feedback form and take the keyboard; closing the form is the visitor's choice.
                if (isFeedbackOpen) return;
                // The palette replaces the phone panel and the phone menu.
                setIsProfileOpen(false);
                setIsMobileMenuOpen(false);
                setShowCmdPalette(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isFeedbackOpen]);

    if (showIntro) {
        return <MatrixIntro />;
    }

    return (
        <div className="flex h-screen w-full bg-[#0f172a] text-slate-200 font-sans overflow-hidden selection:bg-blue-500/30 cursor-default">

            {/* Intro Animation */}
            {showIntro && <MatrixIntro />}

            {/* Toasts and floating texts */}
            <GameOverlay />
            <FeedbackModal />

            {/* PERFORMANCE MONITORING (Headless) */}
            <PerformanceMonitor />

            {/* Mobile Header Bar */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-[#0f172a] border-b border-ide-border z-30 flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        title={t.menuOpen}
                        aria-label={t.menuOpen}
                        className="text-slate-400 hover:text-white"
                    >
                        <Menu size={24} />
                    </button>
                    <span className="font-bold text-sm tracking-tight text-white">{t.workspaceTitle}</span>
                </div>

                <div className="flex items-center gap-3">
                    {/* Language switcher (the desktop one lives in the desktop-only top bar) */}
                    <div className="flex items-center gap-1">
                        <Globe size={14} className="text-slate-500" />
                        <select
                            aria-label={t.languageLabel}
                            value={language}
                            onChange={(e) => setLanguage(e.target.value as Language)}
                            className="bg-slate-800 text-slate-300 text-xs border border-slate-700 rounded px-1.5 py-0.5 outline-none focus:border-blue-500"
                        >
                            <option value="en">EN</option>
                            <option value="tr">TR</option>
                        </select>
                    </div>
                    <button
                        onClick={() => setShowCmdPalette(true)}
                        title={t.openCmdPalette}
                        aria-label={t.openCmdPalette}
                        className="text-slate-400 hover:text-white"
                    >
                        <Command size={20} />
                    </button>
                    <button
                        onClick={() => setIsProfileOpen(true)}
                        title={t.profileOpen}
                        aria-label={t.profileOpen}
                        className="text-slate-400 hover:text-white"
                    >
                        <User size={20} />
                    </button>
                </div>
            </div>

            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
                <div
                    ref={menuRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label={t.workspaceTitle}
                    className="fixed inset-0 z-50 md:hidden flex"
                >
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeMenu}></div>
                    <Sidebar
                        className="w-[80%] max-w-[300px] h-full relative z-10 shadow-2xl animate-in slide-in-from-left duration-200"
                        onClose={closeMenu}
                    />
                </div>
            )}

            {/* Profile Overlay (phone and tablet; from lg on the panel is a column) */}
            {isProfileOpen && (
                <div
                    ref={profileRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label={t.profileTitle}
                    className="fixed inset-0 z-50 lg:hidden flex justify-end"
                >
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeProfile}></div>
                    <ProfilePanel
                        className="w-[85%] max-w-[320px] h-full relative z-10 animate-in slide-in-from-right duration-200 bg-slate-900 border-l border-ide-border"
                        onClose={closeProfile}
                    />
                </div>
            )}

            {/* Desktop Sidebar */}
            <div className="hidden md:block">
                <Sidebar />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 min-w-0 flex flex-col h-full relative pt-14 md:pt-0">

                {/* Desktop Top Bar (Hidden on Mobile) */}
                <div className="hidden md:flex h-9 bg-[#0f172a] border-b border-ide-border items-end justify-between px-2 gap-1 shrink-0 select-none">
                    <div className="flex items-end gap-1 overflow-x-auto">
                        <div className="px-4 py-1.5 bg-[#1e293b] text-blue-400 text-xs font-mono border-t-2 border-blue-500 rounded-t flex items-center gap-2 pr-8 relative">
                            <div className="flex items-center gap-2">
                                {currentView === ViewState.HOME && <TermIcon size={12} />}
                                {currentView === ViewState.ABOUT && <FileTextIcon />}
                                {currentView === ViewState.SKILLS && <Code size={12} />}
                                {currentView === ViewState.EXPERIENCE && <TermIcon size={12} />}
                                {currentView === ViewState.PROJECTS && <FolderGit2 size={12} />}
                                {currentView === ViewState.QA_LAB && <FlaskConical size={12} />}
                                {currentView === ViewState.CONTACT && <AlertCircle size={12} />}
                                {t[`nav${currentView === 'overview' ? 'Overview' : currentView === 'about.md' ? 'About' : currentView === 'skills.spec.ts' ? 'Skills' : currentView === 'history.log' ? 'History' : currentView === 'projects.json' ? 'Projects' : currentView === ViewState.QA_LAB ? 'QaLab' : 'Contact'}`]}
                            </div>
                            <span className="absolute right-2 top-2 hover:bg-slate-700 rounded p-0.5 cursor-pointer text-slate-500">
                                <XCircleIcon />
                            </span>
                        </div>
                    </div>

                    {/* Right Controls */}
                    <div className="flex items-center gap-2 mb-1 mr-2">
                        {/* Command Palette Trigger */}
                        <button
                            onClick={() => setShowCmdPalette(true)}
                            title={t.openCmdPalette}
                            aria-label={t.openCmdPalette}
                            className="flex items-center gap-1.5 text-slate-400 hover:text-white hover:bg-[#1e293b] rounded px-2 py-1 transition-colors"
                        >
                            <Command size={14} />
                            <span className="hidden lg:flex items-center gap-1">
                                <kbd className="text-[10px] font-mono border border-ide-border rounded px-1 py-0.5 bg-slate-800 text-slate-400">Ctrl</kbd>
                                <kbd className="text-[10px] font-mono border border-ide-border rounded px-1 py-0.5 bg-slate-800 text-slate-400">K</kbd>
                            </span>
                        </button>

                        {/* Language Switcher */}
                        <div className="flex items-center gap-1">
                            <Globe size={14} className="text-slate-500 mr-1" />
                        <select
                            aria-label={t.languageLabel}
                            value={language}
                            onChange={(e) => setLanguage(e.target.value as any)}
                            className="bg-slate-800 text-slate-300 text-xs border border-slate-700 rounded px-2 py-0.5 outline-none focus:border-blue-500"
                        >
                            <option value="en">English</option>
                            <option value="tr">Türkçe</option>
                        </select>
                        </div>

                        {/* Tablet widths have neither the phone header nor the panel column */}
                        <button
                            onClick={() => setIsProfileOpen(true)}
                            title={t.profileOpen}
                            aria-label={t.profileOpen}
                            className="lg:hidden text-slate-400 hover:text-white hover:bg-[#1e293b] rounded px-2 py-1 transition-colors"
                        >
                            <User size={14} />
                        </button>
                    </div>
                </div>

                {/* Breadcrumbs */}
                <div className="h-8 bg-[#1e293b] border-b border-ide-border flex items-center px-4 text-xs text-slate-500 font-mono shrink-0 select-none hidden md:flex" dir="ltr">
                    portfolio &gt; src &gt; pages &gt; <span className="text-slate-300 ml-1">{currentView}</span>
                </div>

                {/* Viewport */}
                <div className={`flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 scroll-smooth relative transition-all duration-300 ${isTerminalOpen ? 'pb-[var(--terminal-height)] md:pb-[calc(var(--terminal-height)+2rem)] scroll-pb-[calc(var(--terminal-height)+1rem)] md:scroll-pb-[calc(var(--terminal-height)+2rem)]' : 'pb-20 md:pb-24 scroll-pb-10'}`} id="main-scroll">
                    <div className="animate-in fade-in duration-500 slide-in-from-bottom-2">
                        <Outlet />
                    </div>
                </div>

                {/* Interactive Terminal */}
                <Terminal
                    isOpen={isTerminalOpen}
                    toggleOpen={() => setIsTerminalOpen(!isTerminalOpen)}
                />
            </div>

            {/* Desktop Profile Panel */}
            <div className="hidden lg:block w-72 shrink-0">
                <ProfilePanel
                    className="h-full border-r border-[#1e293b]"
                />
            </div>

            {/* Command Palette Overlay */}
            <CommandPalette
                isOpen={showCmdPalette}
                onClose={() => setShowCmdPalette(false)}
                onCommand={handlePaletteCommand}
            />
        </div>
    );
};

export default MainLayout;
