import { lazy, Suspense } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { ProgressProvider } from '@/features/learn/ProgressProvider';
import { AppShell } from './AppShell';
import { BootScreen } from './BootScreen';

const VisitorShell = lazy(() => import('./VisitorShell'));

/** A student gets the whole app around the page, somebody without an account only the page. */
export const Frame = () => (useAuth().user
  ? <ProgressProvider><AppShell /></ProgressProvider>
  : <Suspense fallback={<BootScreen />}><VisitorShell /></Suspense>);
