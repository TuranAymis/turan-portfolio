import React, { useId } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Download, Mail, RotateCcw, User, X } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';
import { CHARACTER_IDS, CHARACTER_SUB_ROLES, TASK_ROLES } from '../lab/roles';
import type { SubRoleId, TaskRole } from '../lab/roles';
import { ROLE_TASKS, getTaskList } from '../lab/tasks';

interface ProfilePanelProps {
    className?: string; // Allow custom classes for mobile/desktop styling
    onClose?: () => void; // For mobile close button
}

const CARD = 'bg-slate-900 border border-slate-700 rounded-lg p-4 space-y-3';
const CARD_TITLE = 'text-xs text-slate-400 font-mono uppercase';
const FIELD =
    'w-full bg-slate-950 border border-slate-700 rounded p-2 text-base md:text-sm text-slate-200 placeholder-slate-600 focus:border-blue-500 outline-none transition-colors';

const ProfilePanel: React.FC<ProfilePanelProps> = ({ className = "", onClose }) => {
    const { t } = useLocaleContext();
    const { progress, updateProgress, resetProgress } = useGame();
    const id = useId(); // The desktop and mobile panels can be mounted at the same time.
    const nameId = `${id}-name`;
    const subRoleId = `${id}-sub-role`;
    const triedRoleId = `${id}-tried-role`;

    const { character, subRole, triedRole } = progress;
    const subRoles: readonly SubRoleId[] = character ? CHARACTER_SUB_ROLES[character] : [];
    const { tasks, doneCount } = getTaskList(progress);
    const decision = character === 'lead' ? progress.leadDecision : progress.decision;
    const missingFromReport = [
        ...(progress.testResults ? [] : [t.profileReportNeedsTests]),
        ...(decision ? [] : [t.profileReportNeedsDecision]),
    ];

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
                    <button autoFocus onClick={onClose} aria-label={t.profileClose} className="p-1 hover:bg-slate-700 rounded text-slate-400">
                        <X size={20} />
                    </button>
                )}
            </div>

            <div className={CARD}>
                <div data-testid="profile-name" className="text-lg font-bold text-white break-words">
                    {progress.name.trim() || t.profileGuest}
                </div>
                {character && (
                    <div data-testid="profile-role" className="text-sm text-blue-300">
                        {t.characters[character]}
                        {subRole && ` · ${t.subRoles[subRole]}`}
                    </div>
                )}
                <div className="space-y-1">
                    <label htmlFor={nameId} className={CARD_TITLE}>{t.profileNameLabel}</label>
                    <input
                        id={nameId}
                        type="text"
                        value={progress.name}
                        onChange={(e) => updateProgress({ name: e.target.value })}
                        placeholder={t.profileGuest}
                        autoComplete="off"
                        spellCheck={false}
                        className={FIELD}
                    />
                </div>
                <p className="text-xs text-slate-400">{t.profilePrivacy}</p>
            </div>

            <div className={CARD}>
                <fieldset className="min-w-0">
                    <legend className={`${CARD_TITLE} mb-2`}>{t.profileCharacter}</legend>
                    <div className="grid grid-cols-2 gap-2">
                        {CHARACTER_IDS.map((option) => (
                            <label key={option} className="relative cursor-pointer">
                                <input
                                    type="radio"
                                    name={`${id}-character`}
                                    value={option}
                                    checked={character === option}
                                    onChange={() => updateProgress({ character: option, subRole: null })}
                                    className="peer sr-only"
                                />
                                <span className="block rounded border border-slate-700 bg-slate-950 px-2 py-2 text-center text-sm text-slate-300 transition-colors hover:border-slate-500 peer-checked:border-blue-500 peer-checked:bg-blue-600 peer-checked:font-semibold peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-blue-300">
                                    {t.characters[option]}
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                {subRoles.length > 0 && (
                    <div className="space-y-1">
                        <label htmlFor={subRoleId} className={CARD_TITLE}>{t.profileSubRole}</label>
                        <select
                            id={subRoleId}
                            value={subRole ?? ''}
                            onChange={(e) => updateProgress({ subRole: (e.target.value || null) as SubRoleId | null })}
                            className={FIELD}
                        >
                            <option value="">{t.profileSubRoleNone}</option>
                            {subRoles.map((option) => (
                                <option key={option} value={option}>{t.subRoles[option]}</option>
                            ))}
                        </select>
                    </div>
                )}

                {character === 'other' && (
                    <div className="space-y-1">
                        <label htmlFor={triedRoleId} className={CARD_TITLE}>{t.profileTriedRole}</label>
                        <select
                            id={triedRoleId}
                            value={triedRole ?? ''}
                            onChange={(e) => updateProgress({ triedRole: (e.target.value || null) as TaskRole | null })}
                            className={FIELD}
                        >
                            <option value="">{t.profileTriedRoleNone}</option>
                            {TASK_ROLES.map((option) => (
                                <option key={option} value={option}>{t.characters[option]}</option>
                            ))}
                        </select>
                    </div>
                )}

                {character && (
                    <p data-testid="profile-hint" className="text-xs leading-relaxed text-slate-300">
                        <span className="font-semibold text-amber-300">{t.profileHint}:</span> {t.characterHints[character]}
                        {subRole && ` ${t.subRoleHints[subRole]}`}
                    </p>
                )}
            </div>

            <section aria-labelledby={`${id}-tasks`} className={CARD}>
                <div className="flex items-center justify-between gap-2">
                    <h4 id={`${id}-tasks`} className={CARD_TITLE}>{t.profileTasks}</h4>
                    <span data-testid="profile-task-count" className="text-xs font-semibold text-emerald-400">
                        {`${doneCount}/${tasks.length} ${t.profileTasksDone}`}
                    </span>
                </div>
                <ul className="space-y-2">
                    {tasks.map((task) => (
                        <li key={task.id} data-task={task.id} className="flex items-start gap-2 text-sm">
                            {task.done ? (
                                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-400" />
                            ) : (
                                <Circle size={16} className="mt-0.5 shrink-0 text-slate-500" />
                            )}
                            <span className={`min-w-0 break-words ${task.done ? 'text-slate-400' : 'text-slate-200'}`}>
                                <span className="sr-only">{task.done ? t.profileTaskDone : t.profileTaskNotDone}: </span>
                                {t.tasks[task.id]}
                                {task.id === 'try_role_task' && triedRole && (
                                    <span className="block text-xs text-slate-400">
                                        {t.characters[triedRole]}: {t.tasks[ROLE_TASKS[triedRole]]}
                                    </span>
                                )}
                            </span>
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby={`${id}-summary`} className={CARD}>
                <h4 id={`${id}-summary`} className={CARD_TITLE}>{t.profileSummary}</h4>
                <dl data-testid="profile-summary" className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                    <dt className="text-slate-400">{t.profileFindings}</dt>
                    <dd className="text-slate-200">{progress.findings.length}</dd>
                    <dt className="text-slate-400">{t.profileDecision}</dt>
                    <dd className="text-slate-200">{decision ? t.decisions[decision] : t.profileNoDecision}</dd>
                    <dt className="text-slate-400">{t.profileReport}</dt>
                    <dd className="text-slate-200">
                        {missingFromReport.length === 0
                            ? t.profileReportReady
                            : `${t.profileReportMissing}: ${missingFromReport.join(', ')}`}
                    </dd>
                </dl>
            </section>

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
