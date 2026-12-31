import { useState } from 'react';
import { Link } from 'react-router';
import { Clapperboard, FileText, Headphones, Languages, MessageCircle, Mic, MonitorPlay, Search, Upload, type IconType } from '@/ui/icons';
import { useT } from '@/i18n';
import { Sheet } from '@/ui/Sheet';
import { TOOL_META } from '@/ui/tools';
import { cn } from '@/lib/cn';
import { useAuth } from '@/features/auth/AuthProvider';
import { HELP_NAV, STUDY_NAV, type NavItem } from './nav';

type MakeId = 'record' | 'upload' | 'youtube' | 'document' | 'video' | 'podcast' | 'words' | 'tutor';

/** Everything you can start from "New", and where it goes. What brings material in comes first. */
const MAKE: { id: MakeId; to: string; icon: IconType }[] = [
  { id: 'record', to: '/lectures/new', icon: Mic },
  { id: 'upload', to: '/lectures/new?tab=upload', icon: Upload },
  { id: 'youtube', to: '/lectures/new?tab=youtube', icon: MonitorPlay },
  { id: 'document', to: '/lectures/new?tab=pdf', icon: FileText },
  { id: 'video', to: '/videos', icon: Clapperboard },
  { id: 'podcast', to: '/podcasts', icon: Headphones },
  { id: 'words', to: '/words?new=1', icon: Languages },
  { id: 'tutor', to: '/tutor', icon: MessageCircle },
];

/** "New": one window with every way to make something. Recording is the big one, the rest are lines. */
export const CreateSheet = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const t = useT();
  const tm = t.shell.make;
  return (
    <Sheet open={open} onClose={onClose} title={t.shell.createTitle} className="sm:max-w-lg">
      <ul>
        {MAKE.map(({ id, to, icon: Icon }, i) => (
          <li key={id} className={i > 1 ? 'border-t-[1.5px] border-line' : i ? 'mt-1' : undefined}>
            <Link to={to} onClick={onClose}
              className={cn('flex min-h-14 items-center gap-4 rounded-xl py-2', i ? '-mx-2 px-2 hover:bg-surface-2' : 'press bg-brand-600 px-4 text-white hover:bg-brand-700')}>
              <Icon className={cn('size-6 shrink-0', i > 0 && 'text-link')} weight="bold" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-semibold leading-tight">{tm[id].title}</span>
                <span className={cn('mt-0.5 block text-sm', i ? 'text-muted' : 'text-white/85')}>{tm[id].body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Sheet>
  );
};

/** One short study tip at a time, below the tools. */
const StudyTip = () => {
  const tb = useT().buddy;
  const [tip, setTip] = useState(() => Math.floor(Math.random() * tb.tips.length));
  return (
    <section className="border-t-[1.5px] border-line pb-1 pt-4">
      <h3 className="mb-1 text-sm font-semibold text-muted">{tb.tipTitle}</h3>
      <p aria-live="polite" className="font-semibold leading-snug">{tb.tips[tip]}</p>
      <button type="button" onClick={() => setTip((i) => (i + 1) % tb.tips.length)} className="-mx-2 mt-1 min-h-11 rounded-xl px-2 text-[15px] font-semibold text-link hover:bg-surface-2">{tb.nextTip}</button>
    </section>
  );
};

/** "Study tools": every tool there is, with a way to find anything on top. */
export const StudySheet = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const t = useT();
  const { child } = useAuth();
  const sections: [string, NavItem[]][] = [[t.shell.sections.study, STUDY_NAV.filter((x) => !child || x.to !== '/groups')], [t.shell.sections.help, HELP_NAV.filter((x) => x.to !== '/search')]];
  return (
    <Sheet open={open} onClose={onClose} title={t.shell.studyTitle} className="sm:max-w-lg">
      <Link to="/search" onClick={onClose} aria-keyshortcuts="Control+K Meta+K" className="mb-5 flex min-h-12 items-center gap-3 rounded-xl border-2 border-line px-4 text-muted hover:border-brand-300">
        <Search className="size-5 shrink-0" aria-hidden="true" />{t.shell.findAnything}
        <kbd aria-hidden="true" dir="ltr" className="ms-auto rounded-md bg-surface-2 px-1.5 py-0.5 font-sans text-xs max-lg:hidden">{/Mac/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K'}</kbd>
      </Link>
      {sections.map(([heading, items]) => (
        <section key={heading} className="pb-4">
          <h3 className="mb-1 text-sm font-semibold text-muted">{heading}</h3>
          <ul className="grid grid-cols-2 gap-x-4">
            {items.map((it) => {
              const Icon = TOOL_META[it.tool].icon;
              return (
                <li key={it.to}>
                  <Link to={it.to} onClick={onClose} className="-mx-2 flex min-h-12 items-center gap-3 rounded-xl px-2 py-1.5 font-semibold leading-tight hover:bg-surface-2">
                    <Icon className="size-6 shrink-0 text-link" weight="bold" aria-hidden="true" />{it.label(t)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <StudyTip />
    </Sheet>
  );
};
