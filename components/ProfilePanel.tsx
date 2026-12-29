import React, { useId } from 'react';
import { Link } from 'react-router-dom';
import { Download, Mail, RotateCcw, User, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';

interface ProfilePanelProps {
    className?: string; // Allow custom classes for mobile/desktop styling
    onClose?: () => void; // For mobile close button
}

const ProfilePanel: React.FC<ProfilePanelProps> = ({ className = "", onClose }) => {
    const { t } = useLocaleContext();
    const { progress, updateProgress, resetProgress } = useGame();
    const nameId = useId(); // The desktop and mobile panels can be mounted at the same time.

    return (
        <aside
            aria-label={t.profileTitle}
            className={`flex flex-col gap-4 p-4 bg-ide-sidebar border-l border-ide-border h-full overflow-y-auto custom-scrollbar shadow-[-10px_0_20px_rgba(0,0,0,0.2)] relative z-20 ${className}`}
        >
            <div className="flex items-center justify-between border-b border-ide-border pb-2">
                <h3 className="text-white font-bold uppercase tracking-wider text-sm flex items-center gap-2">
                    <User size={16} className="text-blue-400" />
                    {t.profileTitle}
                </h3>
                {onClose && (
                    <button onClick={onClose} aria-label={t.profileClose} className="p-1 hover:bg-slate-700 rounded text-slate-400">
                        <X size={20} />
                    </button>
                )}
            </div>

            <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 space-y-3">
                <div data-testid="profile-name" className="text-lg font-bold text-white break-words">
                    {progress.name.trim() || t.profileGuest}
                </div>
                <div className="space-y-1">
                    <label htmlFor={nameId} className="text-xs text-slate-400 font-mono uppercase">{t.profileNameLabel}</label>
                    <input
                        id={nameId}
                        type="text"
                        value={progress.name}
                        onChange={(e) => updateProgress({ name: e.target.value })}
                        placeholder={t.profileGuest}
                        autoComplete="off"
                        spellCheck={false}
                        className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-base md:text-sm text-slate-200 placeholder-slate-600 focus:border-blue-500 outline-none transition-colors"
                    />
                </div>
                <p className="text-xs text-slate-400">{t.profilePrivacy}</p>
            </div>

            <a
                href="/resume.pdf"
                download
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm font-semibold transition-colors"
            >
                <Download size={16} />
                {t.downloadCV}
            </a>
            <Link
                to="/contact"
                onClick={onClose}
                className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded text-sm font-semibold transition-colors"
            >
                <Mail size={16} />
                {t.profileContact}
            </Link>
            <button
                type="button"
                onClick={resetProgress}
                className="flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-700 rounded text-sm transition-colors"
            >
                <RotateCcw size={16} />
                {t.profileReset}
            </button>
        </aside>
    );
};

export default ProfilePanel;
