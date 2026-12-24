import { ltr } from '@/ui/ltr';
import { useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, Star } from '@/ui/icons';
import { useT } from '@/i18n';
import { Button } from '@/ui/Button';
import { speak } from '@/features/media/speech';
import type { Unit } from '@/features/media/usePlayback';
import { clock } from '@/features/media/place';
import { passage } from '@shared/moments';
import type { PodcastLine, PodcastScript } from '@shared/podcast';
import type { MomentTexts } from './momentTexts';

/** What the listener marked on the way: hear it again, have it explained, tick it off. */
export const Moments = ({ tx, script, marks, at, unit, rate, playing, onHear, onExplain, onGot }: {
  tx: MomentTexts; script: PodcastScript; marks: number[]; /** When a line starts, in ms. */ at: (line: number) => number;
  unit: (l: PodcastLine) => Unit; rate: number;
  /** The episode itself is playing. */ playing: boolean;
  onHear: () => void; onExplain?: (line: number) => void; onGot: (line: number) => void;
}) => {
  const t = useT();
  const { lines, hosts } = script;
  const [now, setNow] = useState<{ mark: number; step: number } | null>(null);
  const how = useRef({ unit, rate });
  how.current = { unit, rate };
  const box = useRef<HTMLElement>(null);
  const [had, setHad] = useState(marks.length > 0);
  useEffect(() => { if (marks.length) setHad(true); }, [marks.length]);

  // One voice at a time.
  useEffect(() => { if (playing) setNow(null); }, [playing]);
  useEffect(() => {
    if (!now) return;
    const line = lines[passage(lines, now.mark)[now.step]];
    if (!line) { setNow(null); return; }
    const u = how.current.unit(line);
    let gap: ReturnType<typeof setTimeout> | undefined;
    const stop = speak(u.text, { voice: u.voice, rate: how.current.rate, pitch: u.pitch, tone: u.tone }, () => { gap = setTimeout(() => setNow({ ...now, step: now.step + 1 }), 250); });
    return () => { stop(); clearTimeout(gap); };
  }, [now, lines]);

  if (!had) return null;
  return (
    <section ref={box} tabIndex={-1} aria-label={marks.length ? tx.title(marks.length) : tx.star} className="space-y-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] outline-none sm:p-6" data-testid="moments">
      {marks.length === 0 ? <p role="status" className="flex items-center gap-2.5 font-semibold"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white" aria-hidden="true"><Check className="size-3.5" weight="bold" /></span>{tx.gone}</p> : (
        <>
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Star className="size-5 shrink-0 text-accent-500" weight="fill" aria-hidden="true" />{tx.title(marks.length)}</h2>
            <p className="mt-0.5 text-sm text-muted">{tx.body}</p>
          </div>
          <ol className="divide-y divide-line">
            {marks.map((m) => {
              const said = passage(lines, m), on = now?.mark === m;
              return (
                <li key={m} className="space-y-2.5 py-4 first:pt-1 last:pb-0">
                  <p className="text-sm tabular-nums text-muted"><span className="sr-only">{t.podcasts.position} </span><bdi dir="ltr">{clock(at(m))}</bdi></p>
                  <div className="space-y-1.5">
                    {said.map((i, step) => (
                      <p key={i} dir="auto" className={on && now.step === step ? 'font-semibold' : i === m ? '' : 'text-muted'}><span className="text-sm font-semibold">{hosts[lines[i].speaker]?.name}: </span>{ltr(lines[i].text)}</p>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" icon={on ? <Pause className="size-4" weight="fill" /> : <Play className="size-4" weight="fill" />}
                      onClick={() => { if (on) { setNow(null); return; } onHear(); setNow({ mark: m, step: 0 }); }}>{on ? tx.stop : tx.hear}</Button>
                    {onExplain && <Button size="sm" variant="ghost" onClick={() => { setNow(null); onExplain(m); }}>{tx.explain}</Button>}
                    <Button size="sm" variant="ghost" icon={<Check className="size-4" />} onClick={() => { if (on) setNow(null); onGot(m); box.current?.focus({ preventScroll: true }); }}>{tx.got}</Button>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
};
