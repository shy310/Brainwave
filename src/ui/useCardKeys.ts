import { useEffect, useRef } from 'react';

/** Cards from the keyboard: Space turns, 1, 2, 3 answer once the answer shows, Ctrl or Cmd + Z takes the last answer back. */
export const useCardKeys = (keys: { flipped: boolean; flip: () => void; answers: (() => void)[]; undo?: () => void }) => {
  const now = useRef(keys);
  now.current = keys;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement | null;
      if (e.defaultPrevented || e.repeat || at?.closest?.('input, textarea, select, dialog, [role="dialog"]')) return;
      const { flipped, flip, answers, undo } = now.current;
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && !e.shiftKey) { if (undo) { e.preventDefault(); undo(); } return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // On a button, Space presses that button.
      if (e.key === ' ' && !at?.closest?.('button, a, [role="button"]')) { e.preventDefault(); flip(); return; }
      const n = Number(e.key);
      if (flipped && n >= 1 && n <= answers.length) { e.preventDefault(); answers[n - 1](); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
};
