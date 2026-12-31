import { Link } from 'react-router';
import { Clapperboard, FileText, Headphones, Languages, MessageCircle, Mic, MonitorPlay, Upload, type IconType } from '@/ui/icons';
import { useT } from '@/i18n';
import { Sheet } from '@/ui/Sheet';
import { cn } from '@/lib/cn';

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
