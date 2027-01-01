import { useState, useCallback, useEffect, useRef } from 'react';
import { FloatingText, ToastNotification } from '../types';
import {
  EMPTY_PROGRESS,
  PROGRESS_KEY,
  clearProgress,
  isResetEvent,
  isResetSince,
  isWrittenOverReset,
  limitName,
  limitReason,
  loadProgress,
  readRecord,
  saveProgress,
} from '../lab/progress';
import type { Progress } from '../lab/progress';
import type { CharacterId, SubRoleId } from '../lab/roles';

const getStorage = () => window.localStorage;

export const useGameState = () => {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(getStorage));
  const progressRef = useRef(progress);
  // The record this tab last saw in storage; a different one there was written by another tab.
  const [initialRecord] = useState(() => readRecord(getStorage));
  const recordRef = useRef(initialRecord);
  // The last record this tab saw or heard of from another tab. It only tells which game is on: a heard record is not loaded.
  const gameRecordRef = useRef(initialRecord);
  const [resetCount, setResetCount] = useState(0);
  // The sub-role of each character the visitor has left. Kept in memory only, not saved.
  const subRolesRef = useRef<Partial<Record<CharacterId, SubRoleId | null>>>({});
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const seeRecord = useCallback((record: string | null) => {
    recordRef.current = record;
    gameRecordRef.current = record;
  }, []);

  // Saved here rather than in an effect: an effect would write the record back right after a reset.
  const updateProgress = useCallback((changes: Partial<Progress>) => {
    const next = { ...progressRef.current, ...changes };
    next.name = limitName(next.name);
    next.reason = limitReason(next.reason);
    next.leadReason = limitReason(next.leadReason);
    progressRef.current = next;
    setProgress(next);
    saveProgress(getStorage, next, recordRef.current);
    seeRecord(readRecord(getStorage));
  }, [seeRecord]);

  // Arrow keys select every radio they pass, so leaving a character must not lose its sub-role.
  const chooseCharacter = useCallback((character: CharacterId) => {
    const { character: previous, subRole } = progressRef.current;
    if (previous) subRolesRef.current[previous] = subRole;
    updateProgress({ character, subRole: subRolesRef.current[character] ?? null });
  }, [updateProgress]);

  /** Starts this tab over from what is in storage, without writing to it. */
  const restart = useCallback((next: Progress) => {
    seeRecord(readRecord(getStorage));
    progressRef.current = next;
    subRolesRef.current = {};
    setProgress(next);
    setResetCount((count) => count + 1);
  }, [seeRecord]);

  const resetProgress = useCallback(() => {
    clearProgress(getStorage);
    restart(EMPTY_PROGRESS);
  }, [restart]);

  // Without this, the next change here would write the progress that another tab reset back.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!isResetEvent(event)) {
        // The event's own text, not storage: a reset that comes later has its own event, which this tab may sleep through.
        if (event.key === PROGRESS_KEY) gameRecordRef.current = event.newValue;
        return;
      }
      if (isWrittenOverReset(recordRef.current, readRecord(getStorage))) clearProgress(getStorage);
      restart(EMPTY_PROGRESS);
    };
    // A page in the back/forward cache gets no storage events, so it looks for itself when it returns.
    // Comparing records keeps progress that could not be saved. Only a reset empties what is not saved, like the cart.
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      const record = readRecord(getStorage);
      // Storage empty both times still means a reset when this tab heard of a record in between.
      if (record === recordRef.current && (record !== null || gameRecordRef.current === null)) return;
      const stored = loadProgress(getStorage);
      if (isResetSince(gameRecordRef.current, record)) {
        restart(stored);
        return;
      }
      seeRecord(record);
      progressRef.current = stored;
      setProgress(stored);
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [restart, seeRecord]);

  const spawnFloatText = useCallback((text: string, x: number, y: number, color = 'text-white') => {
    const id = Date.now() + Math.random();
    setFloatingTexts(prev => [...prev, { id, x, y, text, color }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(ft => ft.id !== id));
    }, 1000);
  }, []);

  const spawnToast = useCallback((title: string, subtitle: string, type: ToastNotification['type']) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, title, subtitle, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return {
    progress,
    updateProgress,
    chooseCharacter,
    resetProgress,
    resetCount,
    floatingTexts,
    toasts,
    spawnFloatText,
    spawnToast,
    dismissToast,
  };
};
