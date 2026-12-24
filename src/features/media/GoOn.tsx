import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Check, Play } from '@/ui/icons';
import type { MediaKind } from '@shared/media';
import { Cover } from './Cover';
import { GO_ON_TEXTS, minutesLeft } from './goOnTexts';
import { isOpen, went, type Went } from './place';

/** How far it is, as a thin line. The words beside it say the same. */
const Bar = ({ part, className }: { part: number; className?: string }) => (
  <span className={cn('block h-1.5 overflow-hidden rounded-full', className)} aria-hidden="true">
    <span className="block h-full origin-left rounded-full bg-accent-400 rtl:origin-right" style={{ transform: `scaleX(${Math.min(1, Math.max(0.03, part))})` }} />
  </span>
);

/** The one that was stopped last, above everything else on the page. */
export const GoOnCard = ({ kind, item, to }: { kind: MediaKind; item: { id: string; title: string; went: Went }; to: string }) => {
  const { locale } = useI18n();
  const tx = GO_ON_TEXTS[locale];
  return (
    <Link to={to} data-testid="go-on" className="pressable group mx-auto flex max-w-3xl items-center gap-4 rounded-[var(--radius-card)] bg-surface p-3 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)] sm:p-4">
      <Cover kind={kind} seed={item.id} plain className={cn('shrink-0 rounded-2xl', kind === 'video' ? 'w-24 sm:w-36' : 'w-16 sm:w-20')} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-brand-700 dark:text-brand-300">{tx.title}</span>
        <span className="line-clamp-2 font-display text-lg font-bold leading-snug [overflow-wrap:anywhere]" dir="auto">{item.title}</span>
        {item.went.chapter && <span className="block truncate text-sm text-muted"><bdi>{item.went.chapter}</bdi></span>}
        <span className="block text-sm text-muted">{tx.left(minutesLeft(item.went.leftMs))}</span>
        <Bar part={item.went.part} className="mt-2 bg-surface-2" />
      </span>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-400 text-brand-950 max-[22rem]:hidden" aria-hidden="true"><Play className="size-5 rtl:-scale-x-100" weight="fill" /></span>
    </Link>
  );
};

/** Under a saved one: how much is left, or that it is finished. Nothing when it was never begun. */
export const HowFar = ({ kind, id }: { kind: MediaKind; id: string }) => {
  const { locale } = useI18n();
  const tx = GO_ON_TEXTS[locale], w = went.get(id);
  if (!w) return null;
  if (w.done) return <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><Check className="size-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />{kind === 'video' ? tx.watched : tx.heard}</p>;
  return isOpen(w) ? <><Bar part={w.part} className="mt-2 bg-line" /><p className="mt-1 text-sm text-muted">{tx.left(minutesLeft(w.leftMs))}</p></> : null;
};
