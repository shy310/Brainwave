import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './AuthProvider';
import { BootScreen } from '@/app/BootScreen';
import { NoConnection } from '@/ui/NoConnection';
import { rememberReturnTo, takeReturnTo } from './returnTo';
import { hasTried, openToVisitors } from './visitor';

/** On the way to another page: Wave waits with the student until its code is here. */
const Go = ({ to }: { to: string }) => <><BootScreen /><Navigate to={to} replace /></>;

/** Read once: the page asked for is forgotten as soon as it's read, and this can render again while it loads. */
const GoBack = () => {
  const [to] = useState(takeReturnTo);
  return <Go to={to} />;
};

/** Where somebody goes who tried something and now asks for a page that needs an account: more to try, or the form. */
const wayIn = (pathname: string) => (!hasTried() || pathname === '/' ? '/signin' : pathname === '/videos' || pathname === '/podcasts' ? '/signin#try' : '/signin#start');

/** Signed-in, onboarded students only, except for the few pages that are open to everyone. */
export const RequireAuth = () => {
  const { user, profile, loading, unreachable, retry } = useAuth();
  const location = useLocation();
  if (loading) return <BootScreen />;
  if (unreachable) return <NoConnection onRetry={retry} />;
  if (!user && openToVisitors(location.pathname, location.search)) return <Outlet />;
  if (!user) { rememberReturnTo(location.pathname + location.search); return <Go to={wayIn(location.pathname)} />; }
  if (!profile?.onboarded) { rememberReturnTo(location.pathname + location.search); return <Go to="/onboarding" />; }
  return <Outlet />;
};

/** Signed-in students who still need onboarding. */
export const RequireUser = () => {
  const { user, loading, unreachable, retry } = useAuth();
  if (loading) return <BootScreen />;
  if (unreachable) return <NoConnection onRetry={retry} />;
  if (!user) return <Go to="/signin" />;
  return <Outlet />;
};

/** Pages for signed-out visitors (sign-in). */
export const RequireGuest = () => {
  const { user, loading, unreachable, retry } = useAuth();
  if (loading) return <BootScreen />;
  if (unreachable) return <NoConnection onRetry={retry} />;
  if (user) return <GoBack />;
  return <Outlet />;
};
