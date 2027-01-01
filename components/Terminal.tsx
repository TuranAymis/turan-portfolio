
import React, { useLayoutEffect, useRef, useState } from 'react';
import { useTerminalContext } from '../context/TerminalContext';
import { useLocaleContext } from '../context/LocaleContext';
import { COMMAND_IDS } from '../utils/terminalCommands';
import TerminalPanel, { TERMINAL_BUTTON } from './TerminalPanel';
import { Terminal as TerminalIcon, XCircle, MinusCircle } from 'lucide-react';

interface TerminalProps {
  isOpen: boolean;
  toggleOpen: () => void;
}

const Terminal: React.FC<TerminalProps> = ({ isOpen, toggleOpen }) => {
  const { t } = useLocaleContext();
  const { logs, handleCommand, panel } = useTerminalContext();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');
  // The furthest the reader could scroll at the last look: at or past it means they are at the end.
  const endRef = useRef(0);
  const countRef = useRef(0);
  const rememberEnd = () => {
    const box = scrollRef.current;
    endRef.current = box ? box.scrollHeight - box.clientHeight : 0;
  };

  // Before paint, so that no scroll event comes between the new lines and the look at where the reader was.
  useLayoutEffect(() => {
    const box = scrollRef.current;
    const added = logs.slice(countRef.current);
    countRef.current = logs.length;
    if (box) {
      // A line the visitor caused takes the reader to the end. A line the page writes on its own, or a language
      // change, only follows a reader who is already there.
      const follow = added.some((log) => !log.unasked) || box.scrollTop >= endRef.current - 2;
      // An open panel keeps its place when a line arrives: its first line matters, not the end of the terminal.
      if (follow && (!panel || added.length === 0)) box.scrollTop = box.scrollHeight;
    }
    rememberEnd();
  }, [logs, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    handleCommand(input);
    setInput('');
  };

  const handleContainerClick = () => {
    // Focus input when clicking anywhere in the terminal
    inputRef.current?.focus();
  };

  if (!isOpen) {
    return (
      <button
        autoFocus // only on screen after the terminal was closed, so it takes over the lost focus
        onClick={toggleOpen}
        className="fixed bottom-0 left-0 right-0 md:left-64 lg:right-72 bg-ide-border text-ide-text text-xs px-4 py-1 flex items-center gap-2 hover:bg-slate-600 transition-colors z-40 border-t border-ide-bg shadow-lg"
      >
        <TerminalIcon size={12} />
        <span>{t.termOpen}</span>
        <span className="ml-auto flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          {t.termReady}
        </span>
      </button>
    );
  }

  return (
    <div data-testid="terminal" className="fixed bottom-0 left-0 right-0 md:left-64 lg:right-72 h-[var(--terminal-height)] bg-[#0a0f18] border-t border-ide-border flex flex-col z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.5)]">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-ide-sidebar border-b border-ide-border shrink-0">
        <div className="flex items-center gap-2">
          <TerminalIcon size={12} className="text-ide-muted" />
          <span className="text-xs font-mono text-ide-muted uppercase">{t.termHeader}</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleOpen} title={t.termMinimize} aria-label={t.termMinimize} className="text-ide-muted hover:text-white"><MinusCircle size={14} /></button>
          <button onClick={toggleOpen} title={t.termClose} aria-label={t.termClose} className="text-ide-muted hover:text-red-400"><XCircle size={14} /></button>
        </div>
      </div>

      {/* Every command as a button, so nothing has to be typed */}
      <div
        role="group"
        aria-label={t.termCommands}
        className="flex shrink-0 gap-2 overflow-x-auto border-b border-ide-border px-4 py-2 custom-scrollbar"
      >
        {COMMAND_IDS.map((id) => (
          <button key={id} type="button" title={t.commandHelp[id]} onClick={() => handleCommand(id)} className={`shrink-0 ${TERMINAL_BUTTON}`}>
            {id}
          </button>
        ))}
      </div>

      {/* Terminal Content */}
      <div
        ref={scrollRef}
        onClick={handleContainerClick}
        onScroll={rememberEnd}
        className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-1 cursor-text"
      >
        {/* A line that arrives late (start-up, telemetry) must not push an open panel away: the scroll anchor is the panel. */}
        {logs.map((log, index) => (
          <div key={index} className="flex gap-2 break-words [overflow-anchor:none]">
            <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
            {log.level === 'COMMAND' ? (
              <span className="text-purple-400 font-bold shrink-0">$</span>
            ) : (
              <span className={`font-bold shrink-0 w-16 ${log.level === 'INFO' ? 'text-blue-400' :
                log.level === 'SUCCESS' ? 'text-emerald-400' :
                  log.level === 'WARN' ? 'text-amber-400' : 'text-red-400'
                }`}>
                {log.level}
              </span>
            )}
            <span className={`whitespace-pre-wrap ${log.level === 'COMMAND' ? 'text-slate-100' : 'text-slate-300'}`}>
              {log.message}
            </span>
          </div>
        ))}

        {panel && <TerminalPanel panel={panel} />}

        {/* Input Area */}
        <form
          onSubmit={handleSubmit}
          className="flex gap-2 items-center mt-3 p-2 rounded border border-ide-sidebar bg-[#05080c] text-slate-100 shadow-inner"
        >
          <span className="text-emerald-500 font-bold">➜</span>
          <span className="text-blue-400 font-bold">~</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="bg-transparent border-none outline-none flex-1 text-slate-100 placeholder-slate-600 min-w-0 text-base md:text-xs"
            autoFocus={!panel}
            aria-label={t.termPrompt}
            placeholder={t.termPlaceholder}
            spellCheck={false}
            autoComplete="off"
          />
        </form>
      </div>
    </div>
  );
};

export default Terminal;
