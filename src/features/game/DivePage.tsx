import { useEffect, useMemo, useRef, useState } from 'react';
import { NoConnection } from '@/ui/NoConnection';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Check, RotateCcw, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { storage } from '@/lib/storage';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { Loading } from '@/ui/Wave';
import { RichInline } from '@/ui/Rich';
import { BackLink } from '@/ui/PageHeader';
import { rateFrom, type reviewRepo } from '@/features/lectures/reviews';
import { track } from '@/features/stats/activity';
import { DiveScene } from './DiveScene';
import { METRES, QUESTIONS, SIGHTS, SURE, dive, newDive, newSights, tally, type Dive, type SightId, type Sure } from './dive';
import { useDeck } from './useDeck';

const BEST = 'bw.dive.best', SEEN = 'bw.dive.seen';
const seenBefore = (): SightId[] => { try { return JSON.parse(storage.get(SEEN) ?? '[]') as SightId[]; } catch { return []; } };

/** Dive: a quiz where you say how sure you are before you see the answers. No clock, no lives. */
export default function DivePage() {
  const { t } = useI18n();
  const tg = t.game, td = tg.dive;
  // The game needs the whole screen on a phone.
  useHideTabBar();
  const [params] = useSearchParams();
  const query = params.toString();
  const back = `/play${query ? `?${query}` : ''}`;
  const { loading, failed, retry, deck, next, reset } = useDeck(params.get('folder') ?? 'all', params.get('lectures')?.split(',').filter(Boolean));
  const [order, setOrder] = useState<number[] | null>(null);
  const [d, setD] = useState<Dive>(newDive);
  const [sure, setSure] = useState<Sure | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [sights, setSights] = useState<SightId[]>([]);
  const [latest, setLatest] = useState<SightId[]>([]);
  /** How far the last answer really moved you (you can't float up past the surface). */
  const [change, setChange] = useState(0);
  const [best, setBest] = useState(() => Number(storage.get(BEST)) || 0);
  const [record, setRecord] = useState(false);
  const [over, setOver] = useState(false);
  const reviews = useRef<ReturnType<typeof reviewRepo.list> | null>(null);
  const focus = useRef<HTMLHeadingElement>(null);

  const start = () => {
    reset();
    setOrder(Array.from({ length: Math.min(QUESTIONS, deck.length) }, () => next()));
    setD(newDive()); setSure(null); setPicked(null); setSights([]); setOver(false); setRecord(false);
  };
  const n = d.answers.length;
  const at = picked === null ? n : n - 1;
  const q = order ? deck[order[at]] : undefined;
  // A new question or the end takes the focus, so the keyboard and screen readers follow along.
  useEffect(() => { if (order) focus.current?.focus({ preventScroll: true }); }, [at, over, order]);

  const choose = (i: number) => {
    if (!q || !sure || picked !== null || !order) return;
    const right = i === q.correct;
    const after = dive(d, { index: order[at], sure, right });
    const found = newSights(d, after);
    play(right ? 'right' : 'wrong');
    setPicked(i); setD(after); setSights((s) => [...s, ...found]); setLatest(found); setChange(after.depth - d.depth);
    if (found.length) storage.set(SEEN, JSON.stringify([...new Set([...seenBefore(), ...found])]));
    // A missed flashcard comes back soon in Review.
    if (!right && q.card) void rateFrom(reviews, q.card, 'again');
  };
  const goOn = () => {
    setPicked(null); setSure(null);
    if (!order || n < order.length) return;
    setOver(true);
    play('done');
    track({ quizzes: 1 });
    if (d.deepest > best) { setBest(d.deepest); setRecord(true); storage.set(BEST, String(d.deepest)); }
  };
  const goOnRef = useRef(goOn);
  goOnRef.current = goOn;
  const keyRef = useRef<(k: number) => void>(() => {});
  keyRef.current = (k) => { if (!q || over) return; if (!sure) { if (SURE[k]) setSure(SURE[k]); } else if (picked === null && k < q.options.length) choose(k); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) keyRef.current(Number(e.key) - 1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const missed = useMemo(() => d.answers.filter((a) => !a.right).map((a) => deck[a.index]), [d.answers, deck]);
  if (failed) return <NoConnection onRetry={retry} />;
  if (loading) return <Loading label={t.common.loading} />;
  const last = d.answers.at(-1);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <BackLink to={back} label={tg.title} />
      {!deck.length ? <Alert>{tg.notEnough}</Alert> : (
        <>
          <DiveScene depth={over ? d.deepest : d.depth} face={over ? 'starry' : picked === null ? (order ? 'thinking' : 'happy') : last?.right ? 'happy' : 'surprised'} />

          {!order && (
            <section className="space-y-4 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
              <h1 className="font-display text-2xl font-bold">{td.name}</h1>
              <p>{td.intro}</p>
              {best > 0 && <p className="text-sm text-muted">{td.best(best)}</p>}
              <Button size="lg" onClick={start}>{td.go}</Button>
            </section>
          )}

          {order && !over && q && (
            <section className="space-y-4 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
              <p className="text-sm font-semibold text-muted">{td.question(at + 1, order.length)} · <span dir="auto">{q.from}</span></p>
              <h1 data-question ref={focus} tabIndex={-1} className="text-xl font-semibold leading-snug outline-none" dir="auto"><RichInline text={q.prompt} /></h1>

              {!sure ? (
                <div className="space-y-3">
                  <p id="how-sure" className="text-muted">{td.think}</p>
                  <div role="group" aria-labelledby="how-sure" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {SURE.map((s) => (
                      <button key={s} type="button" onClick={() => setSure(s)}
                        className="pressable flex min-h-16 items-center justify-between gap-2 rounded-2xl border border-line px-4 py-3 text-start transition-colors hover:border-brand-400 hover:bg-surface-2 sm:flex-col sm:items-start sm:justify-center">
                        <span className="font-bold">{td.sure[s]}</span>
                        <span className="text-sm text-muted">{td.stakes(METRES[s].right, -METRES[s].wrong)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="animate-fade-in space-y-3">
                  <p className="text-sm text-muted">{td.sure[sure]} · {td.pick}</p>
                  <div className="grid gap-2">
                    {q.options.map((o, i) => {
                      const shown = picked !== null, right = shown && i === q.correct, wrong = shown && i === picked && !right;
                      return (
                        <button key={i} type="button" aria-disabled={shown} onClick={() => choose(i)}
                          className={cn('flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-start transition-colors',
                            !shown && 'pressable border-line hover:border-brand-400 hover:bg-surface-2',
                            right && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40', wrong && 'border-coral-400 bg-coral-50 dark:bg-coral-500/15',
                            shown && !right && !wrong && 'cursor-default border-line opacity-60')}>
                          <span aria-hidden="true" className={cn('flex size-7 shrink-0 items-center justify-center rounded-lg text-sm font-semibold', right ? 'bg-emerald-600 text-white' : wrong ? 'bg-coral-600 text-white' : 'bg-surface-2')}>
                            {right ? <Check className="size-4" /> : wrong ? <X className="size-4" /> : i + 1}
                          </span>
                          <span className="min-w-0 flex-1" dir="auto"><RichInline text={o} /></span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div aria-live="polite">
                {picked !== null && last && (
                  <div className="animate-fade-in space-y-3">
                    <p className="font-semibold">{last.right ? td.down(change) : td.up(-change)}{!last.right && <span className="sr-only"> {tg.answerWas} <RichInline text={q.options[q.correct]} /></span>}</p>
                    {!last.right && last.sure === 'certain' && <p className="text-muted">{td.surprise}</p>}
                    {latest.map((id) => <Sight key={id} id={id} />)}
                    <Button onClick={() => goOnRef.current()} icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{n < order.length ? td.next : td.surface}</Button>
                  </div>
                )}
              </div>
            </section>
          )}

          {over && (
            <section className="animate-fade-in space-y-6 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
              <div>
                <h1 ref={focus} tabIndex={-1} className="font-display text-3xl font-bold outline-none">{td.done(d.deepest)}</h1>
                <p className="text-muted">{record ? td.newBest : td.best(best)} · {tg.answered(d.answers.filter((a) => a.right).length, n)}</p>
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-lg font-bold">{td.felt}</h2>
                <ul className="space-y-2">
                  {tally(d).map((x) => (
                    <li key={x.sure} className="flex items-center gap-3">
                      <span className="w-28 shrink-0 text-sm font-semibold">{td.said[x.sure]}</span>
                      <span aria-hidden="true" className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full bg-brand-600" style={{ width: `${(x.right / x.said) * 100}%` }} /></span>
                      <span className="shrink-0 text-sm text-muted">{td.ofSaid(x.right, x.said)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {missed.length > 0 && (
                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold">{tg.missed}</h2>
                  <ul className="divide-y divide-line">
                    {missed.map((m, i) => (
                      <li key={i} className="py-2.5" dir="auto"><RichInline text={m.prompt} /><br /><strong className="font-semibold"><RichInline text={m.options[m.correct]} /></strong></li>
                    ))}
                  </ul>
                </div>
              )}
              {sights.length > 0 && (
                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold">{td.seen}</h2>
                  <p className="text-sm text-muted">{td.found(seenBefore().length, SIGHTS.length)}</p>
                  <ul className="flex flex-wrap gap-2">
                    {sights.map((id) => (
                      <li key={id} className="flex items-center gap-2 rounded-full bg-brand-950 px-3 py-1.5 text-sm font-semibold text-white">
                        <span aria-hidden="true" className="size-2 rounded-full bg-accent-400" />{td.sights[id][0]}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button icon={<RotateCcw className="size-4" />} onClick={start}>{td.again}</Button>
                <Link to={back} className={cn(linkButton, 'border border-line bg-surface hover:bg-surface-2')}>{tg.all}</Link>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}

const Sight = ({ id }: { id: SightId }) => {
  const { t } = useI18n();
  const [name, fact] = t.game.dive.sights[id];
  return (
    <div className="flex gap-3 rounded-2xl bg-brand-950 p-4 text-white">
      <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-full bg-accent-400" />
      <div className="min-w-0"><p className="font-bold">{name} · <span className="font-normal">{t.game.dive.m(SIGHTS.find((s) => s.id === id)!.at)}</span></p><p className="text-sm text-white/85">{fact}</p></div>
    </div>
  );
};
