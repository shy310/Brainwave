import { useState } from 'react';
import { ltr } from '@/ui/ltr';
import { PenLine, Play, Star } from '@/ui/icons';
import { useT } from '@/i18n';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Input } from '@/ui/Field';
import { MAX_JOT, jotsOf, markSegment, momentsOf } from '@shared/marks';
import type { Jot, Segment } from '@shared/lectures';
import { formatTime } from './audio';

/** The moments the student marked or wrote about while recording, each with what was said and a way to hear it again. */
export const ImportantMoments = ({ marks, segments, onPlay, onShow, onJots }: {
  marks: number[]; segments: Segment[]; onPlay?: (start: number) => void; onShow: (segmentStart: number) => void; onJots: (jots: Jot[]) => void;
}) => {
  const t = useT();
  const tm = t.lectures.marks, tj = t.lectures.jots;
  const [editing, setEditing] = useState<{ n: number; text: string } | null>(null);
  const moments = momentsOf(segments, marks), jots = jotsOf(segments);
  if (!moments.length || !segments.length) return null;
  const save = () => {
    if (!editing) return;
    const text = editing.text.trim();
    onJots(jots.flatMap((j, i) => (i !== editing.n ? [j] : text ? [{ ...j, text }] : [])));
    setEditing(null);
  };
  let own = -1;
  return (
    <Card className="space-y-3 p-4 sm:p-5">
      <div>
        <h2 className="flex items-center gap-2 font-semibold"><Star className="size-4 text-accent-500" weight="fill" />{tm.title}</h2>
        <p className="mt-0.5 text-sm text-muted">{jots.length ? tj.body : tm.body}</p>
      </div>
      <ol className="divide-y divide-line">
        {moments.map((m, i) => {
          const seg = segments[markSegment(segments, m.at)];
          const n = m.text === undefined ? -1 : ++own;
          return (
            <li key={`${m.at}/${i}`} className="flex gap-3 py-3 last:pb-0">
              {onPlay ? (
                <button type="button" onClick={() => onPlay(Math.max(0, m.at - 20))} aria-label={tm.play(formatTime(m.at))}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-accent-400 px-2 text-xs font-semibold tabular-nums text-slate-950 hover:bg-accent-300">
                  <Play className="size-3" weight="fill" />{formatTime(m.at)}
                </button>
              ) : <span className="shrink-0 pt-0.5 text-xs font-semibold tabular-nums text-accent-600 dark:text-accent-300">{formatTime(m.at)}</span>}
              <div className="min-w-0 flex-1 space-y-1">
                {n >= 0 && (editing?.n === n ? (
                  <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
                    <Input autoFocus dir="auto" maxLength={MAX_JOT} aria-label={tj.change} aria-describedby="jot-empty" value={editing.text} className="min-w-0 flex-1 basis-40"
                      onChange={(e) => setEditing({ n, text: e.target.value })} onKeyDown={(e) => { if (e.key === 'Escape') setEditing(null); }} />
                    <Button type="submit" size="sm">{t.common.save}</Button>
                    <p id="jot-empty" className="w-full text-xs text-muted">{tj.empty}</p>
                  </form>
                ) : (
                  <p className="flex items-start gap-1">
                    <span className="min-w-0 flex-1 pt-0.5 font-semibold [overflow-wrap:anywhere]" dir="auto">{ltr(m.text!)}</span>
                    <button type="button" onClick={() => setEditing({ n, text: m.text! })} aria-label={`${tj.change}: ${m.text}`} title={tj.change}
                      className="-my-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"><PenLine className="size-4" aria-hidden="true" /></button>
                  </p>
                ))}
                {seg.text.trim() && <>
                  <p className={n >= 0 ? 'line-clamp-2 text-sm text-muted' : 'line-clamp-3 text-sm'} dir="auto">{ltr(seg.text)}</p>
                  <button type="button" onClick={() => onShow(seg.start)} className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-300">{tm.showInTranscript}</button>
                </>}
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
};
