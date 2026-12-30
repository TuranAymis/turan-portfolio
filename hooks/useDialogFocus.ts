import { useEffect, useRef } from 'react';

const FOCUSABLE = 'button, a[href], input, select, textarea';

/**
 * Keyboard behaviour of everything that covers the page: the focus moves in, Tab goes round inside,
 * Escape closes, and closing gives the focus back to what opened it.
 */
export function useDialogFocus<T extends HTMLElement>(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<T>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement;
    const getItems = () => Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    getItems()[0]?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === 'Tab') {
        const items = getItems();
        const from = e.shiftKey ? items[0] : items[items.length - 1];
        const isInside = dialogRef.current?.contains(document.activeElement);
        if (isInside && document.activeElement !== from) return;
        e.preventDefault();
        (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
      }
    };
    // The phone menu and the panel exist only up to a width; past it they would hold the keyboard unseen.
    const handleResize = () => {
      if (dialogRef.current?.getClientRects().length === 0) onCloseRef.current();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      // Something else may have taken the focus already, for example the terminal's prompt.
      const isFocusLost = document.activeElement === null || document.activeElement === document.body;
      if (isFocusLost && opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return dialogRef;
}
