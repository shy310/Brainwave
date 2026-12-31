import { useEffect, useRef } from 'react';
import { useBlocker } from 'react-router';

/**
 * While this is on the page, the phone's (or browser's) back button steps out of what is open on it, such as a round
 * of cards, and not out of the page. Links and everything else work as always.
 */
export const BackLeaves = ({ onLeave }: { onLeave: () => void }) => {
  const blocker = useBlocker(({ historyAction }) => historyAction === 'POP');
  const leave = useRef(onLeave);
  leave.current = onLeave;
  useEffect(() => { if (blocker.state === 'blocked') { blocker.reset(); leave.current(); } }, [blocker]);
  return null;
};
