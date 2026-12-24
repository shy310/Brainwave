import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { Check, ChevronDown, Timer, X } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { Rich, RichInline } from '@/ui/Rich';
import { REST_MS, type Mistake } from '@shared/mistakes';
import type { GameQuestion } from '@/features/game/game';
import { setAside } from './mistakeRepo';
import type { WeakSpots } from './useWeakSpots';
import { WEAK_TEXTS } from './weakTexts';

const FIRST = 8;
const days = (at: number) => { const day = (t: number) => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); }; return Math.max(0, Math.round((day(at) - day(Date.now())) / 86_400_000)); };

type Row = { key: string; prompt: string; answer: string; lectureId: string | null; back?: number; m?: Mistake };
const ofMistake = (rests: boolean) => (m: Mistake): Row => ({ key: m.key, prompt: m.question.prompt, answer: m.question.kind === 'choice' ? m.question.options[m.question.correctIndex] ?? m.question.answer : m.question.answer, lectureId: m.lectureId, back: rests ? m.rightAt! + REST_MS : undefined, m });

/** Every question and card on the list, closed: open one to see what was said, what is right and why. */
export const WhatGotAway = ({ data }: { data: WeakSpots }) => {
  const { locale } = useI18n();
  const tx = WEAK_TEXTS[locale];
  const [all, setAll] = useState(false);
  const [off, setOff] = useState<Mistake | null>(null);
  const undo = useRef<HTMLButtonElement>(null), title = useRef<HTMLHeadingElement>(null);
  // The row that held the button is gone.
  useEffect(() => { if (off) undo.current?.focus({ preventScroll: true }); }, [off]);
  const ofCard = (rests: boolean) => (g: GameQuestion): Row => ({ key: g.card!.key, prompt: g.prompt, answer: g.options[g.correct] ?? '', lectureId: g.card!.lectureId, back: rests ? data.states.get(g.card!.key)!.due : undefined });
  const rows = [...data.mistakes.map(ofMistake(false)), ...data.cards.map(ofCard(false)), ...data.resting.mistakes.map(ofMistake(true)), ...data.resting.cards.map(ofCard(true))];
  const day = (at: number) => new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(days(at), 'day');
  if (!rows.length && !data.fixed && !off) return null;
  return (
    <section aria-labelledby="got-away" className="space-y-3">
      {rows.length > 0 && <h2 id="got-away" ref={title} tabIndex={-1} className="font-display text-xl font-bold outline-none">{tx.list}</h2>}
      {off && (
        <p className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 rounded-2xl bg-surface-2 px-3.5" role="status">
          <span>{tx.offDone}</span>
          <Button ref={undo} variant="ghost" size="sm" onClick={() => { void setAside(off, false); setOff(null); title.current?.focus(); }}>{tx.undo}</Button>
        </p>
      )}
      {rows.length > 0 && (
        <ul className="space-y-2">
          {(all ? rows : rows.slice(0, FIRST)).map((r) => (
            <li key={r.key}>
              <details className="group rounded-2xl bg-surface shadow-[var(--shadow-soft)]" data-testid="got-away">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-2xl px-3.5 py-3 [&::-webkit-details-marker]:hidden">
                  <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full', r.back ? 'bg-accent-400 text-brand-950' : 'bg-coral-600 text-white')}>
                    {r.back ? <Timer className="size-4" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <span className="block font-medium" dir="auto"><RichInline text={r.prompt} /></span>
                    {(r.back || !r.m || r.m.wrong > 1) && <span className="block text-sm text-muted">{r.back ? tx.back(day(r.back)) : r.m ? tx.times(r.m.wrong) : tx.card}</span>}
                  </span>
                  <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="space-y-2 px-3.5 pb-4 text-sm [overflow-wrap:anywhere]">
                  {r.m?.picked && <p><span className="font-medium">{tx.yours}: </span><bdi><RichInline text={r.m.picked} /></bdi></p>}
                  <p><span className="font-medium">{tx.right}: </span><bdi><RichInline text={r.answer} /></bdi></p>
                  {r.m && <Rich text={r.m.question.explanation} className="text-muted" />}
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    {r.lectureId && data.titles.has(r.lectureId) && <Link to={`/lectures/${r.lectureId}`} className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline">{tx.from}: <bdi>{data.titles.get(r.lectureId)}</bdi></Link>}
                    {r.m && <Button variant="ghost" size="sm" className="-ms-3" onClick={() => { void setAside(r.m!, true); setOff(r.m!); }}>{tx.off}</Button>}
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      {!all && rows.length > FIRST && <Button variant="secondary" block onClick={() => setAll(true)}>{tx.all(rows.length)}</Button>}
      {data.fixed > 0 && <p className="flex items-center justify-center gap-2 text-sm text-muted"><Check className="size-4 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />{tx.fixed(data.fixed)}</p>}
    </section>
  );
};
export default WhatGotAway;
