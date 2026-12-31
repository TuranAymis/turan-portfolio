import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';
import { useTerminalContext } from '../context/TerminalContext';
import type { TerminalPanelState } from '../hooks/useTerminal';
import type { RuleId } from '../lab/catalog';
import { FAULTY_LINE, getRuleSource } from '../lab/ruleSource';
import { getOfferNotice } from '../utils/terminalCommands';
import { FOCUS } from './labStyles';

export const TERMINAL_BUTTON = `rounded border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-left font-mono text-xs text-slate-200 transition-colors hover:border-slate-400 ${FOCUS}`;

/** The store's own code for one rule. Every line is a button; a wrong one costs nothing. */
const RuleSource: React.FC<{ rule: RuleId }> = ({ rule }) => {
  const { t } = useLocaleContext();
  const { progress, updateProgress } = useGame();
  const [chosenLine, setChosenLine] = useState<number | null>(null);
  const answerRef = useRef<HTMLParagraphElement>(null);

  const { steps } = progress;
  // A reset takes the answer away together with the finished task.
  const isFound = chosenLine === FAULTY_LINE && steps.includes('root_cause_shown');
  const isWrong = chosenLine !== null && chosenLine !== FAULTY_LINE;

  const chooseLine = (line: number) => {
    setChosenLine(line);
    if (line === FAULTY_LINE && !steps.includes('root_cause_shown')) {
      updateProgress({ steps: [...steps, 'root_cause_shown'] });
    }
  };

  // On a phone the answer is below the visible part of the terminal.
  useEffect(() => {
    if (chosenLine !== null) answerRef.current?.scrollIntoView({ block: 'nearest' });
  }, [chosenLine]);

  const lineColor = (line: number) => {
    if (line !== chosenLine || !(isFound || isWrong)) return 'border-transparent text-slate-200 hover:border-slate-500';
    return isFound ? 'border-emerald-400 bg-emerald-950 text-emerald-200' : 'border-amber-400 bg-amber-950 text-amber-100';
  };

  return (
    <>
      <p className="text-slate-300">{t.labRules[rule]}</p>
      <p className="text-slate-400">{t.inspectHelp}</p>
      <ol data-testid="inspect-source" className="rounded border border-slate-700 bg-slate-950 p-1">
        {getRuleSource(rule).map((text, line) => (
          <li key={line}>
            <button
              type="button"
              aria-pressed={line === chosenLine && (isFound || isWrong)}
              onClick={() => chooseLine(line)}
              className={`w-full whitespace-pre-wrap break-words rounded border px-2 py-1 text-left font-mono ${FOCUS} ${lineColor(line)}`}
            >
              {text}
            </button>
          </li>
        ))}
      </ol>
      <p ref={answerRef} role="status" data-testid="inspect-answer" className={isFound ? 'text-emerald-300' : 'text-amber-200'}>
        {isFound && `${t.inspectFound} ${t.inspectCauses[rule]}`}
        {isWrong && t.inspectWrongLine}
      </p>
    </>
  );
};

/** What a command left open under the log: the code of a rule, or the words it can be completed with. */
const TerminalPanel: React.FC<{ panel: TerminalPanelState }> = ({ panel }) => {
  const { t } = useLocaleContext();
  const { handleCommand } = useTerminalContext();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = panelRef.current;
    if (!element) return;
    // After a typed command the prompt keeps the focus; after a button the next Tab goes into the panel.
    if (!(document.activeElement instanceof HTMLInputElement)) element.focus({ preventScroll: true });
    element.scrollIntoView({ block: 'start' });
  }, [panel]);

  return (
    <div
      ref={panelRef}
      data-terminal-panel
      tabIndex={-1}
      role="group"
      aria-label={panel.type === 'source' ? t.commandHelp.inspect : t.termUsage}
      // A click in the terminal moves the focus to the prompt, which opens the keyboard of a phone.
      onClick={(e) => e.stopPropagation()}
      className="cursor-default space-y-2 py-2 outline-none"
    >
      {panel.type === 'source' ? (
        <RuleSource key={panel.rule} rule={panel.rule} />
      ) : (
        <>
          {/* On a phone the same line in the log is scrolled out of view. */}
          <p data-testid="terminal-notice" className="break-words text-amber-200">{getOfferNotice(panel, t)}</p>
          <div className="flex flex-wrap gap-2">
            {panel.choices.map((choice) => (
              <button key={choice} type="button" onClick={() => handleCommand(choice)} className={TERMINAL_BUTTON}>
                {choice}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default TerminalPanel;
