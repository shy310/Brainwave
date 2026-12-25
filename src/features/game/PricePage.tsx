import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Minus, Plus, RotateCcw } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { track } from '@/features/stats/activity';
import { MarketDrawing } from '@/features/videos/stage/MarketDrawing';
import { MARKET_WORDS, gap } from '@shared/market';
import { PRICE_MOST, PRICE_ROUNDS, PRICE_TOP, mixUp, priceRounds, type Effect, type PriceRound } from '@shared/priceGame';
import { GameHead } from './GameHead';
import { PRICE_TEXTS, type PriceTexts } from './priceTexts';
import { showAfter } from './showAfter';
import { Mark, Onward, board, card } from './tripParts';

const SIDES: [Effect, Effect][] = [['wantMore', 'sellMore'], ['wantLess', 'sellLess']];
const DEAREST_HERE = 20;

/** The right price: a story, whose minds it changes, and the price that fits then. Needs no lectures; nothing counts down. */
export default function PricePage() {
  const { t, locale } = useI18n();
  const tx = PRICE_TEXTS[locale];
  useHideTabBar();
  const [game, setGame] = useState(0);
  return (
    <div className="mx-auto max-w-2xl space-y-4 short:space-y-2 lg:max-w-4xl">
      <GameHead name={t.game.price.name} />
      <Rounds key={game} tx={tx} onAgain={() => setGame(game + 1)} />
    </div>
  );
}

const Rounds = ({ tx, onAgain }: { tx: PriceTexts; onAgain: () => void }) => {
  const [rounds] = useState(() => priceRounds());
  const [n, setN] = useState(0);
  const [first, setFirst] = useState(0);
  if (n >= PRICE_ROUNDS) return <Done tx={tx} title={tx.done(first, PRICE_ROUNDS)} onAgain={onAgain} />;
  return <Round key={n} n={n} round={rounds[n]} tx={tx} onNext={(right) => { if (right) setFirst(first + 1); setN(n + 1); }} />;
};
const Done = ({ tx, title, onAgain }: { tx: PriceTexts; title: string; onAgain: () => void }) => {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { play('done'); track({ quizzes: 1 }); head.current?.focus({ preventScroll: true }); }, []);
  return (
    <section className={cn(card, 'animate-fade-in space-y-5 text-center')}>
      <LiveWave expression="starry" size={104} className="mx-auto" />
      <div>
        <h2 ref={head} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{title}</h2>
        <p className="mx-auto mt-1 max-w-prose text-muted">{tx.doneBody}</p>
      </div>
      <div className="mx-auto flex max-w-md flex-col gap-2">
        <Button size="lg" icon={<RotateCcw className="size-4" />} onClick={onAgain}>{tx.again}</Button>
        <Link to="/videos/example-tickets" className={cn(linkButton, 'h-auto min-h-11 py-2 text-brand-700 hover:bg-surface-2 dark:text-brand-300')}>{tx.lesson}</Link>
      </div>
    </section>
  );
};

