import { cn } from '@/lib/cn';
import { nextPlace, type Board } from '@shared/columns';

export interface Look { board: Board; sign: string; /** Russian schools write the divisor to the right, and the result under it. */ corner: boolean; /** A whole result to look through, instead of what is written so far. */ said?: number; bad?: number | null; label: string }

const digit = (n: number, col: number) => (col < String(n).length ? String(n).at(-1 - col)! : '');
/** Squared paper with a written sum on it. Every digit has its own box; `[data-now]` is the next empty one. */
export const ColumnBoard = ({ board, sign, corner, said, bad = null, label }: Look) => {
  const { sum } = board, place = said === undefined ? nextPlace(board) : null, wide = String(sum.a).length;
  const cells: { r: number; c: number; text: string; look?: string; now?: boolean; key?: string }[] = [], lines: { r: number; c: number; n: number }[] = [];
  let rows: number, cols: number, tall: { r: number; c: number } | null = null;
  const empty = 'rounded-md bg-brand-600/15 ring-2 ring-inset ring-brand-600 dark:bg-brand-300/20 dark:ring-brand-300';
  if (sum.part === 'divide') {
    // With the divisor to the left there is a row on top for the result.
    const left = 1, first = corner ? 0 : 1, end = left + wide - 1, x = (col: number) => end - col;
    const result = (col: number) => (corner ? { r: 1, c: end + 1 + (board.shares[0].at - col) } : { r: 0, c: x(col) });
    for (let i = 0; i < wide; i++) cells.push({ r: first, c: x(i), text: digit(sum.a, i) });
    cells.push(corner ? { r: 0, c: end + 1, text: String(sum.b) } : { r: first, c: 0, text: String(sum.b) });
    for (let i = board.shares[0].at; i >= 0; i--) cells.push({ ...result(i), text: board.out[i] === undefined ? '' : String(board.out[i]), now: place?.kind === 'digit' && place.col === i, look: 'text-brand-600 dark:text-brand-300' });
    lines.push(corner ? { r: 1, c: end + 1, n: Math.max(2, board.shares[0].at + 1) } : { r: 1, c: left, n: wide });
    tall = corner ? { r: 0, c: end + 1 } : { r: 1, c: left };
    board.shares.forEach((s, k) => {
      const r = first + 1 + k * 2, off = s.fits === undefined ? null : s.fits * sum.b;
      if (off === null) return;
      for (let i = 0; i < String(off).length; i++) cells.push({ r, c: x(s.at + i), text: digit(off, i) });
      cells.push({ r, c: x(s.at + String(off).length), text: '−', look: 'text-muted' });
      lines.push({ r: r + 1, c: x(s.at + Math.max(String(off).length, String(s.n).length) - 1), n: Math.max(String(off).length, String(s.n).length) });
      cells.push({ r: r + 1, c: x(s.at), text: s.left === undefined ? '' : String(s.left), now: s.left === undefined, look: 'text-brand-600 dark:text-brand-300' });
      // The next digit comes down beside it.
      if (s.left !== undefined && s.at) cells.push({ r: r + 1, c: x(s.at - 1), text: digit(sum.a, s.at - 1), key: `down${s.at}`, look: 'animate-fade-in' });
    });
    rows = first + 1 + 2 * (board.shares[0].at + 1); cols = corner ? end + 1 + Math.max(2, board.shares[0].at + 1) : left + wide;
  } else {
    const result = said ?? 0, most = Math.max(wide, String(sum.b).length), end = Math.max(most, said === undefined ? 0 : String(said).length), x = (col: number) => end - col;
    for (let i = 0; i < wide; i++) {
      const was = Number(digit(sum.a, i)), is = board.top[i];
      const changed = sum.part === 'take' && said === undefined && is !== was;
      cells.push({ r: 1, c: x(i), text: String(was), look: changed ? 'text-muted line-through decoration-2 decoration-red-600 dark:decoration-red-300' : '' });
      if (changed) cells.push({ r: 0, c: x(i), text: String(is), look: 'text-[0.72em] text-brand-600 dark:text-brand-300 animate-fade-in' });
    }
    for (let i = 0; i < String(sum.b).length; i++) cells.push({ r: 2, c: x(i), text: digit(sum.b, i) });
    cells.push({ r: 2, c: 0, text: sign, look: 'text-muted' });
    for (let i = 1; i <= most; i++) { const now = place?.kind === 'over' && place.col === i; if (now || (board.over[i] !== undefined && i < most)) cells.push({ r: 0, c: x(i), text: now ? '' : String(board.over[i]), now, look: 'text-[0.72em] text-brand-600 dark:text-brand-300' }); }
    for (let i = 0; i <= end; i++) {
      const now = place?.kind === 'digit' && place.col === i, text = said === undefined ? (board.out[i] === undefined ? '' : String(board.out[i])) : digit(result, i);
      if (now || text) cells.push({ r: 3, c: x(i), text, now, look: bad === i ? 'text-red-700 dark:text-red-300 line-through decoration-2' : 'text-brand-600 dark:text-brand-300' });
    }
    lines.push({ r: 3, c: 0, n: end + 1 });
    rows = 4; cols = end + 1;
  }
  const paper = 'linear-gradient(to right, var(--square) 1px, transparent 1px), linear-gradient(to bottom, var(--square) 1px, transparent 1px)';
  return (
    <div dir="ltr" role="img" aria-label={label} data-testid="columns" data-rows={rows}
      className="relative mx-auto font-display text-[calc(var(--box)*0.68)] font-bold leading-none [--square:rgb(0_100_230/0.16)] dark:[--square:rgb(255_255_255/0.13)]"
      style={{ width: `calc(var(--box) * ${cols})`, height: `calc(var(--box) * ${rows})`, backgroundImage: paper, backgroundSize: 'var(--box) var(--box)' }}>
      {lines.map((v, i) => <span key={`l${i}`} aria-hidden="true" className="absolute h-0.5 -translate-y-px rounded bg-fg" style={{ left: `calc(var(--box) * ${v.c})`, top: `calc(var(--box) * ${v.r})`, width: `calc(var(--box) * ${v.n})` }} />)}
      {tall && <span aria-hidden="true" className="absolute w-0.5 -translate-x-px rounded bg-fg" style={{ left: `calc(var(--box) * ${tall.c})`, top: `calc(var(--box) * ${tall.r})`, height: `calc(var(--box) * ${corner ? 2 : 1})` }} />}
      {cells.map((v) => (
        <span key={v.key ?? `${v.r}.${v.c}`} aria-hidden="true" data-now={v.now || undefined} data-cell={`${v.r}.${v.c}`} className={cn('absolute flex items-center justify-center', v.look, v.now && empty)}
          style={{ left: `calc(var(--box) * ${v.c})`, top: `calc(var(--box) * ${v.r})`, width: 'var(--box)', height: 'var(--box)' }}>{v.text}</span>
      ))}
    </div>
  );
};
