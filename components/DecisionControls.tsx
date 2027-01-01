import React, { useId } from 'react';
import { Check } from 'lucide-react';
import { useLocaleContext } from '../context/LocaleContext';
import { REASON_MAX_LENGTH, limitReasonAtCaret } from '../lab/progress';
import type { Decision, LeadDecision } from '../lab/progress';
import { FIELD, FIELD_LABEL, FOCUS, SECONDARY } from './labStyles';

interface DecisionButtonProps {
  decision: Decision | LeadDecision;
  isChosen: boolean;
  onChoose: () => void;
  description?: string;
  isDisabled?: boolean;
}

export const DecisionButton: React.FC<DecisionButtonProps> = ({ decision, isChosen, onChoose, description, isDisabled }) => {
  const { t } = useLocaleContext();
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <button
        type="button"
        aria-pressed={isChosen}
        aria-describedby={description && id}
        disabled={isDisabled}
        onClick={onChoose}
        className={
          isChosen
            ? `flex items-center justify-center gap-2 rounded border border-blue-400 bg-blue-600 px-4 py-2 text-sm font-semibold text-white ${FOCUS}`
            : `flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-600 ${SECONDARY}`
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
  const countId = `${id}-count`;
  const length = Array.from(value).length;

  const handleChange = (field: HTMLTextAreaElement) => {
    const limited = limitReasonAtCaret(field.value, field.selectionEnd);
    if (limited.reason !== field.value) {
      // Set here: when React writes the value back, the caret jumps to the end.
      field.value = limited.reason;
      field.setSelectionRange(limited.caret, limited.caret);
    }
    onChange(limited.reason);
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between gap-2">
        <label htmlFor={id} className={FIELD_LABEL}>{t.decisionReason}</label>
        <span id={countId} className={FIELD_LABEL}>{`${length}/${REASON_MAX_LENGTH}`}</span>
      </div>
      {/* The limit is applied when the progress is updated: `maxLength` could cut an emoji in half. */}
      <textarea
        id={id}
        rows={3}
        value={value}
        aria-describedby={countId}
        onChange={(e) => handleChange(e.target)}
        className={FIELD}
      />
      {/* Always there, so screen readers hear the text appear; unchanged while full, so they hear it once. */}
      <p role="status" data-testid="lab-reason-limit" className="sr-only">
        {length >= REASON_MAX_LENGTH ? t.reasonLimitReached : ''}
      </p>
    </div>
  );
};
