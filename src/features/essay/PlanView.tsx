import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, ArrowUp, Check, ChevronDown, PenLine, Plus, Trash2 } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Textarea } from '@/ui/Field';
import { reducedMotion } from '@/ui/motion';
import { alike, answerTip, gaps, MOST_FIELD, MOST_POINTS, newPoint, tasksIn, wantsOpinion, type Essay, type EssayPoint, type Gap } from '@shared/essay';
import type { EssayTexts } from './essayTexts';

type Change = (patch: (e: Essay) => Partial<Essay>) => void;
const box = 'rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)]';
const PARTS = ['text', 'evidence', 'why'] as const;

/** A field that grows with what is written in it (older browsers: a corner to pull). */
const Line = ({ id, label, hint, value, rows = 2, onChange }: { id: string; label: string; hint?: string; value: string; rows?: number; onChange: (v: string) => void }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block font-semibold">{label}</label>
    <Textarea id={id} dir="auto" rows={rows} maxLength={MOST_FIELD} value={value} aria-describedby={hint ? `${id}-hint` : undefined} onChange={(e) => onChange(e.target.value)} className="min-h-12 [field-sizing:content]" />
    {hint && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
  </div>
);

export const PlanView = ({ tx, essay, change, beside, wave, onWrite }: {
  tx: EssayTexts; essay: Essay; change: Change; /** Room for the short version beside the fields. */ beside: boolean; wave: ReactNode; onWrite: () => void;
}) => {
  const { points } = essay;
  const [open, setOpen] = useState(points.find((p) => PARTS.some((k) => !p[k].trim()))?.id ?? '');
  const [taken, setTaken] = useState<{ point: EssayPoint; at: number; text?: string } | null>(null);
  const [goTo, setGoTo] = useState('');
  useEffect(() => {
    if (!goTo) return;
    const el = document.getElementById(goTo);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
    setGoTo('');
  }, [goTo]);

  const setPoint = (id: string, patch: Partial<EssayPoint>) => change((e) => ({ points: e.points.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const add = () => {
    const p = newPoint();
    change((e) => ({ points: [...e.points, p] }));
    setOpen(p.id);
    setGoTo(`f-${p.id}-text`);
  };
  const remove = (p: EssayPoint, at: number) => {
    setTaken({ point: p, at, text: essay.draft[p.id] });
    change((e) => { const { [p.id]: _, ...draft } = e.draft; const left = e.points.filter((x) => x.id !== p.id); return { draft, points: left.length ? left : [newPoint()] }; });
    setGoTo('undo-point');
  };
  const undo = () => {
    if (!taken) return;
    const { point, at, text } = taken;
    change((e) => { const list = e.points.filter((p) => PARTS.some((k) => p[k].trim()) || e.draft[p.id]); list.splice(at, 0, point); return { points: list, ...(text && { draft: { ...e.draft, [point.id]: text } }) }; });
    setTaken(null);
    setOpen(point.id);
    setGoTo(`f-${point.id}-text`);
  };
  const go = (g: Gap) => {
    if (g.kind === 'more') return add();
    if (!('point' in g)) return setGoTo(`f-${g.kind}`);
    const p = points[g.point];
    setOpen(p.id);
    setGoTo(`f-${p.id}-${g.kind}`);
  };

  const left = gaps(essay), tip = answerTip(essay.answer), same = alike(points), opinion = wantsOpinion(essay.question);
  const begun = Boolean(essay.answer.trim()) || points.some((p) => p.text.trim());
  return (
    <div className="@container"><div className={cn('grid grid-cols-1 items-start gap-5', beside && '@3xl:grid-cols-[minmax(0,1fr)_20rem]')}>
      <div className="min-w-0 space-y-5">
        <section className={cn(box, 'space-y-5 p-4 sm:p-6')}>
          <div className="space-y-2">
            <Line id="f-question" label={tx.question} hint={tx.questionHint} value={essay.question} onChange={(question) => change(() => ({ question }))} />
            <div aria-live="polite" className="space-y-2">
              {tasksIn(essay.question).map(({ task, words }) => (
                <p key={task} className="rounded-2xl bg-accent-200 px-4 py-3 text-brand-950"><strong className="font-semibold">{tx.asks(words)}</strong> {tx.task[task]}</p>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Line id="f-answer" label={tx.answer} hint={tx.answerHint} value={essay.answer} onChange={(answer) => change(() => ({ answer }))} />
            <p aria-live="polite" className="text-sm font-medium empty:hidden">{tip === 'question' ? tx.tipQuestion : tip === 'reason' ? tx.tipReason : null}</p>
          </div>
        </section>

        <section className="space-y-3" aria-labelledby="points-title">
          <h2 id="points-title" className="font-display text-xl font-bold">{tx.pointsTitle}</h2>
          <ol className="space-y-3">
            {points.map((p, i) => {
              const on = open === p.id, full = PARTS.every((k) => p[k].trim());
              return (
                <li key={p.id} className={box}>
                  <h3>
                    <button type="button" aria-expanded={on} aria-controls={`c-${p.id}`} onClick={() => setOpen(on ? '' : p.id)} className="flex min-h-16 w-full items-center gap-3 rounded-[var(--radius-card)] p-4 text-start sm:px-6">
                      <span aria-hidden="true" className={cn('flex size-8 shrink-0 items-center justify-center rounded-full font-display font-bold', full ? 'bg-brand-600 text-white' : 'border-2 border-line')}>{i + 1}</span>
                      <span className="sr-only">{tx.point(i + 1)}. </span>
                      <bdi className={cn('min-w-0 flex-1 [overflow-wrap:anywhere]', on ? 'line-clamp-1 font-semibold' : 'font-semibold', !p.text.trim() && 'text-muted')}>{p.text.trim() || tx.point(i + 1)}</bdi>
                      <ChevronDown className={cn('size-5 shrink-0 text-muted transition-transform duration-200', on && '-scale-y-100')} aria-hidden="true" />
                    </button>
                  </h3>
                  <div id={`c-${p.id}`} hidden={!on} className="space-y-5 px-4 pb-4 sm:px-6 sm:pb-6">
                    <Line id={`f-${p.id}-text`} label={tx.text} value={p.text} onChange={(text) => setPoint(p.id, { text })} />
                    <Line id={`f-${p.id}-evidence`} label={tx.evidence} hint={tx.evidenceHint} value={p.evidence} onChange={(evidence) => setPoint(p.id, { evidence })} />
                    <Line id={`f-${p.id}-why`} label={tx.why} hint={tx.whyHint} value={p.why} onChange={(why) => setPoint(p.id, { why })} />
                    {(points.length > 1 || p.text.trim()) && <Button variant="ghost" size="sm" className="-ms-3" icon={<Trash2 className="size-4" />} onClick={() => remove(p, i)}>{tx.remove(i + 1)}</Button>}
                  </div>
                </li>
              );
            })}
          </ol>
          {taken && <div role="status" className="flex flex-wrap items-center gap-3"><span>{tx.removed}</span><Button id="undo-point" size="sm" variant="secondary" onClick={undo}>{tx.undo}</Button></div>}
          {same && <Alert>{tx.alike(same[0] + 1, same[1] + 1)}</Alert>}
          {points.length < MOST_POINTS && <Button variant="secondary" icon={<Plus className="size-4" />} onClick={add}>{tx.add}</Button>}
        </section>

        <section className={cn(box, 'space-y-5 p-4 sm:p-6')} aria-labelledby="other-title">
          <div className="space-y-1"><h2 id="other-title" className="font-display text-xl font-bold">{tx.otherTitle}</h2>{!opinion && <p className="text-muted">{tx.ifFits}</p>}</div>
          <Line id="f-other" label={tx.other} hint={tx.otherHint} value={essay.other} onChange={(other) => change(() => ({ other }))} />
          <Line id="f-reply" label={tx.reply} hint={tx.replyHint} value={essay.reply} onChange={(reply) => change(() => ({ reply }))} />
        </section>
      </div>

      <section aria-labelledby="read-title" className={cn(box, 'space-y-4 p-4 sm:p-6', beside && '@3xl:sticky @3xl:top-24 @3xl:max-h-[calc(100dvh-7rem)] @3xl:overflow-y-auto')}>
        {begun ? (
          <>
            <div className="space-y-1"><h2 id="read-title" className="font-display text-xl font-bold">{tx.read}</h2><p className="text-sm text-muted">{tx.readHint}</p></div>
            <InOneGo tx={tx} essay={essay} change={change} />
          </>
        ) : <h2 id="read-title" className="sr-only">{tx.read}</h2>}
        <div className={cn('space-y-3', begun && 'border-t border-line pt-4')}>
          {left.length ? (
            <div className="space-y-1">
              <p className="text-sm text-muted">{tx.next}{left.length > 1 && <> ({tx.later(left.length - 1)})</>}</p>
              <button type="button" onClick={() => go(left[0])} className="flex min-h-11 w-full items-center gap-2 text-start font-semibold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300">
                <span className="min-w-0 flex-1">{'point' in left[0] ? tx.gap[left[0].kind](left[0].point + 1) : tx.gap[left[0].kind]}</span><ArrowRight className="size-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
              </button>
            </div>
          ) : <p className="flex items-start gap-2 font-semibold"><Check className="mt-0.5 size-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />{tx.ready}</p>}
          <div className="flex flex-wrap gap-2">
            <Button variant={left.length ? 'secondary' : 'primary'} icon={<PenLine className="size-4" />} onClick={onWrite}>{left.length ? tx.writeAnyway : tx.write}</Button>
            {wave}
          </div>
        </div>
      </section>
    </div></div>
  );
};

/** Only the lines that carry the essay, and the place where points change their order. */
const InOneGo = ({ tx, essay, change }: { tx: EssayTexts; essay: Essay; change: Change }) => {
  const list = useRef<HTMLOListElement>(null), before = useRef<{ tops: Map<string, number>; focus: string } | null>(null);
  const move = (i: number, by: -1 | 1) => {
    before.current = { tops: new Map([...(list.current?.children ?? [])].map((el) => [(el as HTMLElement).dataset.id ?? '', el.getBoundingClientRect().top])), focus: `${by < 0 ? 'up' : 'down'}-${essay.points[i].id}` };
    change((e) => { const points = [...e.points]; [points[i], points[i + by]] = [points[i + by], points[i]]; return { points }; });
  };
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was || !list.current) return;
    for (const el of [...list.current.children] as HTMLElement[]) {
      const dy = (was.tops.get(el.dataset.id ?? '') ?? 0) - el.getBoundingClientRect().top;
      if (dy && !reducedMotion()) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    // The button that was pressed goes along; at the end of the list the other one takes over.
    const b = document.getElementById(was.focus) as HTMLButtonElement | null;
    (b?.disabled ? document.getElementById(was.focus.replace(/^(up|down)/, (d) => (d === 'up' ? 'down' : 'up'))) : b)?.focus({ preventScroll: true });
  }, [essay.points]);
  const n = essay.points.length;
  const arrow = 'flex size-9 items-center justify-center rounded-full hover:bg-surface-2 disabled:opacity-30';
  return (
    <div className="space-y-3">
      <p dir="auto" className={cn('font-display text-lg font-bold leading-snug [overflow-wrap:anywhere]', !essay.answer.trim() && 'text-muted')}>{essay.answer.trim() || tx.answer}</p>
      <ol ref={list} className="space-y-1">
        {essay.points.map((p, i) => (
          <li key={p.id} data-id={p.id} className="flex items-start gap-2">
            <span aria-hidden="true" className="mt-1.5 w-5 shrink-0 font-display font-bold text-brand-700 dark:text-brand-300">{i + 1}</span>
            <bdi className={cn('min-w-0 flex-1 py-1.5 [overflow-wrap:anywhere]', !p.text.trim() && 'text-muted')}>{p.text.trim() || tx.point(i + 1)}</bdi>
            {n > 1 && (
              <span className="flex shrink-0">
                <button type="button" id={`up-${p.id}`} disabled={!i} aria-label={tx.up(i + 1)} title={tx.up(i + 1)} onClick={() => move(i, -1)} className={arrow}><ArrowUp className="size-4" aria-hidden="true" /></button>
                <button type="button" id={`down-${p.id}`} disabled={i === n - 1} aria-label={tx.down(i + 1)} title={tx.down(i + 1)} onClick={() => move(i, 1)} className={arrow}><ArrowUp className="size-4 -scale-y-100" aria-hidden="true" /></button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {(essay.other.trim() || essay.reply.trim()) && (
        <div className="space-y-1 border-s-4 border-accent-400 ps-3">
          {essay.other.trim() && <p dir="auto" className="[overflow-wrap:anywhere]">{essay.other.trim()}</p>}
          {essay.reply.trim() && <p dir="auto" className="font-semibold [overflow-wrap:anywhere]">{essay.reply.trim()}</p>}
        </div>
      )}
    </div>
  );
};
