import type { LectureSource } from '@shared/lectures';
import { cn } from '@/lib/cn';

/** Small colours of their own for the student's subjects (their folders). They stand next to Wave's blue, and only on covers and labels. */
const TONES = [['#6d5ce8', '#4a3bc0', '#d9d4ff'], ['#1a9be8', '#0b6fc0', '#c9eaff'], ['#e0589a', '#b23374', '#ffd6e8']] as const;
/** What is in no folder is Wave's own blue. */
export const PLAIN = ['#0064e6', '#16397d', '#cfe4ff'] as const;
export const folderTone = (folders: { id: string }[], id: string | null | undefined) => { const i = folders.findIndex((f) => f.id === id); return i < 0 ? PLAIN : TONES[i % TONES.length]; };
export type Tone = ReturnType<typeof folderTone>;

export type ThingKind = 'recording' | 'video' | 'document' | 'folder';
export const KIND: Record<LectureSource, ThingKind> = { record: 'recording', upload: 'recording', youtube: 'video', text: 'document', pdf: 'document', document: 'document', image: 'document' };

/** Everything looks like what it is: a sound, a film, a page, a folder. Decorative, the kind is also written out. */
export const Thumb = ({ kind, tone = PLAIN, className }: { kind: ThingKind; tone?: Tone; className?: string }) => {
  const [c, d, l] = tone;
  return (
    <svg className={cn('h-11 w-[3.65rem] shrink-0', className)} viewBox="0 0 64 48" aria-hidden="true">
      {kind === 'recording' && <><rect width="64" height="48" rx="8" fill={d} /><path stroke="#fff" strokeWidth="3.6" strokeLinecap="round" d="M11 21v6M18 15v18M25 19v10M32 9v30M39 16v16M46 12v24M53 21v6" /></>}
      {kind === 'video' && <><rect width="64" height="48" rx="8" fill={c} /><path fill="#fff" d="M26 12.5v18c0 1.6 1.7 2.6 3.1 1.8l14.6-9c1.3-.8 1.3-2.8 0-3.6l-14.6-9c-1.4-.8-3.1.2-3.1 1.8z" /><path stroke={l} strokeWidth="3" strokeLinecap="round" d="M8 41h48" /><path stroke="#fff" strokeWidth="3" strokeLinecap="round" d="M8 41h34" /></>}
      {kind === 'document' && <><path fill="#fff" stroke={c} strokeWidth="2.4" strokeLinejoin="round" d="M15 5a3 3 0 0 1 3-3h20l11 11v30a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z" /><path fill={l} stroke={c} strokeWidth="2.4" strokeLinejoin="round" d="M38 2v8a3 3 0 0 0 3 3h8z" /><path stroke={c} strokeWidth="2.8" strokeLinecap="round" d="M22 15h9M22 23h20M22 30h20M22 37h13" /></>}
      {kind === 'folder' && <><path fill={d} d="M4 11a5 5 0 0 1 5-5h14l6 6h26a5 5 0 0 1 5 5v8H4z" /><path fill="#fff" d="M12 15h40v14H12z" /><path fill={c} d="M4 20h56v20a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /></>}
    </svg>
  );
};
export const LectureThumb = ({ source, tone, className }: { source: LectureSource; tone?: Tone; className?: string }) => <Thumb kind={KIND[source] ?? 'document'} tone={tone} className={className} />;
