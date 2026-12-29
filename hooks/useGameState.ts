import { useState, useCallback, useRef } from 'react';
import { FloatingText, ToastNotification } from '../types';
import { EMPTY_PROGRESS, clearProgress, limitName, limitReason, loadProgress, saveProgress } from '../lab/progress';
import type { Progress } from '../lab/progress';

const getStorage = () => window.localStorage;

export const useGameState = () => {
  const [progress, setProgress] = useState<Progress>(() => loadProgress(getStorage));
  const progressRef = useRef(progress);
  const [resetCount, setResetCount] = useState(0);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // Saved here rather than in an effect: an effect would write the record back right after a reset.
  const updateProgress = useCallback((changes: Partial<Progress>) => {
    const next = { ...progressRef.current, ...changes };
    next.name = limitName(next.name);
    next.reason = limitReason(next.reason);
    next.leadReason = limitReason(next.leadReason);
    progressRef.current = next;
    setProgress(next);
    saveProgress(getStorage, next);
  }, []);

  const resetProgress = useCallback(() => {
    clearProgress(getStorage);
    progressRef.current = EMPTY_PROGRESS;
    setProgress(EMPTY_PROGRESS);
    setResetCount((count) => count + 1);
  }, []);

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
    resetProgress,
    resetCount,
    floatingTexts,
    toasts,
    spawnFloatText,
    spawnToast,
    dismissToast,
  };
};
