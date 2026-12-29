import { useState, useCallback, useEffect, useRef } from 'react';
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

/** What the terminal shows under the log until the next command. */
export type TerminalPanelState = { type: 'source'; rule: RuleId } | { type: 'offer'; notice: string; choices: string[] };

export const useTerminal = ({ onNavigate, onRunTests }: UseTerminalProps) => {
  // Use the active locale from context (the `language` prop is legacy / hard-coded).
  const { t, language } = useLocaleContext();
  const { progress, updateProgress } = useGame();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [panel, setPanel] = useState<TerminalPanelState | null>(null);
  const [isReportRequested, setIsReportRequested] = useState(false);

  const addLog = useCallback((message: string, level: LogEntry['level'] = 'INFO') => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [...prev, { timestamp, level, message }]);
  }, []);

  const handleCommand = useCallback((cmdInput: string) => {
    addLog(cmdInput, 'COMMAND');
    const { lines, changes, effect } = runCommand(cmdInput, progress, t);
    lines.forEach(({ message, level }) => addLog(message, level));
    if (changes) updateProgress(changes);
    setPanel(null);

    switch (effect?.type) {
      case 'clear':
        setLogs([]);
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
  }, [addLog, onNavigate, onRunTests, progress, t, updateProgress]);

  const clearReportRequest = useCallback(() => setIsReportRequested(false), []);

  // Initial Load Logs (boot sequence runs once to avoid duplicates on language switch)
  const bootedRef = useRef(false);
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    getInitialLogs(language).forEach((log, index) => {
      setTimeout(() => {
        addLog(log, 'INFO');
      }, index * 600);
    });
  }, [language, addLog]);

  return {
    logs,
    addLog,
    handleCommand,
    panel,
    isReportRequested,
    clearReportRequest,
    clearLogs: () => setLogs([]),
  };
};
