import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, Check, RotateCcw, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { BackLink } from '@/ui/PageHeader';
import { track } from '@/features/stats/activity';
import { PartsDrawing } from '@/features/videos/stage/PartsDrawing';
import { PARTS, PICTURES, PICTURE_NAMES, askParts, partOf, type PictureId } from '@shared/parts';
import { JOBS, PARTS_TEXTS } from './partsTexts';
import { showAfter } from './showAfter';

const card = 'rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-6';

/** Name the part: a cell, a flower, a heart. First with the names, then without. Needs no lectures. */
export default function PartsPage() {
  const { t, locale } = useI18n();
  const tx = PARTS_TEXTS[locale];
  const [params, setParams] = useSearchParams();
  const asked = params.get('show'), picture = PICTURES.find((p) => p === asked);
  const [covered, setCovered] = useState(false);
  useHideTabBar();
  useEffect(() => setCovered(false), [picture]);
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {picture ? <BackLink to="/play/parts" label={t.game.parts.name} /> : <BackLink to="/play" label={t.game.title} />}
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{picture ? PICTURE_NAMES[locale][picture] : t.game.parts.name}</h1>
      {!picture ? (
        <section className="space-y-3">
          <h2 className="text-muted">{tx.choose}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {PICTURES.map((p) => (
              <li key={p}><button type="button" onClick={() => setParams({ show: p })} className="group w-full overflow-hidden rounded-[var(--radius-card)] bg-surface text-start shadow-[var(--shadow-soft)] transition-transform active:scale-[0.98]">
                <span className="block bg-[#0b2559] p-3"><svg viewBox="-1 -1 52 52" className="mx-auto aspect-square w-full max-w-44 overflow-hidden" aria-hidden="true"><PartsDrawing picture={p} /></svg></span>
                <span className="block px-3 py-2.5 font-semibold leading-snug">{PICTURE_NAMES[locale][p]}</span>
              </button></li>
            ))}
          </ul>
        </section>
      ) : covered ? <Asked key={picture} picture={picture} onNames={() => setCovered(false)} onOther={() => setParams({})} /> : <Named key={picture} picture={picture} onStart={() => setCovered(true)} />}
    </div>
  );
}

/** On a phone it stays in sight while the names below are scrolled. */
const Board = ({ picture, lit, mark, children }: { picture: PictureId; lit: string | null; mark?: string; children?: ReactNode }) => (
  <div className="rounded-[var(--radius-card)] bg-[#0b2559] p-3 text-white shadow-[var(--shadow-soft)]">
    <svg viewBox="-1 -1 52 52" className="mx-auto block aspect-square w-full max-w-[min(26rem,34dvh)] overflow-hidden md:max-w-[26rem]" aria-hidden="true"><PartsDrawing picture={picture} lit={lit} mark={mark} /></svg>
    {children}
  </div>
);
const layout = 'grid grid-cols-1 items-start gap-4 md:grid-cols-2';

/** With the names: tap one to see where it is and what it does. */
const Named = ({ picture, onStart }: { picture: PictureId; onStart: () => void }) => {
  const { locale } = useI18n();
  const tx = PARTS_TEXTS[locale];
  const [lit, setLit] = useState<string | null>(null);
  return (
    <div className={layout}>
      <div className="sticky top-18 z-10">
        <Board picture={picture} lit={lit}>
          <p className="mx-auto mt-2 min-h-[4.5em] max-w-[26rem] leading-normal" role="status">{lit ? <><strong className="text-accent-400">{partOf(picture, lit)!.name[locale]}</strong>: {JOBS[locale][lit]}</> : tx.tap}</p>
        </Board>
      </div>
      <div className={cn(card, 'space-y-4')}>
        <h2 className="font-display text-xl font-bold">{tx.look}</h2>
        <ul className="flex flex-wrap gap-2">
          {PARTS[picture].map((p) => (
            <li key={p.id}><button type="button" aria-pressed={lit === p.id} onClick={() => setLit(p.id)}
              className={cn('min-h-11 rounded-full border px-3.5 py-1.5 text-start text-sm font-semibold leading-snug transition-colors', lit === p.id ? 'border-accent-400 bg-accent-400 text-brand-950' : 'border-line bg-surface hover:bg-surface-2')}>{p.name[locale]}</button></li>
          ))}
        </ul>
        <Button size="lg" onClick={onStart}>{tx.start}</Button>
        <p className="text-sm text-muted">{tx.note[picture] ? `${tx.note[picture]} ` : ''}{tx.simple}</p>
      </div>
    </div>
  );
};

