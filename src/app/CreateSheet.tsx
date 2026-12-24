import { Link } from 'react-router';
import { Clapperboard, FileText, Headphones, Languages, MessageCircle, Mic, MonitorPlay, Search, Upload, type IconType } from '@/ui/icons';
import { useT } from '@/i18n';
import { Sheet } from '@/ui/Sheet';
import { KeyTile } from '@/ui/KeyTile';
import { TOOL_META, type Tool } from '@/ui/tools';
import { ToolArt } from '@/ui/ToolArt';
import { HELP_NAV, STUDY_NAV } from './nav';

type MakeId = 'record' | 'upload' | 'youtube' | 'document' | 'video' | 'podcast' | 'words' | 'tutor';

/** Everything you can start from the "+" button, and where it goes. All existing pages. */
const MAKE: { id: MakeId; to: string; icon: IconType; tint: string; art?: Tool }[] = [
  { id: 'record', to: '/lectures/new', icon: Mic, tint: 'from-brand-400 to-brand-700', art: 'lectures' },
  { id: 'upload', to: '/lectures/new?tab=upload', icon: Upload, tint: 'from-violet-400 to-violet-700' },
  { id: 'youtube', to: '/lectures/new?tab=youtube', icon: MonitorPlay, tint: 'from-coral-400 to-coral-600' },
  { id: 'document', to: '/lectures/new?tab=pdf', icon: FileText, tint: 'from-emerald-400 to-emerald-600' },
  { id: 'video', to: '/videos', icon: Clapperboard, tint: TOOL_META.videos.tile, art: 'videos' },
  { id: 'podcast', to: '/podcasts', icon: Headphones, tint: TOOL_META.podcasts.tile, art: 'podcasts' },
  { id: 'words', to: '/words?new=1', icon: Languages, tint: TOOL_META.words.tile },
  { id: 'tutor', to: '/tutor', icon: MessageCircle, tint: TOOL_META.tutor.tile },
];

/**
 * "+": one sheet with every way to make something new. Recording comes first
 * and spans the row; the rest are keycap tiles that settle in one after another.
 */
export const CreateSheet = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const t = useT();
  const tm = t.shell.make;
  return (
    <Sheet open={open} onClose={onClose} title={t.shell.createTitle} className="sm:max-w-lg">
      <ul className="create-grid grid grid-cols-2 gap-2.5 pt-1">
        {MAKE.map((m) => (
          <li key={m.id} className={m.id === 'record' || m.id === 'tutor' ? 'col-span-2' : undefined}>
            <Link to={m.to} onClick={onClose}
              className={`group flex h-full items-center gap-3 rounded-[1.5rem] p-3 transition-[transform,background-color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] ${m.id === 'record' ? 'bg-accent-300 text-brand-950 dark:bg-accent-400' : 'bg-surface-2 hover:bg-brand-100 dark:hover:bg-brand-800'}`}>
              {m.art ? <ToolArt tool={m.art} size={m.id === 'record' ? 56 : 48} /> : <KeyTile icon={m.icon} tint={m.tint} size="md" />}
              <span className="min-w-0">
                <span className="block font-semibold leading-tight">{tm[m.id].title}</span>
                <span className={`mt-0.5 block text-xs ${m.id === 'record' ? 'text-brand-950/75' : 'text-muted'}`}>{tm[m.id].body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Sheet>
  );
};

/** The grid button: every study and help tool, as a grid of icons. */
export const StudySheet = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} title={t.shell.studyTitle}>
      <Link to="/search" onClick={onClose} aria-keyshortcuts="Control+K Meta+K" className="mb-4 flex min-h-12 items-center gap-3 rounded-full bg-surface-2 px-4 text-muted transition-colors hover:bg-brand-100 dark:hover:bg-brand-800">
        <Search className="size-5 shrink-0" aria-hidden="true" />{t.shell.findAnything}
        <kbd aria-hidden="true" dir="ltr" className="ms-auto rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-xs max-lg:hidden">{/Mac/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K'}</kbd>
      </Link>
      {[[t.shell.sections.study, STUDY_NAV], [t.shell.sections.help, HELP_NAV.filter((x) => x.to !== '/search')]].map(([heading, items]) => (
        <section key={heading as string} className="pb-4">
          <h3 className="mb-2 text-sm font-semibold text-muted">{heading as string}</h3>
          <ul className="create-grid grid grid-cols-3 gap-2">
            {(items as typeof STUDY_NAV).map((it) => {
              return (
                <li key={it.to}>
                  <Link to={it.to} onClick={onClose}
                    className="group flex h-full flex-col items-center gap-2 rounded-2xl p-2.5 text-center text-xs font-semibold leading-tight transition-colors hover:bg-surface-2">
                    <ToolArt tool={it.tool} size={56} />
                    {it.label(t)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </Sheet>
  );
};
