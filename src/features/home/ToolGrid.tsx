import { Link } from 'react-router';
import { Gamepad2 as Gamepad, Upload, type IconType } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { isYoung } from '@shared/grades';
import { cn } from '@/lib/cn';
import { LiveWave } from '@/ui/LiveWave';
import { ToolArt } from '@/ui/ToolArt';
import { TOOL_META, type Tool } from '@/ui/tools';
import { YOUNG_TEXTS } from './youngTexts';

interface Tile { to: string; label: string; tone: string; span?: string; art?: Tool; icon?: IconType }

/**
 * Home's playground: a bento of colour tiles. Playing a game is the biggest
 * (with Wave laughing in the corner), then the things you can make (record,
 * podcast, video), ask, review and upload; the rest are chips. Each label says
 * exactly where it goes. Up to grade 3 the topics and spelling words take the
 * place of recording and uploading, which move to the chips.
 */
export const ToolGrid = () => {
  const { t, locale } = useI18n();
  const { profile } = useAuth();
  const young = isYoung(profile?.grade), ty = YOUNG_TEXTS[locale];
  const tq = t.home.quick;
  const record = { to: '/lectures/new', label: t.home.record };
  const tiles: Tile[] = young ? [
    { to: '/learn', label: ty.topics, art: 'learn', tone: 'bg-brand-100 text-brand-950 dark:bg-brand-800 dark:text-white', span: 'col-span-2' },
    { to: '/videos', label: t.shell.make.video.title, art: 'videos', tone: 'bg-brand-900 text-white dark:bg-brand-800' },
    { to: '/podcasts', label: t.shell.make.podcast.title, art: 'podcasts', tone: 'bg-surface text-fg ring-1 ring-line/70' },
    { to: '/tutor', label: tq.tutor, icon: TOOL_META.tutor.icon, tone: 'bg-accent-400 text-brand-950' },
    { to: '/lectures/review', label: tq.review, art: 'review', tone: 'bg-surface text-fg ring-1 ring-line/70' },
    { to: '/words', label: ty.words, icon: TOOL_META.words.icon, tone: 'bg-surface-2 text-fg', span: 'col-span-2' },
  ] : [
    { ...record, art: 'lectures', tone: 'bg-brand-100 text-brand-950 dark:bg-brand-800 dark:text-white', span: 'col-span-2' },
    { to: '/podcasts', label: t.shell.make.podcast.title, art: 'podcasts', tone: 'bg-surface text-fg ring-1 ring-line/70' },
    { to: '/videos', label: t.shell.make.video.title, art: 'videos', tone: 'bg-brand-900 text-white dark:bg-brand-800' },
    { to: '/tutor', label: tq.tutor, icon: TOOL_META.tutor.icon, tone: 'bg-accent-400 text-brand-950' },
    { to: '/lectures/review', label: tq.review, art: 'review', tone: 'bg-surface text-fg ring-1 ring-line/70' },
    { to: '/lectures/new?tab=upload', label: tq.upload, icon: Upload, tone: 'bg-surface-2 text-fg', span: 'col-span-2' },
  ];
  const chips = young ? [
    { ...record, icon: TOOL_META.lectures.icon },
    { to: '/lectures/new?tab=upload', label: tq.upload, icon: Upload },
    { to: '/groups', label: tq.groups, icon: TOOL_META.groups.icon },
    { to: '/search', label: tq.search, icon: TOOL_META.search.icon },
  ] : [
    { to: '/exams', label: tq.exams, icon: TOOL_META.exams.icon },
    { to: '/groups', label: tq.groups, icon: TOOL_META.groups.icon },
    { to: '/grader', label: tq.grade, icon: TOOL_META.grader.icon },
    { to: '/search', label: tq.search, icon: TOOL_META.search.icon },
  ];
  return (
    <nav aria-labelledby="quick-title" className="space-y-4">
      <h2 id="quick-title" className="font-display text-2xl font-bold">{tq.title}</h2>
      <ul className="stagger grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {/* The big one: play. */}
        <li className="col-span-2 row-span-2 min-w-0">
          <Link to="/play" className="group relative flex h-full min-h-64 flex-col justify-end overflow-hidden rounded-[2rem] bg-brand-600 p-5 text-white shadow-[var(--shadow-lift)] transition-transform duration-200 ease-[var(--ease-out)] active:scale-[0.98] sm:p-6">
            <span aria-hidden="true" className="absolute -end-10 -top-10 size-48 rounded-full bg-white/15" />
            <span aria-hidden="true" className="tool-art absolute end-6 top-6 flex size-24 -rotate-12 items-center justify-center rounded-[1.75rem] bg-white text-brand-600 shadow-[0_6px_0_rgb(0_0_0/0.12)] sm:size-28">
              <Gamepad className="size-14 sm:size-16" weight="duotone" />
            </span>
            <LiveWave expression="laughing" size={64} className="absolute bottom-4 end-5 sm:size-20" />
            <span className="relative font-display text-3xl font-extrabold leading-none sm:text-4xl">{t.home.fun.playTitle}</span>
            <span className="relative mt-2 max-w-[70%] text-sm font-semibold text-white/90">{young ? ty.play : t.home.fun.playBody}</span>
          </Link>
        </li>
        {tiles.map((it) => (
          <li key={it.to} className={cn('min-w-0', it.span)}>
            <Link to={it.to} className={cn('group flex h-full min-h-32 gap-3 rounded-[1.75rem] p-4 max-[359px]:p-3 shadow-[var(--shadow-soft)] transition-transform duration-200 ease-[var(--ease-out)] active:scale-[0.97]', it.tone,
              it.span ? 'flex-row items-center' : 'flex-col justify-between')}>
              {it.art ? <ToolArt tool={it.art} size={it.span ? 64 : 52} className="-ms-1" />
                : it.icon && <it.icon className="tool-art size-12 shrink-0" weight="duotone" aria-hidden="true" />}
              <span className="font-display text-lg font-bold leading-tight max-[359px]:text-base sm:text-xl">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-2">
        {chips.map((it) => (
          <li key={it.to} className="min-w-0">
            <Link to={it.to} className="flex h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-bold ring-1 ring-line/70 transition-[transform,background-color] duration-150 ease-[var(--ease-out)] hover:bg-surface-2 active:scale-[0.96]">
              <it.icon className="size-5 shrink-0 text-brand-600 dark:text-brand-300" weight="duotone" aria-hidden="true" />
              <span className="truncate">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
