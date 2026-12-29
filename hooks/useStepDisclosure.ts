import { useState } from 'react';
import { useGame } from '../context/GameContext';
import type { Step } from '../lab/progress';

/** Something that opens and closes, and counts as a finished step once it is opened. */
export function useStepDisclosure(step: Step) {
  const { progress, updateProgress } = useGame();
  const [isOpened, setIsOpened] = useState(false);
  const isDone = progress.steps.includes(step);
  // A reset clears the step, so it also closes what was open.
  const isOpen = isOpened && isDone;

  const toggle = () => {
    if (!isDone) updateProgress({ steps: [...progress.steps, step] });
    setIsOpened(!isOpen);
  };

  return { isOpen, toggle };
}
