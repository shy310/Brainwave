import { useState } from 'react';
import { ltr } from '@/ui/ltr';
import { PenLine, Play, Star } from '@/ui/icons';
import { useT } from '@/i18n';
import { Button } from '@/ui/Button';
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
    <section>
      <div>
        <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight"><Star className="size-5 text-accent-400" weight="fill" aria-hidden="true" />{tm.title}</h2>
        <p className="text-muted">{jots.length ? tj.body : tm.body}</p>
      </div>
      <ol className="mt-2 border-t-[1.5px] border-line">
        {moments.map((m, i) => {
          const seg = segments[markSegment(segments, m.at)];
          const n = m.text === undefined ? -1 : ++own;
          return (
            <li key={`${m.at}/${i}`} className="flex gap-3.5 border-b-[1.5px] border-line py-3">
              {onPlay ? (
                <button type="button" onClick={() => onPlay(Math.max(0, m.at - 20))} aria-label={tm.play(formatTime(m.at))}
                  className="press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] bg-surface-2 px-2.5 font-semibold tabular-nums text-link hover:bg-line">
                  <Play className="size-3.5" weight="fill" />{formatTime(m.at)}
                </button>
              ) : <span className="w-11 shrink-0 font-semibold tabular-nums text-link">{formatTime(m.at)}</span>}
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
                  <p className={n >= 0 ? 'line-clamp-2 text-muted' : 'line-clamp-3'} dir="auto">{ltr(seg.text)}</p>
                  <button type="button" onClick={() => onShow(seg.start)} className="text-[0.90625rem] font-semibold text-link hover:underline">{tm.showInTranscript}</button>
                </>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
