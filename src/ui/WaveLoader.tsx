import { cn } from '@/lib/cn';

/** A sine path from x=0 to `width`, `waves` full periods, around y=`mid`. */
const sinePath = (width: number, waves: number, amp: number, mid: number) => {
  const step = width / (waves * 2);
  let d = `M0 ${mid}`;
  for (let i = 0; i < waves * 2; i++) d += ` q${step / 2} ${i % 2 ? amp * 2 : -amp * 2} ${step} 0`;
  return d;
};

/** A small loader: a brainwave travelling along. Use where something is being prepared. */
export const WaveLoader = ({ className, label }: { className?: string; label?: string }) => (
  <span role={label ? 'status' : undefined} aria-label={label} className={cn('inline-block h-4 w-12 overflow-hidden text-link', className)}>
    <svg viewBox="0 0 96 16" className="wave-loader h-full w-[200%]" aria-hidden="true">
      <path d={sinePath(96, 4, 5, 8)} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
    </svg>
  </span>
);

/** A page or section that is still loading: the brainwave travels beside the words. */
export const Loading = ({ label, className }: { label: string; className?: string }) => (
  <p role="status" className={cn('flex items-center gap-3 py-2 font-medium text-muted', className)}>
    <WaveLoader />{label}
  </p>
);
