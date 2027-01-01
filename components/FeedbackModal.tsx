
import React, { useId, useState } from 'react';
import { X, Send, AlertTriangle, Bug } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useTerminalContext } from '../context/TerminalContext';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { buildFeedbackMail, mailTooLongText, type FeedbackType } from '../utils/contactHandler';

const FeedbackModal: React.FC = () => {
    const { isFeedbackOpen, setFeedbackOpen } = useAppContext();
    const { addLog } = useTerminalContext();
    const { spawnToast } = useGame();
    const { t } = useLocaleContext();
    const f = t.feedback;
    const id = useId();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        type: 'bug' as FeedbackType,
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isTooLong, setIsTooLong] = useState(false);

    const dialogRef = useDialogFocus<HTMLDivElement>(isFeedbackOpen, () => setFeedbackOpen(false));

    if (!isFeedbackOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const href = buildFeedbackMail(formData, t);
        if (!href) {
            // Nothing was sent: the window stays open with the text in it.
            setIsTooLong(true);
            return;
        }
        setIsTooLong(false);
        setIsSubmitting(true);
        addLog(f.openingMailLog, 'INFO');

        // Opens the visitor's mail app with a prefilled report addressed to the site owner.
        window.location.href = href;

        addLog(f.mailOpenedLog, 'SUCCESS');
        spawnToast(f.toastTitle, f.toastText, 'info');

        setFeedbackOpen(false);
        setFormData({ name: '', email: '', type: 'bug', message: '' });
        setIsSubmitting(false);
    };

    return (
        <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={f.title}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setFeedbackOpen(false)}></div>

            <div className="relative w-full max-w-md bg-slate-900 border border-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.2)] rounded-lg overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="bg-slate-800/50 px-4 py-3 border-b border-blue-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-blue-400 font-mono text-sm tracking-wider uppercase font-bold">
                        <Bug size={16} />
                        {f.title}
                    </div>
                    <button onClick={() => setFeedbackOpen(false)} aria-label={f.close} className="text-slate-400 hover:text-white transition-colors">
                        <X size={18} />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} onChange={() => setIsTooLong(false)} className="p-6 space-y-4">
                    <div className="space-y-1">
                        <label htmlFor={`${id}-name`} className="text-xs font-mono text-slate-500 uppercase">{f.reporter}</label>
                        <input
                            id={`${id}-name`}
                            type="text"
                            required
                            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-200 focus:border-blue-500 outline-none transition-colors"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder={f.reporterPlaceholder}
                        />
                    </div>

                    <div className="space-y-1">
                        <label htmlFor={`${id}-email`} className="text-xs font-mono text-slate-500 uppercase">{f.email}</label>
                        <input
                            id={`${id}-email`}
                            type="email"
                            required
                            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-200 focus:border-blue-500 outline-none transition-colors"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            placeholder={f.emailPlaceholder}
                        />
                    </div>

                    <div className="space-y-1">
                        <span id={`${id}-type`} className="block text-xs font-mono text-slate-500 uppercase">{f.reportType}</span>
                        <div role="group" aria-labelledby={`${id}-type`} className="grid grid-cols-3 gap-2">
                            {(['bug', 'feature', 'other'] as const).map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    aria-pressed={formData.type === type}
                                    onClick={() => {
                                        setFormData({ ...formData, type });
                                        setIsTooLong(false);
                                    }}
                                    className={`text-xs font-mono py-2 border rounded uppercase transition-all ${formData.type === type
                                            ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                                            : 'bg-slate-950 border-slate-700 text-slate-500 hover:border-slate-500'
                                        }`}
                                >
                                    {f.types[type]}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label htmlFor={`${id}-message`} className="text-xs font-mono text-slate-500 uppercase">{f.message}</label>
                        <textarea
                            id={`${id}-message`}
                            required
                            rows={4}
                            className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-200 focus:border-blue-500 outline-none transition-colors resize-none"
                            value={formData.message}
                            onChange={e => setFormData({ ...formData, message: e.target.value })}
                            placeholder={f.messagePlaceholder}
                        />
                    </div>

                    {isTooLong && (
                        <p role="alert" className="border border-amber-500/50 bg-amber-500/10 rounded p-2 text-sm text-amber-300">{mailTooLongText(t)}</p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                    >
                        {isSubmitting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                {f.transmitting}
                            </>
                        ) : (
                            <>
                                <Send size={16} />
                                {f.submit}
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default FeedbackModal;
