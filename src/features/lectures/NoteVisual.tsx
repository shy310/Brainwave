import { RichInline } from '@/ui/Rich';
import { Graph } from '@/features/videos/Graph';
import type { NoteVisual as Visual } from '@shared/lectures';

/** The picture under a notes section: a flow of steps, a small table, or a graph. */
export const NoteVisual = ({ visual, readAs }: { visual: Visual; /** Its part when the notes are read aloud. */ readAs?: string }) => {
  const [head, ...body] = visual.rows;
  return (
    <figure className="mt-6 break-inside-avoid" data-visual={visual.kind} data-read={visual.kind === 'graph' ? undefined : readAs}>
      {visual.title && <figcaption className="mb-3 text-[0.92em] font-bold" dir="auto"><RichInline text={visual.title} /></figcaption>}
      {visual.kind === 'flow' && (
        // Steps on one line that leads from the first to the last.
        <ol className="space-y-0">
          {visual.items.map((step, i) => (
            <li key={i} className="relative flex gap-4 pb-4 last:pb-0" dir="auto">
              {i < visual.items.length - 1 && <span aria-hidden="true" className="absolute bottom-0 start-[calc(1.05em-1.5px)] top-[2.1em] w-[3px] bg-line" />}
              <span aria-hidden="true" className="flex size-[2.1em] shrink-0 items-center justify-center rounded-full bg-brand-950 font-extrabold text-white dark:bg-brand-600 print:border print:border-current print:bg-transparent print:text-current">{i + 1}</span>
              <span className="min-w-0 pt-[.25em]"><RichInline text={step} /></span>
            </li>
          ))}
        </ol>
      )}
      {visual.kind === 'table' && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.94em] leading-snug">
            <thead><tr>{head.map((c, i) => <th key={i} dir="auto" className="border-b-2 border-fg px-2.5 py-2.5 text-start align-bottom font-bold first:ps-0"><RichInline text={c} /></th>)}</tr></thead>
            <tbody>{body.map((r, i) => <tr key={i} className="border-b-[1.5px] border-line">{r.map((c, j) => <td key={j} dir="auto" className="px-2.5 py-3 align-top first:ps-0 first:font-semibold"><RichInline text={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {visual.kind === 'graph' && <div className="mx-auto aspect-[16/9] max-w-xl" dir="ltr"><Graph fn={visual.fn} xMin={visual.xMin} xMax={visual.xMax} /></div>}
    </figure>
  );
};
