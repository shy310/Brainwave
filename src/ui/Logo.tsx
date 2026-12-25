import { cn } from '@/lib/cn';

/** Wave as a sign: the drop with his curl and his spark. In code, so it needs no download. */
export const Drop = ({ className }: { className?: string }) => (
  <svg viewBox="-58 -128 122 136" aria-hidden="true" className={cn('shrink-0', className)}>
    <path fill="#003ef0" d="M0 0C-28 0-50-22-50-50-50-82-17-106 13-113.5 23-116 30-119 35-118.4 38.5-117.6 38-113.5 35-110.5 28-104 25-98 30.5-93 39-86 50-73 50-49 50-21 27 0 0 0Z" />
    <path fill="#007efd" d="M-49-38C-34-10 30-14 49-62 47-78 38-86 30.5-93 25-98 28-104 35-110.5 38-113.5 38.5-117.6 35-118.4 30-119 23-116 13-113.5-17-106-50-82-50-50-50-46-50-42-49-38Z" />
    <path fill="#febf46" d="M50-113 62-101 50-89 38-101Z" stroke="#febf46" strokeWidth="5" strokeLinejoin="round" />
  </svg>
);

/** The sign and the name, as in the menu. */
export const Logo = ({ className }: { className?: string }) => (
  <span className={cn('inline-flex shrink-0 items-center gap-2', className)} dir="ltr">
    <Drop className="h-8 w-7" /><span className="text-lg font-extrabold tracking-tight">BrainWave</span>
  </span>
);
