import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { ToolHero } from '@/ui/PageHeader';
import { Loading } from '@/ui/Wave';
import { Link, useSearchParams } from 'react-router';
import { BookOpen, CarFront, ChevronRight, Folder as FolderIcon, Library, ListChecks, Send, Waves } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { ExampleLectureButton } from '@/features/lectures/ExampleLecture';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { Alert } from '@/ui/Alert';
import { ListSection } from '@/ui/List';
import { DrawCheck } from '@/ui/Feedback';
import { reducedMotion } from '@/ui/motion';
import { lectureTitle } from '@/features/lectures/title';
import { lectureRepo, type StudyLecture } from '@/features/lectures/repo';
import { folderRepo, type Folder } from '@/features/lectures/folders';
import { buildGame } from './game';
import { GAMES, bestKey, type GameId } from './PlayPage';
import { GameArt } from './GameArt';
import { useAuth } from '@/features/auth/AuthProvider';
import { YOUNG_TEXTS } from '@/features/home/youngTexts';
import { isYoung } from '@shared/grades';
import { played, shelves } from './shelf';
import { SHELF_TEXTS } from './shelfTexts';

const LOOK: Record<GameId | 'dive', { icon: typeof Send; tile: string }> = {
  dive: { icon: Waves, tile: 'from-brand-600 to-brand-900' },
  glide: { icon: Send, tile: 'from-sky-400 to-brand-600' },
  rush: { icon: CarFront, tile: 'from-coral-400 to-coral-600' },
};

