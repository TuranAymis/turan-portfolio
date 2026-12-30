import React, { useId } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';
import { useStepDisclosure } from '../hooks/useStepDisclosure';
import { LEAD_DECISIONS } from '../lab/progress';
import { READY_FINDINGS } from '../lab/release';
import { describeCart } from '../utils/cartEvidence';
import { DecisionButton, ReasonField } from './DecisionControls';
import FindingEvidence from './FindingEvidence';
import ReleaseOutcome from './ReleaseOutcome';
import { CARD, CARD_TITLE, SECONDARY } from './labStyles';

/** The Lead starts after the release: the version is live and the findings are already there. */
const LeadScenario: React.FC = () => {
  const { t } = useLocaleContext();
  const { progress, updateProgress } = useGame();
  const { isOpen, toggle } = useStepDisclosure('ready_findings_reviewed');
  const id = useId();
  const { leadDecision } = progress;

  return (
    <section aria-labelledby={`${id}-question`} className={CARD}>
      <h3 id={`${id}-question`} data-testid="lab-question" className={CARD_TITLE}>{t.decisionQuestions.lead}</h3>
      <p className="text-sm text-slate-300">{t.leadIntro}</p>

      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-findings`}
        className={`flex items-center gap-2 ${SECONDARY}`}
      >
        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        {`${t.leadFindings} (${READY_FINDINGS.length})`}
      </button>
      <ul id={`${id}-findings`} hidden={!isOpen} className="space-y-3">
        {READY_FINDINGS.map(({ rule, severity, cart }) => (
          <li key={rule} data-ready-finding={rule} className="border-l-2 border-red-400 pl-3 text-sm">
            <p className="font-semibold text-white">{t.labRules[rule]}</p>
            {severity && <p className="text-slate-300">{`${t.severityLabel}: ${t.severities[severity]}`}</p>}
            {cart && <FindingEvidence evidence={describeCart(cart, t)} />}
          </li>
        ))}
      </ul>

      <ReasonField value={progress.leadReason} onChange={(leadReason) => updateProgress({ leadReason })} />

      <div role="group" aria-labelledby={`${id}-question`} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {LEAD_DECISIONS.map((option) => (
          <DecisionButton
            key={option}
            decision={option}
            description={t.leadOptions[option]}
            isChosen={leadDecision === option}
            onChoose={() => updateProgress({ leadDecision: option })}
          />
        ))}
      </div>
      <div role="status" data-testid="lab-outcome">{leadDecision && <ReleaseOutcome decision={leadDecision} />}</div>
    </section>
  );
};

export default LeadScenario;
