import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { askConfirm } from '@/ui/Confirm';

/** While this is on the page, leaving it asks first, in the app's own dialog. For something that would be lost. */
export const AskBeforeLeaving = ({ message }: { message: string }) => {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    void askConfirm({ message, action: 'leave' }).then((ok) => (ok ? blocker.proceed() : blocker.reset()));
  }, [blocker, message]);
  return null;
};
