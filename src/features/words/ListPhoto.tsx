import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { reducedMotion } from '@/ui/motion';
import type { WordTexts } from './wordTexts';

/** The photo stays in sight while the words are compared with it: on a phone it sticks to the top, on a wider screen it stands beside the list. */
export const ListPhoto = ({ tx, urls, at, className }: {
  tx: WordTexts; urls: string[]; /** How far down the list the student is (0 to 1): the photo goes along. */ at?: number; className?: string;
}) => {
  const [big, setBig] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const v = view.current;
    if (v && at !== undefined) v.scrollTo({ top: at * v.scrollHeight - v.clientHeight / 2, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [at, big]);
  return (
    <div className={cn('relative overflow-hidden rounded-2xl bg-surface-2 ring-1 ring-line', className)}>
      <div ref={view} dir="ltr" tabIndex={0} role="group" aria-label={tx.photoOf} className="size-full overflow-auto overscroll-contain rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600">
        {urls.map((u) => <img key={u} src={u} alt="" className={cn('block h-auto max-w-none', big ? 'w-[220%]' : 'w-full')} />)}
      </div>
      <div className="absolute bottom-2 end-2"><Button size="icon" variant="secondary" aria-label={big ? tx.smaller : tx.bigger} onClick={() => setBig(!big)}>
        {big ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
      </Button></div>
    </div>
  );
};
