import React, { useId } from 'react';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';
import { RULE_IDS } from '../lab/catalog';
import type { RuleId } from '../lab/catalog';
import { SEVERITIES } from '../lab/progress';
import type { Severity } from '../lab/progress';
import { PICK_FIELDS, countMissedBugs, getNotLiveReason, hasLiveNews, wasPublished } from '../lab/release';
import type { PickRole } from '../lab/release';
import type { TaskRole } from '../lab/roles';
import type { CountText } from '../types';
import { DecisionButton, ReasonField } from './DecisionControls';
import ReleaseOutcome from './ReleaseOutcome';
import { CARD, CARD_TITLE, FIELD, FIELD_LABEL } from './labStyles';

const countText = (count: number, text: CountText) =>
  count === 1 ? text.one : text.other.replace('{count}', String(count));

/** The visitor's own release: severity, the role's question, the decision and what follows from it. */
const ReleaseDecision: React.FC<{ role: TaskRole }> = ({ role }) => {
  const { t } = useLocaleContext();
  const { progress, updateProgress } = useGame();
  const id = useId();

  const { findings, decision } = progress;
  const isPublished = wasPublished(progress);
  // The same rule as the terminal's: a version that was taken back is not live, so it can be published again.
  const isLive = getNotLiveReason(progress) === null;
  const hasNews = hasLiveNews(progress);
  const missed = countMissedBugs(progress);
  const pickRole: PickRole | null = role === 'qa' ? null : role;

  const setSeverity = (rule: RuleId, severity: Severity | null) =>
    updateProgress({ findings: findings.map((finding) => (finding.rule === rule ? { ...finding, severity } : finding)) });

  return (
    <section aria-labelledby={`${id}-question`} className={CARD}>
      <h3 id={`${id}-question`} data-testid="lab-question" className={CARD_TITLE}>{t.decisionQuestions[role]}</h3>
      <p className="text-sm text-slate-300">{findings.length === 0 ? t.decisionNoFindings : t.decisionHelp}</p>

      {findings.length > 0 && (
        <ul className="space-y-2">
          {findings.map(({ rule, severity }) => (
            <li key={rule} className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-200">
              <label htmlFor={`${id}-${rule}`}>
                <span className="sr-only">{t.severityLabel}: </span>
                {t.testRules[rule]}
              </label>
              <span className="w-36">
                <select
                  id={`${id}-${rule}`}
                  value={severity ?? ''}
                  onChange={(e) => setSeverity(rule, SEVERITIES.find((item) => item === e.target.value) ?? null)}
                  className={FIELD}
                >
                  <option value="">{t.severityNone}</option>
                  {SEVERITIES.map((option) => (
                    <option key={option} value={option}>{t.severities[option]}</option>
                  ))}
                </select>
              </span>
            </li>
          ))}
        </ul>
      )}

      {pickRole && findings.length > 0 && (
        <div className="space-y-1">
          <label htmlFor={`${id}-pick`} className={FIELD_LABEL}>{t.decisionPicks[pickRole]}</label>
          <select
            id={`${id}-pick`}
            value={progress[PICK_FIELDS[pickRole]] ?? ''}
            onChange={(e) =>
              updateProgress({ [PICK_FIELDS[pickRole]]: RULE_IDS.find((item) => item === e.target.value) ?? null })
            }
            className={FIELD}
          >
            <option value="">{t.decisionPickNone}</option>
            {findings.map(({ rule }) => (
              <option key={rule} value={rule}>{t.testRules[rule]}</option>
            ))}
          </select>
        </div>
      )}

      <ReasonField value={progress.reason} onChange={(reason) => updateProgress({ reason })} />

      <div role="group" aria-labelledby={`${id}-question`} className="flex flex-wrap gap-2">
        <DecisionButton
          decision="publish"
          isChosen={isLive}
          // Pressing it again while the version is live must not take back a hotfix.
          onChoose={() => !isLive && updateProgress({ decision: 'publish' })}
        />
        <DecisionButton decision="stop" isChosen={decision === 'stop'} onChoose={() => updateProgress({ decision: 'stop' })} />
      </div>

      <div role="status" data-testid="lab-outcome" className="space-y-3">
        {decision && (
          <ReleaseOutcome decision={decision}>
            {missed > 0 && <p>{countText(missed, isPublished ? t.missedReleased : t.missedStopped)}</p>}
          </ReleaseOutcome>
        )}
        {hasNews && (
          <div data-testid="lab-live-news" className="space-y-1 border-l-2 border-red-400 pl-3 text-sm text-slate-200">
            <h4 className={CARD_TITLE}>{t.liveNewsTitle}</h4>
            <p>{t.liveNews}</p>
            <ul className="list-disc pl-5">
              {findings.map(({ rule, severity }) => severity === 'critical' && <li key={rule}>{t.testRules[rule]}</li>)}
            </ul>
          </div>
        )}
      </div>

      {(hasNews || decision === 'rollback' || decision === 'hotfix') && (
        <div role="group" aria-labelledby={`${id}-live`} className="space-y-2">
          <p id={`${id}-live`} className="text-sm font-semibold text-white">{t.liveNewsQuestion}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(['rollback', 'hotfix'] as const).map((option) => (
              <DecisionButton
                key={option}
                decision={option}
                description={t.leadOptions[option]}
                isChosen={decision === option}
                // There is nothing to fix in a version that is not live; the terminal's `hotfix` refuses too.
                isDisabled={option === 'hotfix' && !isLive}
                onChoose={() => updateProgress({ decision: option })}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default ReleaseDecision;
