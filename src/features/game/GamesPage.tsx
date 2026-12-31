import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { ToolHero } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { Link, useSearchParams } from 'react-router';
import { type IconType, BookOpen, ChevronRight, Folder as FolderIcon, Library, ListChecks } from '@/ui/icons';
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
import { GAMES, bestKey } from './PlayPage';
import { GameArt } from './GameArt';
import { Scene } from './scenes/Scenes';
import { useAuth } from '@/features/auth/AuthProvider';
import { YOUNG_TEXTS } from '@/features/home/youngTexts';
import { isYoung } from '@shared/grades';
import { played, shelves } from './shelf';
import { SHELF_TEXTS } from './shelfTexts';

const LARGE = 'text-[1.6rem] font-extrabold leading-tight tracking-tight';

const Row = ({ checked, onClick, icon: Icon, label, hint, role = 'radio' }: {
  checked: boolean; onClick: () => void; icon: IconType; label: string; hint: string; role?: 'radio' | 'checkbox';
}) => (
  <button type="button" role={role} aria-checked={checked} onClick={onClick}
    className="flex min-h-14 w-full items-center gap-3.5 py-2.5 text-start hover:text-link focus-visible:-outline-offset-2">
    <Icon className="size-6 shrink-0 text-link" aria-hidden="true" />
    <span className="min-w-0 flex-1">
      <span className="block truncate font-semibold" dir="auto">{label}</span>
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
    <div className="stagger mx-auto max-w-3xl space-y-10">
      <ToolHero tool="games" back={visitor ? { to: '/signin', label: t.nav.home } : { to: '/explore', label: t.nav.explore }} title={tg.title} subtitle={visitor ? tx.open : tg.subtitle} />

      {/* Always there, also for a student without a single lecture. */}
      <section className="space-y-3" aria-labelledby="front">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 id="front" className={cn('me-auto', LARGE)}>{before.length ? tx.again : young ? YOUNG_TEXTS[locale].startHere : tg.quick}</h2>
          {options && options.all > 0
            ? <button type="button" onClick={() => own.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })} className="min-h-11 font-semibold text-link hover:underline ">{tg.fromLectures}</button>
            : <p className="text-sm text-muted">{tg.needNothing}</p>}
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 max-[21.1875rem]:grid-cols-1 sm:gap-x-6">
          {front.map((g) => (
            <li key={g}>
              <Link to={`/play/${g}`} className="press group block">
                <span className="block aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] sm:aspect-[16/9]"><Scene game={g} /></span>
                <span className="mt-2.5 block text-lg font-extrabold leading-snug tracking-tight group-hover:text-link sm:text-xl">{tg[g].name}</span>
                <span className="mt-0.5 block text-sm text-muted">{g === before[0] && <strong className="font-semibold text-link">{tx.last}. </strong>}{tg[g].body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {rest.map(({ shelf, games }) => (
        <section key={shelf} className="space-y-3" aria-labelledby={`shelf-${shelf}`}>
          <h2 id={`shelf-${shelf}`} className="text-xl font-extrabold tracking-tight">{tx[shelf]}</h2>
          <ul className="cards sm:grid-cols-2">
            {games.map((g) => (
              <li key={g} className="border-b-[1.5px] border-line">
                <Link to={`/play/${g}`} className="group flex min-h-20 items-center gap-4 py-3 max-[22.4375rem]:gap-3">
                  <span className="block aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl max-[22.4375rem]:w-16 sm:w-28"><Scene game={g} still /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-snug group-hover:text-link">{tg[g].name}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-muted">{tg[g].body}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted rtl:rotate-180" aria-hidden="true" />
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
        <div ref={own} className="scroll-mt-20 space-y-6 border-t-[1.5px] border-line pt-5">
          <h2 className={LARGE}>{tg.fromLectures}</h2>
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
              <div role="group" aria-label={tg.pickLectures} className="divide-y divide-line border-t border-line ps-9">
                {options.lectures.map(({ l, n }) => (
                  <Row key={l.id} role="checkbox" checked={picked.has(l.id)} onClick={() => toggle(l.id)} icon={BookOpen} label={title(l)} hint={tg.questions(n)} />
                ))}
              </div>
            )}
          </ListSection>

          <section aria-label={tg.play} className="space-y-2">
            {!chosen && <p className="px-1 text-sm font-medium text-muted" role="status">{tg.chooseFirst}</p>}
            {chosen && selectedCount === 0 && <Alert>{tg.notEnough}</Alert>}
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
              {(['dive', ...GAMES] as const).map((g) => {
                const best = Number(storage.get(g === 'dive' ? 'bw.dive.best' : bestKey(g))) || 0;
                const ready = chosen && selectedCount > 0;
                const body = (
                  <>
                    <GameArt game={g} className={cn('w-full rounded-[var(--radius-card)]', g === 'dive' ? 'h-36 sm:h-44' : 'h-32')} />
                    <span className="mt-2.5 block text-lg font-extrabold leading-snug tracking-tight group-hover:text-link sm:text-xl">{tg[g].name}</span>
                    <span className="mt-0.5 block text-sm text-muted">{tg[g].body}</span>
                    {best > 0 && <span className="mt-1 block text-sm font-semibold">{g === 'dive' ? tg.dive.best(best) : tg.best(best)}</span>}
                  </>
                );
                const cls = cn('block', g === 'dive' && 'sm:col-span-2');
                return ready
                  ? <Link key={g} to={`/play/${g}?${query}`} className={cn(cls, 'press group')}>{body}</Link>
                  : <div key={g} className={cn(cls, 'opacity-50')} aria-disabled="true">{body}</div>;
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold tracking-tight">{tg.glide.name} · {tg.rush.name}</h2>
            <ol className="space-y-2">
              {tg.how.map((h, i) => <li key={i} className="flex gap-3"><span className="w-5 shrink-0 font-extrabold text-link" aria-hidden="true">{i + 1}</span><span>{h}</span></li>)}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
