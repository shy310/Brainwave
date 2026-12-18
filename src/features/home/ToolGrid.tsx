import { Link } from 'react-router';
import { Upload } from '@/ui/icons';
import { useT } from '@/i18n';
import { ToolArt } from '@/ui/ToolArt';
import { TOOL_META, type Tool } from '@/ui/tools';

/** Each big card's colour: Sunshine, Signature Blue, white and pale blue, so the row reads as four bubbles. */
const BUBBLE = [
  'bg-accent-300 text-brand-950 dark:bg-accent-400',
  'bg-brand-600 text-white',
  'bg-surface text-fg ring-1 ring-line/70',
  'bg-brand-100 text-brand-950 dark:bg-brand-800 dark:text-white',
];

/**
 * Home's launcher: the four things you do most as big colour bubbles with
 * their illustrated icons (record, review, ask, listen), then everything else
 * as a row of chips. Each label says exactly where it goes.
 */
export const ToolGrid = () => {
  const t = useT();
  const tq = t.home.quick;
  const featured: { to: string; label: string; tool: Tool }[] = [
    { to: '/lectures/new', label: t.home.record, tool: 'lectures' },
    { to: '/lectures/review', label: tq.review, tool: 'review' },
    { to: '/tutor', label: tq.tutor, tool: 'tutor' },
    { to: '/podcasts', label: t.shell.make.podcast.title, tool: 'podcasts' },
  ];
  const items = [
    { to: '/lectures/new?tab=upload', label: tq.upload, icon: Upload },
    { to: '/videos', label: t.shell.make.video.title, icon: TOOL_META.videos.icon },
    { to: '/exams', label: tq.exams, icon: TOOL_META.exams.icon },
    { to: '/play', label: tq.games, icon: TOOL_META.games.icon },
    { to: '/groups', label: tq.groups, icon: TOOL_META.groups.icon },
    { to: '/grader', label: tq.grade, icon: TOOL_META.grader.icon },
  ];
  return (
    <nav aria-labelledby="quick-title" className="space-y-4">
      <h2 id="quick-title" className="font-display text-2xl font-bold">{tq.title}</h2>
      <ul className="stagger grid grid-cols-2 gap-3 sm:grid-cols-4">
        {featured.map((it, i) => (
          <li key={it.to} className="min-w-0">
            <Link to={it.to} className={`group flex h-full min-h-36 flex-col justify-between gap-3 rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-soft)] transition-transform duration-200 ease-[var(--ease-out)] active:scale-[0.97] ${BUBBLE[i]}`}>
              <ToolArt tool={it.tool} size={60} className="-ms-1 -mt-1" />
              <span className="font-display text-lg font-bold leading-tight">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-2">
        {items.map((it) => (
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
