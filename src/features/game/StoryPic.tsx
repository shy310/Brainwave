import { cn } from '@/lib/cn';
import type { Pic, Tag } from '@shared/story';

const LOOK: Record<Tag, string> = {
  a: 'bg-accent-400 text-[#0b2559]',
  b: 'bg-[#8cc4ff] text-[#0b2559]',
  '?': 'border-2 border-dashed border-fg/60 bg-surface text-fg',
};
/** A number of the story, or its sign while the number is hidden: a yellow square, a blue circle. Told apart by shape too. */
export const TagSign = ({ tag, value, className }: { tag: Tag; value?: number; className?: string }) => (
  <span className={cn('inline-flex h-[1.35em] min-w-[1.35em] items-center justify-center px-[0.25em] align-middle font-bold leading-none tabular-nums', tag === 'b' ? 'rounded-full' : 'rounded-[0.3em]', LOOK[tag], className)}>
    {value ?? (tag === '?' ? '?' : '')}
  </span>
);

const Bar = ({ tag, value, share, className, sign = true }: { tag: Tag; value?: number; share: number; className?: string; sign?: boolean }) => (
  <span className={cn('flex h-9 min-w-0 shrink-0 items-center justify-center rounded-lg text-lg font-extrabold tracking-tight tabular-nums transition-[width] duration-500 motion-reduce:transition-none', LOOK[tag], className)} style={{ width: `${share * 100}%` }}>
    {!sign ? '' : value ?? (tag === '?' ? '?' : <span className={cn('size-3.5 border-2 border-[#0b2559]', tag === 'a' ? 'rounded-[3px]' : 'rounded-full')} />)}
  </span>
);

/** A part of the whole, never so small that its number has no room. */
const share = (x: number, whole: number) => Math.min(0.82, Math.max(0.18, x / whole));

/**
 * The story as bars. While the numbers are hidden (`values` missing) the lengths say only what is longer;
 * with numbers they are true to scale.
 */
export const StoryPic = ({ pic, values, solved, names, groups }: { pic: Pic; values?: Record<Tag, number>; /** The question mark is found: its number stands in its place. */ solved?: boolean; names?: { first: string; other: string }; groups: string }) => {
  const v = (t: Tag) => (t === '?' && !solved ? undefined : values?.[t]), n = (t: Tag) => values![t];
  const who = (t: Tag, bar: React.ReactNode) => (
    <span className="flex items-center gap-2">
      {names && <span className="w-12 shrink-0 truncate text-start text-sm font-semibold">{t === 'a' ? names.first : names.other}</span>}
      <span className="flex min-w-0 flex-1 gap-0.5">{bar}</span>
    </span>
  );
  if (pic.shape === 'parts') {
    const left = values ? share(n(pic.parts[0]), n(pic.whole)) : 0.56;
    return (
      <span className="flex flex-col gap-1">
        <Bar tag={pic.whole} value={v(pic.whole)} share={1} />
        <span className="flex"><Bar tag={pic.parts[0]} value={v(pic.parts[0])} share={left} className="rounded-e-none" /><Bar tag={pic.parts[1]} value={v(pic.parts[1])} share={1 - left} className="rounded-s-none ring-1 ring-surface" /></span>
      </span>
    );
  }
  if (pic.shape === 'compare') {
    const part = values ? share(n(pic.short), n(pic.long)) : 0.58;
    const long = who(pic.long, <Bar tag={pic.long} value={v(pic.long)} share={1} />);
    const short = who(pic.short, <><Bar tag={pic.short} value={v(pic.short)} share={part} />
      {/* The difference is no bar of its own: a bridge up to the end of the longer one. */}
      <span className="flex min-w-0 flex-1 items-center"><span className="h-0.5 min-w-1 flex-1 bg-fg/50" /><TagSign tag={pic.gap} value={v(pic.gap)} className="text-lg" /><span className="h-0.5 min-w-1 flex-1 bg-fg/50" /><span className="h-7 w-0.5 bg-fg/50" /></span></>);
    // The one the story begins with stands on top, so that two pictures differ only in who has more.
    return <span className="flex flex-col gap-1.5">{pic.long === 'a' ? <>{long}{short}</> : <>{short}{long}</>}</span>;
  }
  if (pic.shape === 'times') {
    const times = values ? n(pic.times) : 3;
    const long = who(pic.many, <span className="relative flex w-full">
      <Bar tag={pic.many} value={v(pic.many)} share={1} />
      {Array.from({ length: times - 1 }, (_, i) => <span key={i} className="absolute inset-y-0 w-0.5 bg-surface" style={{ insetInlineStart: `${((i + 1) / times) * 100}%` }} />)}
    </span>);
    const short = who(pic.one, <><Bar tag={pic.one} value={v(pic.one)} share={1 / times} />
      <span className="flex items-center gap-1 ps-2 text-lg font-extrabold tracking-tight" dir="ltr">×<TagSign tag={pic.times} value={v(pic.times)} /></span></>);
    return <span className="flex flex-col gap-1.5">{pic.many === 'a' ? <>{long}{short}</> : <>{short}{long}</>}</span>;
  }
  const count = values ? n(pic.count) : 4;
  return (
    <span className="flex flex-col gap-1">
      <Bar tag={pic.total} value={v(pic.total)} share={1} />
      <span className="flex gap-0.5">{Array.from({ length: count }, (_, i) => <Bar key={i} tag={pic.each} value={v(pic.each)} share={1} className="shrink!" />)}</span>
      <span className="flex items-center gap-2 text-sm font-semibold"><TagSign tag={pic.count} value={v(pic.count)} className="text-base" />{groups}</span>
    </span>
  );
};
