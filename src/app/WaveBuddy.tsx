import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useT } from '@/i18n';
import { LiveWave, type Expression } from '@/ui/LiveWave';
import { useJobs, useWaveWork } from '@/lib/jobs';
import type { WaveProp } from '@/ui/waveProps';
import { NAV, activeItem } from './nav';
import { JobsCard } from './JobsTray';

type Place = 'home' | 'learn' | 'lectures' | 'videos' | 'podcasts' | 'other';
const FACE: Record<Place, Expression> = { home: 'wink', learn: 'starry', lectures: 'neutral', videos: 'surprised', podcasts: 'love', other: 'happy' };
/** What Wave picks up now and then on its own in each place. */
const HOBBY: Partial<Record<Place, WaveProp>> = { learn: 'book', lectures: 'magnifier', podcasts: 'headphones' };

/**
 * Wave's corner, on wide screens only: Wave stands at the side of every page,
 * says something about where you are, reacts when you poke it, and keeps a
 * study tip handy. On Home, Wave is already big in the middle, so the corner keeps only the tip.
 * While AI work runs in the background (a YouTube lecture, notes…), Wave does it: it takes out a book,
 * a magnifier or headphones, says what it's doing, and holds up the result when it's ready; the list sits below.
 * Decoration and fun; nothing here is needed to use the app.
 */
export const WaveBuddy = () => {
  const t = useT();
  const tb = t.buddy;
  const { pathname } = useLocation();
  const item = activeItem(NAV, pathname);
  const place: Place = item ? (item.tool as Place) : 'other';
  const [poke, setPoke] = useState<number | null>(null);
  const [tip, setTip] = useState(() => Math.floor(Math.random() * tb.tips.length));
  const jobs = useJobs();
  const work = useWaveWork();
  const running = jobs.find((j) => j.state === 'running');
  const ready = jobs.find((j) => j.state === 'done');

  // A new place: Wave says something new.
  useEffect(() => setPoke(null), [place]);
  useEffect(() => {
    if (poke === null) return;
    const id = setTimeout(() => setPoke(null), 4000);
    return () => clearTimeout(id);
  }, [poke]);

  const said = running ? t.jobs.doing[running.kind] : ready ? `${t.jobs.ready}: ${ready.title}`
    : poke === null ? tb.say[place] : tb.pokes[poke % tb.pokes.length];

  return (
    <aside aria-label={tb.title} className="fixed end-6 top-20 z-20 hidden w-72 xl:block print:hidden">
      {place !== 'home' && <div className="relative mb-4 rounded-[2rem] bg-surface px-5 pb-4 pt-5 shadow-[var(--shadow-soft)] ring-1 ring-line/60">
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <span className="absolute -end-10 -top-10 size-36 rounded-full bg-brand-500/8" />
        </span>
        <p key={said} aria-live="polite"
          className="relative animate-pop-in rounded-2xl rounded-ee-sm bg-surface-2 px-4 py-3 text-[15px] font-semibold leading-snug text-fg">
          {said}
        </p>
        <button type="button" aria-label={tb.poke} onClick={() => setPoke((p) => (p ?? -1) + 1)}
          className="relative mx-auto mt-2 block rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600">
          <LiveWave key={place} expression={FACE[place]} doing={work} hobby={HOBBY[place]} size={150} follow interactive className="mascot-live relative z-[1]" />
        </button>
      </div>}
      {/* What's being made in the background, under Wave, so you can open it from anywhere. */}
      {jobs.length > 0 && <JobsCard jobs={jobs} />}
      <div className="rounded-[1.75rem] bg-brand-900 p-5 text-white shadow-[var(--shadow-soft)] dark:bg-brand-800">
        <p className="text-xs font-extrabold uppercase tracking-wider text-accent-300">{tb.tipTitle}</p>
        <p key={tip} className="mt-1.5 animate-fade-in font-semibold leading-snug">{tb.tips[tip]}</p>
        <button type="button" onClick={() => setTip((i) => (i + 1) % tb.tips.length)}
          className="mt-3 rounded-full bg-white/12 px-3.5 py-1.5 text-sm font-bold text-white transition-colors duration-200 hover:bg-white/20">
          {tb.nextTip}
        </button>
      </div>
    </aside>
  );
};
