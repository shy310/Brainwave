import type { ReactNode } from 'react';
import type { IconType } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { Mascot, WaveScene, type Mood, type Scene } from './Mascot';

/**
 * A friendly empty state: Wave (curious by default), what's missing, and
 * (optionally) how to fill it. The icon, when given, sits on Wave's badge so
 * the page's subject is still clear at a glance. A `scene` shows Wave with a
 * prop instead (public/brand/scenes), e.g. the magnifier for no results.
 */
export const EmptyState = ({ icon: Icon, mood = 'curious', scene, title, body, action, className }: {
  icon?: IconType; mood?: Mood; scene?: Scene; title?: string; body: ReactNode; action?: ReactNode; className?: string;
}) => (
  <div className={cn('flex flex-col items-center gap-3 rounded-[var(--radius-field)] bg-surface px-6 py-9 text-center shadow-[var(--shadow-soft)] ring-1 ring-line/70', className)}>
    {scene ? <WaveScene scene={scene} size={136} /> : <span className="relative">
      <Mascot mood={mood} size={96} />
      {Icon && (
        <span className="absolute -bottom-1 -end-1 flex size-8 items-center justify-center rounded-full bg-accent-400 text-brand-950 ring-4 ring-surface">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      )}
    </span>}
    {title && <p className="font-display text-xl font-bold">{title}</p>}
    <p className="max-w-sm text-sm [overflow-wrap:anywhere] text-muted">{body}</p>
    {action}
  </div>
);
