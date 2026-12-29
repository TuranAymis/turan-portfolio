import React from 'react';
import { useLocaleContext } from '../context/LocaleContext';
import type { Decision, LeadDecision } from '../lab/progress';
import { CARD_TITLE } from './labStyles';

/** What the decision leads to. It never judges the decision. */
const ReleaseOutcome: React.FC<{ decision: Decision | LeadDecision; children?: React.ReactNode }> = ({ decision, children }) => {
  const { t } = useLocaleContext();
  return (
    <div className="space-y-1 border-l-2 border-blue-400 pl-3 text-sm text-slate-200">
      <h4 className={CARD_TITLE}>{t.outcomeTitle}</h4>
      <p>{t.outcomes[decision]}</p>
      {children}
    </div>
  );
};

export default ReleaseOutcome;
