import { useEffect, useState } from 'react';

/** Away for less than this, nothing much changed on the other device. */
const AWAY_MS = 30_000;

/**
 * Goes up each time the student comes back to this page after a while, maybe from their other device: then
 * a list that is only shown is asked for again. Not for a page where something is being written or answered.
 */
export const useReturns = (): number => {
  const [n, setN] = useState(0);
  useEffect(() => {
    let left = document.visibilityState === 'hidden' ? Date.now() : 0;
    const look = () => {
      if (document.visibilityState === 'hidden') left = Date.now();
      else if (left && Date.now() - left >= AWAY_MS) { left = 0; setN((x) => x + 1); }
    };
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, []);
  return n;
};
