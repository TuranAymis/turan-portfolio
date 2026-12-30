import React, { useId } from 'react';
import { Check } from 'lucide-react';
import { useLocaleContext } from '../context/LocaleContext';
import { REASON_MAX_LENGTH } from '../lab/progress';
import type { Decision, LeadDecision } from '../lab/progress';
import { FIELD, FIELD_LABEL, FOCUS, SECONDARY } from './labStyles';

interface DecisionButtonProps {
  decision: Decision | LeadDecision;
  isChosen: boolean;
  onChoose: () => void;
  description?: string;
}

export const DecisionButton: React.FC<DecisionButtonProps> = ({ decision, isChosen, onChoose, description }) => {
  const { t } = useLocaleContext();
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <button
        type="button"
        aria-pressed={isChosen}
        aria-describedby={description && id}
        onClick={onChoose}
        className={
          isChosen
            ? `flex items-center justify-center gap-2 rounded border border-blue-400 bg-blue-600 px-4 py-2 text-sm font-semibold text-white ${FOCUS}`
            : `flex items-center justify-center gap-2 ${SECONDARY}`
        }
      >
        {isChosen && <Check size={16} />}
        {t.decisions[decision]}
      </button>
      {description && <span id={id} className="text-xs text-slate-300">{description}</span>}
    </div>
  );
};

export const ReasonField: React.FC<{ value: string; onChange: (reason: string) => void }> = ({ value, onChange }) => {
  const { t } = useLocaleContext();
  const id = useId();
  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-2">
        <label htmlFor={id} className={FIELD_LABEL}>{t.decisionReason}</label>
        <span className={FIELD_LABEL}>{`${Array.from(value).length}/${REASON_MAX_LENGTH}`}</span>
      </div>
      {/* The limit is applied when the progress is updated: `maxLength` could cut an emoji in half. */}
      <textarea id={id} rows={3} value={value} onChange={(e) => onChange(e.target.value)} className={FIELD} />
    </div>
  );
};