const Row = ({ checked, onClick, icon: Icon, label, hint, role = 'radio' }: {
  checked: boolean; onClick: () => void; icon: typeof Send; label: string; hint: string; role?: 'radio' | 'checkbox';
}) => (
  <button type="button" role={role} aria-checked={checked} onClick={onClick}
    className="pressable flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-start hover:bg-surface-2 focus-visible:-outline-offset-2">
    <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-brand-500/10 text-brand-700 dark:text-brand-300">
      <Icon className="size-[18px]" aria-hidden="true" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block truncate font-medium" dir="auto">{label}</span>
      <span className="block text-sm text-muted">{hint}</span>
    </span>
    <span className={cn('flex size-6 shrink-0 items-center justify-center border-2 transition-colors',
      role === 'radio' ? 'rounded-full' : 'rounded-md',
      checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-line')} aria-hidden="true">
      {checked && <DrawCheck className="size-3.5" />}
    </span>
  </button>
);

/**
 * The arcade. The questions come from all lectures, or from a folder or
 * hand-picked lectures; then pick a game.
 */
export default function GamesPage() {
  const { t, locale } = useI18n();
  const { profile, user } = useAuth();
  /** Without an account there are no lectures to play with. */
  const visitor = !user;
  const young = isYoung(profile?.grade);
  // As it was when the page opened, so nothing changes places under a finger.
  const [before] = useState(played.get);
  const { front, rest } = shelves(profile?.grade, before);
  const tx = SHELF_TEXTS[locale];
  const tg = t.game;
  const [params, setParams] = useSearchParams();
  const [pool, setPool] = useState<StudyLecture[] | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const own = useRef<HTMLDivElement>(null);
  const { failed, fail, attempt, retry } = useFailed();
  useEffect(() => {
    if (visitor) return;
    Promise.all([lectureRepo.studyMaterial('all'), folderRepo.list().catch(() => [])])
      .then(([p, f]) => { setPool(p); setFolders(f); })
      .catch(fail);
  }, [attempt, fail, visitor]);

  const title = useCallback((l: StudyLecture) => lectureTitle(l, t.lectures.untitled, locale), [t, locale]);
  const count = useCallback((ls: StudyLecture[]) => buildGame(ls, title, Math.random, 500).length, [title]);

  const picked = useMemo(() => new Set((params.get('lectures') ?? '').split(',').filter(Boolean)), [params]);
  const picking = params.has('lectures');
  // All lectures until you say otherwise, so every game can be played right away.
  const folder = params.get('folder') ?? (picking ? null : 'all');
  const chosen = folder !== null || (picking && picked.size > 0);

  const options = useMemo(() => {
    if (!pool) return null;
    return {
      all: count(pool),
      folders: folders.map((f) => ({ f, n: count(pool.filter((l) => l.folder_id === f.id)) })).filter((x) => x.n > 0),
      lectures: pool.map((l) => ({ l, n: count([l]) })).filter((x) => x.n > 0),
    };
  }, [pool, folders, count]);
  const selectedCount = useMemo(() => {
    if (!pool) return 0;
    if (folder) return folder === 'all' ? count(pool) : count(pool.filter((l) => l.folder_id === folder));
    return count(pool.filter((l) => picked.has(l.id)));
  }, [pool, folder, picked, count]);

  const set = (next: Record<string, string>) => setParams(next, { replace: true });
  const toggle = (id: string) => {
    const s = new Set(picked);
    if (s.has(id)) s.delete(id); else s.add(id);
    set({ lectures: [...s].join(',') });
  };
  const query = (folder ? new URLSearchParams({ folder }) : params).toString();

  return (
    <div className="stagger mx-auto max-w-2xl space-y-6">
      <ToolHero tool="games" back={{ to: visitor ? '/signin' : '/', label: t.nav.home }} title={tg.title} subtitle={visitor ? tx.open : tg.subtitle} />

      {/* Always there, also for a student without a single lecture. */}
      <section className="space-y-3" aria-labelledby="front">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 id="front" className="me-auto font-display text-xl font-bold">{before.length ? tx.again : young ? YOUNG_TEXTS[locale].startHere : tg.quick}</h2>
          {options && options.all > 0
            ? <button type="button" onClick={() => own.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })} className="min-h-11 font-semibold text-brand-700 hover:underline dark:text-brand-300">{tg.fromLectures}</button>
            : <p className="text-sm text-muted">{tg.needNothing}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3 max-[339px]:grid-cols-1 sm:gap-4">
          {front.map((g) => (
            <Link key={g} to={`/play/${g}`} className="pressable lift flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)] ring-1 ring-line/70 transition-shadow">
              <GameArt game={g} className="h-20 w-full bg-[#0b2559] sm:h-32" />
              <span className="flex-1 p-3 sm:p-4">
                {g === before[0] && <span className="mb-1 inline-block rounded-full bg-accent-200 px-2 py-0.5 text-xs font-semibold text-brand-950">{tx.last}</span>}
                <span className="block font-display text-lg font-bold leading-snug sm:text-xl">{tg[g].name}</span>
                <span className="mt-0.5 block text-sm text-muted">{tg[g].body}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {rest.map(({ shelf, games }) => (
        <section key={shelf} className="space-y-3" aria-labelledby={`shelf-${shelf}`}>
          <h2 id={`shelf-${shelf}`} className="font-display text-xl font-bold">{tx[shelf]}</h2>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
            {games.map((g) => (
              <li key={g} className="grid">
                <Link to={`/play/${g}`} className="pressable flex min-h-20 items-center gap-3 rounded-2xl bg-surface p-2.5 shadow-[var(--shadow-soft)] ring-1 ring-line/70 hover:bg-surface-2">
                  <GameArt game={g} className="h-[3.75rem] w-24 shrink-0 rounded-xl bg-[#0b2559]" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-bold leading-snug">{tg[g].name}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-muted">{tg[g].body}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {failed && !options && <NoConnection onRetry={retry} />}
      {!options && !failed && !visitor && <Loading label={t.common.loading} />}
      {options && options.all === 0 && (
        <Alert>
          <p>{tg.notEnough}</p>
          <div className="mt-3"><ExampleLectureButton onAdded={retry} /></div>
        </Alert>
      )}

      {options && options.all > 0 && (
        <div ref={own} className="scroll-mt-20 space-y-6">
          <h2 className="font-display text-xl font-bold">{tg.fromLectures}</h2>
          <ListSection title={tg.source}>
            <div role="radiogroup" aria-label={tg.source} className="divide-y divide-line">
              <Row checked={folder === 'all'} onClick={() => set({ folder: 'all' })} icon={Library} label={tg.allLectures} hint={tg.questions(options.all)} />
              {options.folders.map(({ f, n }) => (
                <Row key={f.id} checked={folder === f.id} onClick={() => set({ folder: f.id })} icon={FolderIcon} label={f.name} hint={tg.questions(n)} />
              ))}
              {options.lectures.length > 1 && (
                <Row checked={picking} onClick={() => set({ lectures: [...picked].join(',') })} icon={ListChecks} label={tg.pickLectures}
                  hint={picking && picked.size ? tg.questions(selectedCount) : tg.pickOne} />
              )}
            </div>
            {picking && (
              <div role="group" aria-label={tg.pickLectures} className="divide-y divide-line border-t border-line bg-surface-2/40 ps-4">
                {options.lectures.map(({ l, n }) => (
                  <Row key={l.id} role="checkbox" checked={picked.has(l.id)} onClick={() => toggle(l.id)} icon={BookOpen} label={title(l)} hint={tg.questions(n)} />
                ))}
              </div>
            )}
          </ListSection>

          <section aria-label={tg.play} className="space-y-2">
            {!chosen && <p className="px-1 text-sm font-medium text-muted" role="status">{tg.chooseFirst}</p>}
            {chosen && selectedCount === 0 && <Alert>{tg.notEnough}</Alert>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(['dive', ...GAMES] as const).map((g) => {
                const { icon: Icon, tile } = LOOK[g];
                const best = Number(storage.get(g === 'dive' ? 'bw.dive.best' : bestKey(g))) || 0;
                const ready = chosen && selectedCount > 0;
                const body = (
                  <>
                    <GameArt game={g} className={cn('w-full', g === 'dive' ? 'h-32 sm:h-36' : 'h-28 sm:h-32')} />
                    <span className="flex items-center gap-3 p-4">
                      <span className={`key-tile relative -mt-10 flex size-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-white ring-4 ring-surface ${tile}`}>
                        <Icon className="relative size-7" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-xl font-bold">{tg[g].name}</span>
                        <span className="block text-sm text-muted">{tg[g].body}</span>
                        {best > 0 && <span className="mt-1.5 inline-flex rounded-full bg-accent-200 px-2 py-0.5 text-xs font-semibold text-accent-600 dark:bg-accent-600/20 dark:text-accent-300">{g === 'dive' ? tg.dive.best(best) : tg.best(best)}</span>}
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
                    </span>
                  </>
                );
                const cls = cn('group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-soft)]', g === 'dive' && 'sm:col-span-2');
                return ready
                  ? <Link key={g} to={`/play/${g}?${query}`} className={cn(cls, 'pressable lift transition-shadow')}>{body}</Link>
                  : <div key={g} className={cn(cls, 'opacity-50 grayscale-[40%]')} aria-disabled="true">{body}</div>;
              })}
            </div>
          </section>

          <section className="space-y-2 rounded-[var(--radius-card)] border border-line bg-surface p-4 text-sm shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-base font-bold">{tg.glide.name} · {tg.rush.name}</h2>
            <ol className="space-y-2">
            {tg.how.map((h, i) => (
              <li key={i} className="flex gap-3"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-orange-50 font-display text-xs font-bold text-orange-700 dark:bg-orange-900/30 dark:text-orange-200" aria-hidden="true">{i + 1}</span><span className="pt-0.5">{h}</span></li>
            ))}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