/** Without the names. What was missed comes once more at the end. */
const Asked = ({ picture, onNames, onOther }: { picture: PictureId; onNames: () => void; onOther: () => void }) => {
  const { locale } = useI18n();
  const tx = PARTS_TEXTS[locale], jobs = JOBS[locale], all = PARTS[picture].length;
  const [asks, setAsks] = useState(() => askParts(picture));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const over = at >= asks.length, ask = asks[Math.min(at, asks.length - 1)], done = picked !== null;
  const names = useMemo(() => new Map(PARTS[picture].map((p) => [p.id, p.name[locale]])), [picture, locale]);
  const board = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null), head = useRef<HTMLHeadingElement>(null);

  useEffect(() => { if (done) showAfter(board.current, onward.current); }, [done, at]);
  useEffect(() => { head.current?.focus({ preventScroll: true }); if (over) { head.current?.scrollIntoView({ block: 'nearest' }); play('done'); track({ quizzes: 1 }); } }, [at, over]);

  const pick = (id: string) => {
    if (done) return;
    const ok = id === ask.part;
    play(ok ? 'right' : 'wrong');
    setPicked(id);
    if (!ok && at < all) { setMissed((m) => [...m, ask.part]); setAsks((a) => [...a, ...askParts(picture, Math.random, [ask.part])]); }
  };
  const next = () => { setPicked(null); setAt(at + 1); };
  const repeat = () => { setAsks(askParts(picture)); setAt(0); setMissed([]); };

  if (over) return (
    <section className={cn(card, 'animate-fade-in space-y-4')}>
      <h2 ref={head} tabIndex={-1} className="scroll-mt-24 font-display text-xl font-bold outline-none">{tx.done(all - missed.length, all)}</h2>
      {missed.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">{tx.missed}</h3>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {missed.map((id) => (
              <li key={id} className="flex items-center gap-3">
                <span className="shrink-0 rounded-2xl bg-[#0b2559] p-1.5"><svg viewBox="-1 -1 52 52" className="size-24 overflow-hidden" aria-hidden="true"><PartsDrawing picture={picture} lit={id} /></svg></span>
                <p className="min-w-0 text-sm"><strong className="block text-base">{names.get(id)}</strong>{jobs[id]}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button size="lg" onClick={onOther}>{tx.other}</Button>
        <Button size="lg" variant="secondary" onClick={repeat} icon={<RotateCcw className="size-4" />}>{tx.repeat}</Button>
      </div>
    </section>
  );
  return (
    <div className={layout}>
      <div ref={board}><Board picture={picture} lit={ask.part} mark={done ? undefined : '?'} /></div>
      <div className="space-y-3">
        <div className="flex items-baseline gap-3">
          {/* Someone who can't see the picture is asked by what the part does. */}
          <h2 ref={head} tabIndex={-1} className="me-auto font-display text-xl font-bold outline-none"><span aria-hidden="true">{tx.what}</span><span className="sr-only">{tx.byJob(jobs[ask.part])}</span></h2>
          <p className="text-sm text-muted">{at < all ? tx.count(at + 1, all) : tx.again}</p>
        </div>
        {/* On a phone the names nobody chose go away after the answer, so the picture, the reason and the button fit together. */}
        <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          {ask.options.map((id) => {
            const good = done && id === ask.part, bad = done && id === picked && !good;
            return (
              <button key={id} type="button" aria-disabled={done || undefined} onClick={() => pick(id)} data-option={id}
                className={cn('flex min-h-13 items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-start font-semibold leading-snug transition-colors',
                  done && !good && !bad && 'max-[419px]:hidden',
                  good ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-500/15' : bad ? 'border-coral-600 bg-coral-50 dark:bg-coral-500/15' : done ? 'border-line bg-surface text-muted' : 'border-line bg-surface hover:border-brand-600')}>
                <span className="min-w-0 flex-1">{names.get(id)}</span>
                {good && <Check className="size-5 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />}{bad && <X className="size-5 shrink-0 text-coral-700 dark:text-coral-300" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div role="status">{done && <p className="animate-fade-in"><strong>{picked === ask.part ? tx.right : tx.wrong(names.get(ask.part)!) + '.'}</strong> {jobs[ask.part]}</p>}</div>
        {done ? <Button ref={onward} size="lg" onClick={next} icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{at + 1 === asks.length ? tx.toResult : tx.next}</Button>
          : <Button variant="ghost" onClick={onNames}>{tx.names}</Button>}
      </div>
    </div>
  );
};
