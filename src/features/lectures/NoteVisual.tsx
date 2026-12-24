import { ArrowRight } from '@/ui/icons';
import { RichInline } from '@/ui/Rich';
import { Graph } from '@/features/videos/Graph';
import type { NoteVisual as Visual } from '@shared/lectures';

/** The picture under a notes section: a flow of steps, a small table, or a graph. */
export const NoteVisual = ({ visual, readAs }: { visual: Visual; /** Its part when the notes are read aloud. */ readAs?: string }) => {
  const [head, ...body] = visual.rows;
  return (
    <figure className="mt-4 break-inside-avoid rounded-2xl border border-line bg-surface-2/60 p-4 print:bg-transparent" data-visual={visual.kind} data-read={visual.kind === 'graph' ? undefined : readAs}>
      {visual.title && <figcaption className="mb-3 text-sm font-semibold text-brand-700 dark:text-brand-200" dir="auto"><RichInline text={visual.title} /></figcaption>}
      {visual.kind === 'flow' && (
        <ol className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          {visual.items.map((step, i) => (
            <li key={i} className="flex items-center gap-2 sm:contents">
              <span className="flex min-w-0 items-center gap-2 rounded-xl bg-surface px-3 py-2 text-sm shadow-[var(--shadow-soft)] ring-1 ring-line" dir="auto">
                <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[0.7rem] font-bold text-white">{i + 1}</span>
                <span className="min-w-0"><RichInline text={step} /></span>
              </span>
              {i < visual.items.length - 1 && <ArrowRight aria-hidden="true" className="hidden size-4 shrink-0 text-muted sm:block rtl:rotate-180" />}
            </li>
          ))}
        </ol>
      )}
      {visual.kind === 'table' && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead><tr>{head.map((c, i) => <th key={i} dir="auto" className="border-b-2 border-brand-200 px-3 py-2 text-start font-semibold dark:border-brand-800"><RichInline text={c} /></th>)}</tr></thead>
            <tbody>{body.map((r, i) => <tr key={i} className="border-b border-line last:border-0">{r.map((c, j) => <td key={j} dir="auto" className="px-3 py-2 align-top"><RichInline text={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {visual.kind === 'graph' && <div className="mx-auto aspect-[16/9] max-w-md" dir="ltr"><Graph fn={visual.fn} xMin={visual.xMin} xMax={visual.xMax} /></div>}
    </figure>
  );
};