const Round = ({ n, round, tx, onNext }: { n: number; round: PriceRound; tx: PriceTexts; onNext: (right: boolean) => void }) => {
  const { locale } = useI18n();
  const { effect, old, next } = round, same = effect === 'same';
  const [step, setStep] = useState<'why' | 'price' | 'over'>('why');
  const [picked, setPicked] = useState<Effect[]>([]);
  const [price, setPrice] = useState(old);
  /** The prices that were tried, and whether the last one still stands. */
  const [tried, setTried] = useState<number[]>([]), [judged, setJudged] = useState(false);
  const [shown, setShown] = useState(false);
  const head = useRef<HTMLHeadingElement>(null), top = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null), slide = useRef<HTMLInputElement>(null), go = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (n > 0) head.current?.focus({ preventScroll: true }); }, [n]);
  useEffect(() => { if (step === 'over') showAfter(top.current, onward.current); if (step === 'price') { showAfter(top.current, go.current); slide.current?.focus({ preventScroll: true }); } }, [step]);

  const choose = (e: Effect) => {
    if (picked.includes(e)) return;
    const all = [...picked, e], right = e === effect;
    play(right ? 'right' : 'wrong');
    setPicked(all);
    // Two hints, then the picture shows it.
    if (!right && all.length < 3) return;
    if (!right) setShown(true);
    if (same) setPrice(next);
    setStep(same ? 'over' : 'price');
  };
  const move = (p: number) => { setPrice(Math.max(0, Math.min(DEAREST_HERE, p))); setJudged(false); };
  const tryIt = () => {
    const fits = gap(round.after, price) === 0;
    play(fits ? 'right' : 'wrong');
    setTried([...tried, price]); setJudged(true);
    if (fits) setStep('over');
  };
  const moved = step !== 'why' && !same;
  const words = { ...MARKET_WORDS[locale], wants: tx.buyers, sells: tx.sellers };
  const last = picked.at(-1), wrong = last && last !== effect ? last : null;
  const option = (e: Effect) => {
    const no = picked.includes(e);
    return (
      <button key={e} type="button" aria-disabled={no || undefined} data-effect={e} onClick={() => choose(e)}
        className={cn('flex min-h-14 w-full items-center gap-2.5 rounded-2xl border bg-surface px-3 py-2.5 text-start font-medium leading-snug shadow-[var(--shadow-soft)] transition-colors sm:px-4', no ? 'border-coral-600 text-muted' : 'border-line hover:bg-surface-2')}>
        {no ? <Mark ok={false} /> : e !== 'same' && <span className={cn('size-3 shrink-0 rounded-full border border-navy-900/40', e.startsWith('want') ? 'bg-[#80b8ff]' : 'bg-accent-400')} aria-hidden="true" />}
        <span className="min-w-0">{tx.options[e]}</span>
      </button>
    );
  };
  return (
    <section className="space-y-3 short:space-y-2 lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-6 lg:space-y-0">
      <div className="space-y-3 short:space-y-2">
        <div>
          <p className="text-sm text-muted">{tx.step(n + 1, PRICE_ROUNDS)} · {tx.goods[round.good]}</p>
          <h2 ref={head} tabIndex={-1} className="text-pretty font-display text-xl font-bold outline-none short:text-lg">{same ? tx.same[round.good](old, next) : tx.story[round.good][effect]}</h2>
        </div>
        <div ref={top} className={board}>
          <div className="relative aspect-[2/1] [container-type:inline-size]" role="img" aria-label={`${tx.picture}: ${words.told(moved ? round.after : round.before)}`}>
          <MarketDrawing market={moved ? round.after : round.before} before={moved ? round.before : undefined} price={price} words={words} names={['', '']} top={PRICE_TOP} most={PRICE_MOST}
            still token="tag" live={step === 'price'} counts={step !== 'price' || judged} />
          </div>
        </div>
      </div>
      <div className="space-y-3 short:space-y-2">
        {step === 'why' && (
          <>
            <h3 className="font-display text-lg font-bold">{tx.ask}</h3>
            {wrong && <p role="status" className={cn(card, 'animate-fade-in')}>{tx.mix[mixUp(effect, wrong)]}</p>}
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">{SIDES.flat().map(option)}<div className="col-span-full">{option('same')}</div></div>
          </>
        )}
        {step === 'price' && !same && (
          <>
            <div role="status" className={cn(card, 'animate-fade-in space-y-1')}>
              {judged ? <p>{tx.off(price, gap(round.after, price))}</p> : tried.length === 0 && <><p>{shown ? tx.shown : tx.yes} {tx.right[effect]}</p><p>{tx.now(old, gap(round.after, old))}</p></>}
              {!judged && tried.length > 0 && <p className="font-semibold">{tx.coins(price)}</p>}
            </div>
            <h3 className="font-display text-lg font-bold">{tx.set}</h3>
            <div className="flex items-center gap-2" dir="ltr">
              <Button size="icon" variant="secondary" aria-label={tx.lower} disabled={price <= 0} onClick={() => move(price - 1)}><Minus className="size-5" /></Button>
              <input ref={slide} type="range" min={0} max={DEAREST_HERE} step={1} value={price} onChange={(e) => move(Number(e.target.value))} aria-label={tx.price} aria-valuetext={tx.coins(price)} className="h-11 min-w-0 flex-1 cursor-pointer accent-brand-600" />
              <Button size="icon" variant="secondary" aria-label={tx.higher} disabled={price >= DEAREST_HERE} onClick={() => move(price + 1)}><Plus className="size-5" /></Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button ref={go} size="lg" className="flex-1" disabled={judged || (tried.length === 0 && price === old)} onClick={tryIt}>{tx.tryIt}</Button>
              {tried.length > 2 && <Button size="lg" variant="ghost" onClick={() => { setPrice(next); setShown(true); setJudged(true); setStep('over'); }}>{tx.show}</Button>}
            </div>
          </>
        )}
        {step === 'over' && (
          <>
            <div role="status" className={cn(card, 'flex animate-fade-in items-start gap-3')}>
              {!shown && <Mark ok />}<p className="pt-0.5">{same ? <>{shown ? tx.shown : tx.yes} {tx.stays(gap(round.after, next))}</> : tx.fits(next, old)}</p>
            </div>
            <Button ref={onward} size="lg" className="w-full" onClick={() => onNext(picked.length === 1 && tried.length <= 1 && !shown)}>{n + 1 === PRICE_ROUNDS ? tx.result : tx.next}<Onward /></Button>
          </>
        )}
      </div>
    </section>
  );
};
