import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router';
import { useJobs, type JobKind } from '@/lib/jobs';
import { useOffline } from '@/lib/connection';
import { tellWave } from '@/wave/bus';
import { useWaveMode } from '@/wave/Here';

const WaveLayer = lazy(() => import('@/wave/WaveLayer').catch(() => ({ default: () => null })));
const PHONE = '(max-width: 1023px)';
const onPhone = (changed: () => void) => { const m = matchMedia(PHONE); m.addEventListener('change', changed); return () => m.removeEventListener('change', changed); };
/** What the thing he catches looks like. */
const KIND: Record<JobKind, 'page' | 'sound' | 'link'> = { youtube: 'link', video: 'page', podcast: 'page', notes: 'sound', quiz: 'page', cards: 'page' };

/** The one Wave of the whole app. He comes when the page has been drawn, so he never makes it slower, and hears here what belongs to no single page. */
export const Wave = () => {
  const { pathname } = useLocation(), mode = useWaveMode(), offline = useOffline(), jobs = useJobs();
  const small = useSyncExternalStore(onPhone, () => matchMedia(PHONE).matches);
  const [here, setHere] = useState(false);
  useEffect(() => {
    if ('requestIdleCallback' in window) { const id = window.requestIdleCallback(() => setHere(true), { timeout: 3000 }); return () => window.cancelIdleCallback(id); }
    const t = setTimeout(() => setHere(true), 1200); return () => clearTimeout(t);
  }, []);
  // Another page: he goes, unless that page (its effects come after this one) has something for him.
  useLayoutEffect(() => { tellWave({ is: 'reading' }); }, [pathname]);
  // Work that goes on anywhere: he catches it, works on it, and holds up what came out.
  const seen = useRef(new Map<string, string>());
  const quiet = () => !!document.querySelector('[data-wave~=card], [data-wave~=ask], [data-wave~=rec]');
  useEffect(() => {
    for (const j of jobs) {
      const was = seen.current.get(j.key); if (was === j.state) continue;
      seen.current.set(j.key, j.state); if (quiet()) continue;
      if (j.state === 'running') setTimeout(() => tellWave({ is: 'upload', kind: KIND[j.kind] }), 80);
      else if (j.state === 'done' && was) setTimeout(() => tellWave({ is: 'ready' }), 80);
      else if (j.state === 'error') tellWave({ is: 'reading' });
    }
  }, [jobs]);
  const since = jobs.find((j) => j.state === 'running')?.startedAt;
  useEffect(() => { if (!since) return; const t = setInterval(() => tellWave({ is: 'working', part: 1 - Math.exp(-(Date.now() - since) / 30_000) }), 1000); return () => clearInterval(t); }, [since]);
  const cut = useRef(false);
  useEffect(() => { if (offline) { cut.current = true; if (!quiet()) tellWave({ is: 'trouble' }); } else if (cut.current) { cut.current = false; tellWave({ is: 'solved' }); } }, [offline]);
  if (!here || mode === 'off' || pathname.startsWith('/design')) return null;
  return <Suspense fallback={null}><WaveLayer size={small ? 0.66 : 0.8} /></Suspense>;
};
