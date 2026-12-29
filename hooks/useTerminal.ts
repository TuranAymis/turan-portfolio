import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { LogEntry, ViewState } from '../types';
import { getInitialLogs } from '../constants';
import { Language } from '../types';
import { useGame } from '../context/GameContext';
import { useLocaleContext } from '../context/LocaleContext';
import type { RuleId } from '../lab/catalog';
import { runCommand } from '../utils/terminalCommands';

interface UseTerminalProps {
  language: Language;
  onNavigate: (view: ViewState) => void;
  onRunTests: () => void;
}

/** A line the page writes by itself is a function, so it follows the language; an answer to a command stays as it was. */
export type LogMessage = string | ((language: Language) => string);
type StoredLog = Omit<LogEntry, 'message'> & { message: LogMessage };

/** What the terminal shows under the log until the next command. */
export type TerminalPanelState = { type: 'source'; rule: RuleId } | { type: 'offer'; notice: string; choices: string[] };

export const useTerminal = ({ onNavigate, onRunTests }: UseTerminalProps) => {
  // Use the active locale from context (the `language` prop is legacy / hard-coded).
  const { t, language } = useLocaleContext();
  const { progress, updateProgress } = useGame();
  const [logs, setLogs] = useState<StoredLog[]>([]);
  const [panel, setPanel] = useState<TerminalPanelState | null>(null);
  const [isReportRequested, setIsReportRequested] = useState(false);

  const addLog = useCallback((message: LogMessage, level: LogEntry['level'] = 'INFO') => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [...prev, { timestamp, level, message }]);
  }, []);

  const bootTimersRef = useRef<number[]>([]);
  const clearLogs = useCallback(() => {
    // Start-up lines that are still on their way would fill the cleared terminal again.
    bootTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    setLogs([]);
  }, []);

  const handleCommand = useCallback((cmdInput: string) => {
    addLog(cmdInput, 'COMMAND');
    const { lines, changes, effect } = runCommand(cmdInput, progress, t);
    lines.forEach(({ message, level }) => addLog(message, level));
    if (changes) updateProgress(changes);
    setPanel(null);

    switch (effect?.type) {
      case 'clear':
        clearLogs();
        break;
      case 'run-tests':
        onRunTests();
        break;
      case 'navigate':
        onNavigate(effect.view);
        break;
      case 'open-report':
        // The report on the QA Lab page takes the request, also when that page is not open yet.
        setIsReportRequested(true);
        onNavigate(ViewState.QA_LAB);
        break;
      case 'show-source':
        setPanel({ type: 'source', rule: effect.rule });
        break;
      case 'offer':
        setPanel({ type: 'offer', notice: effect.notice, choices: effect.choices });
        break;
    }
  }, [addLog, clearLogs, onNavigate, onRunTests, progress, t, updateProgress]);

  const clearReportRequest = useCallback(() => setIsReportRequested(false), []);

  // Initial Load Logs (boot sequence runs once to avoid duplicates on language switch)
  const bootedRef = useRef(false);
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    bootTimersRef.current = getInitialLogs('en').map((_, index) =>
      window.setTimeout(() => addLog((lang) => getInitialLogs(lang)[index] ?? '', 'INFO'), index * 600),
    );
  }, [addLog]);

  // Same array until something changes: the terminal scrolls down whenever it gets a new one.
  const shownLogs = useMemo<LogEntry[]>(
    () => logs.map((log) => ({ ...log, message: typeof log.message === 'function' ? log.message(language) : log.message })),
    [logs, language],
  );

  return {
    logs: shownLogs,
    addLog,
    handleCommand,
    panel,
    isReportRequested,
    clearReportRequest,
    clearLogs,
  };
};
