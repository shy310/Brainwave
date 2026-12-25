import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, Check, RotateCcw, Volume2, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSayLines } from '@/features/media/useSayLines';
import { track } from '@/features/stats/activity';
import { PICTURE } from '@/features/videos/pictures';
import { COINS, COIN_PARTS, COIN_ROUNDS, PURSE, fewest, makeTasks, moreSlip, total, type Coin, type CoinPart, type CoinTask, type Side } from '@shared/coins';
import type { Locale } from '@shared/locales';
import { COIN_TEXTS, money, spokenMoney, sum, type CoinTexts } from './coinTexts';
import { GameHead } from './GameHead';
import { showAfter } from './showAfter';

const LOOK: Record<Coin['look'], [face: string, rim: string, middle?: string]> = { copper: ['#d98a56', '#8f4a20'], silver: ['#dfe6f0', '#7d8ba3'], gold: ['#f6cf6b', '#a87812'], ring: ['#dfe6f0', '#7d8ba3', '#f6cf6b'] };
/** A coin as big as it really is beside the others. The number is always the clearest thing on it. */
const Money = ({ value, locale, size = 1 }: { value: number; locale: Locale; size?: number }) => {
  const { mm, look } = COINS[locale].find((c) => c.value === value)!, [face, rim, middle] = LOOK[look];
  return (
    <svg viewBox="0 0 50 50" style={{ width: `calc(var(--mm) * ${mm * size})`, height: `calc(var(--mm) * ${mm * size})` }} className="shrink-0" aria-hidden="true">
      <circle cx="25" cy="25" r="23.5" fill={face} stroke={rim} strokeWidth="2.5" />
      <circle cx="25" cy="25" r={middle ? 16.5 : 19.5} fill={middle ?? 'none'} stroke={rim} strokeOpacity="0.55" strokeWidth="1.2" />
      <text x="25" y="25" dy="0.36em" textAnchor="middle" fill="#0b2559" className="font-display" fontWeight="800" fontSize={value > 9 ? 21 : 25}>{value}</text>
    </svg>
  );
};

/** Wave's shop: what coins are worth, paying and giving change. Needs no lectures, and nobody is timed. */
export default function CoinsPage() {
  const { t, locale } = useI18n();
  const tx = COIN_TEXTS[locale];
  const { profile } = useAuth();
  useHideTabBar();
  const [params] = useSearchParams();
  const [part, setPart] = useState<CoinPart>(() => COIN_PARTS.find((p) => p === params.get('part')) ?? (!profile || profile.grade === 'k' || profile.grade === '1' ? 'more' : profile.grade === '2' ? 'pay' : 'change'));
  const [round, setRound] = useState(0);
  const tasks = useMemo(() => makeTasks(part, locale), [part, round, locale]);
  const [at, setAt] = useState(0);
  const voice = useSayLines();
  const go = (p: CoinPart) => { voice.stop(); setPart(p); setAt(0); setRound((r) => r + 1); };
  const over = at >= COIN_ROUNDS;
  const next = () => {
    if (at + 1 === COIN_ROUNDS) { play('done'); track({ quizzes: 1 }); voice.auto([tx.done, tx.doneBody[part]]); }
    setAt((n) => n + 1);
  };
  const after = COIN_PARTS[(COIN_PARTS.indexOf(part) + 1) % COIN_PARTS.length];
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (over) title.current?.focus({ preventScroll: true }); }, [over]);

  return (
    <div className="mx-auto max-w-md space-y-4 short:space-y-2 low:space-y-2">
      <GameHead name={t.game.coins.name} />
      <Segmented<CoinPart> fill even={false} label={tx.part} value={part} onChange={go} options={COIN_PARTS.map((p) => ({ value: p, label: tx.parts[p] }))} />
      {over ? (
        <section className="animate-fade-in space-y-4 rounded-[var(--radius-card)] bg-surface p-5 text-center shadow-[var(--shadow-soft)]">
          <LiveWave expression="happy" size={96} className="mx-auto" />
          <h2 ref={title} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done}</h2>
          <p className="text-lg text-muted">{tx.doneBody[part]}</p>
          {part !== 'more' && (
            <ul className="flex flex-wrap justify-center gap-3" aria-hidden="true">
              {tasks.map((x, i) => { if (x.part === 'more') return null; const Look = PICTURE[x.good]; return <li key={i} className="flex size-14 items-center justify-center rounded-2xl bg-[#0b2559] text-accent-400"><Look className="size-8" weight="fill" /></li>; })}
            </ul>
          )}
          <div className="flex flex-col gap-2">
            <Button size="xl" onClick={() => go(after)}>{tx.then[part]}</Button>
            <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(part)}>{tx.again}</Button>
          </div>
          <p className="text-sm text-muted">{tx.note}</p>
        </section>
      ) : <Task key={`${part}${round}${at}${locale}`} task={tasks[at]} at={at} tx={tx} voice={voice} onNext={next} />}
    </div>
  );
}

