import { Link } from 'react-router';
import { Mic, Upload } from '@/ui/icons';
import { useT } from '@/i18n';
import { KeyTile } from '@/ui/KeyTile';
import { TOOL_META, type Tool } from '@/ui/tools';

/**
 * Home's launcher: the four things you do most as big cards
 * (record, review, ask, listen), then a row of keycaps for everything else.
 * Each label says exactly where it goes.
 */
export const ToolGrid = () => {
  const t = useT();
  const tq = t.home.quick;
  const meta = (tool: Tool) => ({ icon: TOOL_META[tool].icon, tint: TOOL_META[tool].tile });
  const featured = [
    { to: '/lectures/new', label: t.home.record, tool: 'lectures' as Tool, icon: Mic },
    { to: '/lectures/review', label: tq.review, tool: 'review' as Tool, icon: TOOL_META.review.icon },
    { to: '/tutor', label: tq.tutor, tool: 'tutor' as Tool, icon: TOOL_META.tutor.icon },
    { to: '/podcasts', label: t.shell.make.podcast.title, tool: 'podcasts' as Tool, icon: TOOL_META.podcasts.icon },
  ];
  const items = [
    { to: '/lectures/new?tab=upload', label: tq.upload, icon: Upload, tint: 'from-violet-400 to-violet-700' },
    { to: '/videos', label: t.shell.make.video.title, ...meta('videos') },
    { to: '/exams', label: tq.exams, ...meta('exams') },
    { to: '/play', label: tq.games, ...meta('games') },
    { to: '/groups', label: tq.groups, ...meta('groups') },
    { to: '/grader', label: tq.grade, ...meta('grader') },
  ];
  return (
    <nav aria-labelledby="quick-title" className="space-y-4">
      <h2 id="quick-title" className="font-display text-2xl font-bold">{tq.title}</h2>
      <ul className="stagger grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {featured.map((it) => (
          <li key={it.to} className="min-w-0">
            <Link to={it.to} className="group flex h-full flex-col gap-2 rounded-[1.75rem] border border-line bg-surface p-2.5 pb-4 shadow-[var(--shadow-soft)] pressable lift">
              <span className={`flex aspect-[5/4] items-center justify-center rounded-[1.25rem] ${TOOL_META[it.tool].soft}`}>
                <it.icon className="tool-icon size-12 sm:size-14" weight="duotone" aria-hidden="true" />
              </span>
              <span className="px-1.5 font-display text-[17px] font-bold leading-tight sm:text-lg">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-6">
        {items.map((it) => (
          <li key={it.to} className="min-w-0">
            <Link to={it.to} className="group flex flex-col items-center gap-2 rounded-2xl px-1 py-2 text-center text-[13px] font-semibold leading-tight transition-colors hover:bg-surface sm:text-sm">
              <KeyTile icon={it.icon} tint={it.tint} size="lg" />
              <span className="line-clamp-2">{it.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