const Task = ({ task, at, tx, voice, onNext }: { task: CoinTask; at: number; tx: CoinTexts; voice: ReturnType<typeof useSayLines>; onNext: () => void }) => {
  const { locale } = useI18n();
  /** Places in the purse, or for change the coins themselves: a till has enough of each. */
  const [laid, setLaid] = useState<number[]>([]);
  const [wrong, setWrong] = useState<Side[]>([]);
  const [misses, setMisses] = useState(0);
  const [note, setNote] = useState('');
  const [over, setOver] = useState<'right' | 'told' | null>(null);
  const heading = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null), stand = useRef<HTMLDivElement>(null);
  const values = COINS[locale].map((c) => c.value), purse = PURSE[locale];
  const coins = task.part === 'pay' ? laid.map((i) => purse[i]) : laid;
  const paid = task.part === 'change' ? total(task.paid) : 0;

  /** The same sentences to show and to say. */
  const lines = (m: (n: number) => string) => ({
    ask: task.part === 'more' ? tx.more : task.part === 'pay' ? tx.pay(m(task.price)) : tx.change(m(task.price), m(paid)),
    why: (given: number[]) => {
      if (task.part === 'more') { const a = total(task.left), b = total(task.right); return a === b ? tx.sameWhy(m(a)) : tx.moreWhy(m(Math.max(a, b)), m(Math.min(a, b))); }
      if (task.part === 'pay') { const best = fewest(task.price, values, purse)!; return `${given.length > 1 ? tx.payWhy(sum(given), m(task.price)) : ''} ${best.length < given.length ? tx.fewer(sum(best)) : ''}`.trim(); }
      let n = task.price;
      return tx.changeWhy(m(task.price), given.map((c) => { n += c; return String(n); }).join(', '), m(total(given)));
    },
    miss: () => {
      const have = total(coins);
      if (task.part === 'pay') return have > task.price ? tx.over(m(have), m(have - task.price)) : tx.under(m(have), m(task.price - have));
      if (task.part === 'change') return task.price + have > paid ? tx.changeOver(m(task.price + have), m(paid)) : tx.changeUnder(m(task.price + have), m(paid));
      return '';
    },
  });
  const shown = lines((n) => money(n, locale)), said = lines((n) => spokenMoney(n, locale));

  const asked = useRef(false);
  useEffect(() => { if (at > 0) heading.current?.focus({ preventScroll: true }); return () => { asked.current = false; }; }, []);
  useEffect(() => { if (voice.ready && !asked.current) { asked.current = true; voice.auto([said.ask]); } }, [voice.ready]);
  useEffect(() => { if (over) showAfter(stand.current, onward.current); }, [over]);

  const end = (how: 'right' | 'told', given: number[]) => {
    asked.current = true;
    play(how === 'right' ? 'right' : 'wrong');
    setOver(how); setNote('');
    voice.auto([how === 'right' ? tx.yes : tx.told, said.why(given)]);
  };
  const choose = (side: Side) => {
    if (task.part !== 'more' || wrong.includes(side)) return;
    const slip = moreSlip(task, side, locale);
    if (!slip) { end('right', []); return; }
    setWrong((w) => [...w, side]);
    if (wrong.length) { end('told', []); return; }
    play('wrong'); setNote(tx.slips[slip]); voice.auto([tx.slips[slip]]);
  };
  const check = () => {
    if (task.part === 'more') return;
    const need = task.part === 'pay' ? task.price : paid - task.price;
    if (total(coins) === need) { end('right', coins); return; }
    if (misses) {
      const best = fewest(need, values, task.part === 'pay' ? purse : undefined)!;
      if (task.part === 'pay') { const left = purse.map((v, i) => ({ v, i })); setLaid(best.map((v) => left.splice(left.findIndex((x) => x.v === v), 1)[0].i)); } else setLaid([...best].reverse());
      end('told', task.part === 'pay' ? best : [...best].reverse());
      return;
    }
    play('wrong'); setMisses(1); setNote(shown.miss()); voice.auto([said.miss()]);
  };
  const move = (next: number[]) => { play('turn'); setNote(''); setLaid(next); };
  /** Counting on from the price is shown at first, and later once it is needed. */
  const count = task.part === 'change' && (at < 2 || misses > 0 || over) ? tx.upTo(money(task.price + total(coins), locale)) : task.part === 'pay' && (misses > 0 || over) ? tx.soFar(money(total(coins), locale)) : '';
  const Good = task.part === 'more' ? null : PICTURE[task.good];
  const cell = 'flex size-14 items-center justify-center rounded-full transition-[scale,opacity] duration-150 active:scale-90 short:size-11 sm:size-16 low:size-11';

  return (
    <section className="space-y-3 [--mm:2.2px] short:space-y-2 short:[--mm:1.8px] sm:[--mm:2.5px] low:space-y-2 low:[--mm:1.8px]">
      <div className="flex items-center gap-3">
        <h2 ref={heading} tabIndex={-1} className="me-auto text-balance font-display text-2xl font-bold leading-tight outline-none short:text-lg"><span className="sr-only">{tx.step(at + 1, COIN_ROUNDS)}. </span>{shown.ask}</h2>
        {voice.can && (
          <Button variant="secondary" size="icon" aria-label={voice.saying ? tx.stop : tx.say} title={voice.saying ? tx.stop : tx.say} onClick={() => { asked.current = true; voice.press([note ? said.miss() || note : said.ask]); }} className="shrink-0">
            {voice.saying ? <X className="size-5" /> : <Volume2 className="size-5" />}
          </Button>
        )}
      </div>

      {task.part === 'more' ? (
        <div ref={stand} className="space-y-2">
          <div dir="ltr" role="group" aria-label={tx.more} className="grid grid-cols-2 gap-2">
            {(['left', 'right'] as const).map((side) => (
              <button key={side} type="button" data-side={side} aria-disabled={Boolean(over) || wrong.includes(side) || undefined} onClick={() => { if (!over) choose(side); }}
                aria-label={tx.holds(tx[side], task[side].map((v) => money(v, locale)).join(', '))}
                className={cn('relative flex min-h-48 flex-wrap content-center items-center justify-center gap-2 rounded-[var(--radius-card)] bg-[#0b2559] p-3 pb-9 transition-[opacity,box-shadow,scale] duration-150 short:min-h-36',
                  over && task.answer === side ? 'ring-4 ring-accent-400' : wrong.includes(side) ? 'opacity-55' : !over && 'hover:bg-[#12337a] active:scale-[0.98]')}>
                {task[side].map((v, i) => <Money key={i} value={v} locale={locale} size={1.3} />)}
                {over && <bdi className="absolute inset-x-0 bottom-2 text-center font-display text-lg font-bold text-white">{money(total(task[side]), locale)}</bdi>}
              </button>
            ))}
          </div>
          {!over && <Button size="lg" variant="secondary" className={cn('w-full', wrong.includes('same') && 'line-through opacity-55')} data-side="same" aria-disabled={wrong.includes('same') || undefined} onClick={() => choose('same')}>{tx.same}</Button>}
        </div>
      ) : (
        <div ref={stand} className="overflow-hidden rounded-[var(--radius-card)] bg-[#0b2559] text-white shadow-[var(--shadow-soft)]">
          {/* The awning of the stand. */}
          <div className="h-5 bg-[repeating-linear-gradient(90deg,#0064e6_0_1.75rem,#fff_1.75rem_3.5rem)] short:h-3" aria-hidden="true" />
          <div className="flex items-center gap-3 p-3 short:py-1.5 low:py-1.5">
            {Good && <Good className="size-14 text-accent-400 short:size-10" weight="fill" aria-hidden="true" />}
            <bdi className="rounded-lg bg-white px-3 py-1 font-display text-xl font-bold text-[#0b2559]">{money(task.price, locale)}</bdi>
            {task.part === 'change' && <span className="flex items-center" aria-hidden="true">{task.paid.map((v, i) => <Money key={i} value={v} locale={locale} size={0.85} />)}</span>}
            <LiveWave expression={over ? 'happy' : 'neutral'} size={48} className="ms-auto shrink-0" />
          </div>
          <div role="group" aria-label={tx.counter} className="min-h-[6.5rem] bg-[#7a4a21] p-2 short:min-h-[4.5rem] low:min-h-[4.5rem]" data-testid="counter" data-total={total(coins)}>
            <p className="flex min-h-6 justify-between px-1 text-sm font-semibold"><span>{tx.counter}</span><bdi className="tabular-nums">{count}</bdi></p>
            <div dir="ltr" className="flex flex-wrap justify-center gap-0.5 short:gap-0">
              {coins.length === 0 && <p className="py-3 text-sm text-white">{tx.empty}</p>}
              {coins.map((v, i) => (over ? <span key={i} className={cell}><Money value={v} locale={locale} /></span>
                : <button key={i} type="button" className={cn(cell, 'animate-fade-in focus-visible:outline-white')} aria-label={`${tx.back}: ${tx.coin(money(v, locale))}`} onClick={() => move(laid.filter((_, k) => k !== i))}><Money value={v} locale={locale} /></button>))}
            </div>
          </div>
          {!over && (
            <div role="group" aria-label={task.part === 'pay' ? tx.purse : tx.till} className="p-2">
              <p className="px-1 text-sm font-semibold">{task.part === 'pay' ? tx.purse : tx.till}</p>
              <div dir="ltr" className="flex flex-wrap justify-center gap-0.5 short:gap-0">
                {(task.part === 'pay' ? purse : [...values].reverse()).map((v, i) => {
                  const gone = task.part === 'pay' && laid.includes(i), full = laid.length >= 10;
                  return <button key={i} type="button" data-coin={v} aria-disabled={gone || full || undefined} aria-label={tx.coin(money(v, locale))} onClick={() => { if (!gone && !full) move([...laid, task.part === 'pay' ? i : v]); }}
                    className={cn(cell, 'focus-visible:outline-white', gone && 'opacity-20')}><Money value={v} locale={locale} /></button>;
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div role="status">
        {over ? (
          <div className="animate-fade-in space-y-1 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)]">
            <p className="flex items-center gap-3 font-display text-xl font-bold">
              {over === 'right' && <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><Check className="size-5" weight="bold" aria-hidden="true" /></span>}
              {over === 'right' ? tx.yes : tx.told}
            </p>
            {shown.why(coins) && <p className="text-lg">{shown.why(coins)}</p>}
          </div>
        ) : <p className={cn('short:text-sm', note ? 'font-semibold' : 'text-muted')}>{note || (task.part === 'pay' ? tx.payHow : task.part === 'change' ? tx.changeHow : '')}</p>}
      </div>

      {over ? <Button ref={onward} size="xl" className="w-full" onClick={onNext}>{tx.next}<ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>
        : task.part !== 'more' && <Button size="xl" className="w-full" disabled={!laid.length} onClick={check}>{tx.ready}</Button>}

      <ol className="flex justify-center gap-2" aria-hidden="true">
        {Array.from({ length: COIN_ROUNDS }, (_, i) => <li key={i} className={cn('size-3 rounded-full', i < at || (i === at && over) ? 'bg-accent-400' : i === at ? 'bg-brand-600' : 'bg-line')} />)}
      </ol>
    </section>
  );
};
