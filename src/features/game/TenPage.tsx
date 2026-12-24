import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, Check, Dots, LayoutGrid, Minus, Plus, RotateCcw, Volume2, X } from '@/ui/icons';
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
import { gradeBand } from '@shared/grades';
import { ROUNDS, TEN_PARTS, answerOf, choicesOf, dotsOf, makeRound, placeOf, type TenPart, type TenTask } from '@shared/ten';
import { GameHead } from './GameHead';
import { TEN_TEXTS, type TenTexts } from './tenTexts';

/** For children who can't read the words yet. */
const ICONS = { count: Dots, ten: LayoutGrid, add: Plus, take: Minus };

/** Make ten: dots in a frame of ten, for children who start with numbers. Needs no reading and no lectures, and has no clock. */
export default function TenPage() {
  const { t, locale } = useI18n();
  const tx = TEN_TEXTS[locale];
  const { profile } = useAuth();
  useHideTabBar();
  // `?part=take`: from a topic in Learn.
  const [params] = useSearchParams();
  const [part, setPart] = useState<TenPart>(() => TEN_PARTS.find((p) => p === params.get('part')) ?? (!profile || profile.grade === 'k' ? 'count' : gradeBand(profile.grade) === 'early' ? 'ten' : 'add'));
  const [round, setRound] = useState(0);
  const tasks = useMemo(() => makeRound(part), [part, round]);
  const [at, setAt] = useState(0);
  const voice = useSayLines();
  const go = (p: TenPart) => { voice.stop(); setPart(p); setAt(0); setRound((r) => r + 1); };
  const next = () => {
    if (at + 1 === ROUNDS) { play('done'); track({ quizzes: 1 }); voice.auto([tx.done, tx.doneBody[part]]); }
    setAt((n) => n + 1);
  };
  const over = at >= ROUNDS;
  const after = TEN_PARTS[(TEN_PARTS.indexOf(part) + 1) % TEN_PARTS.length];
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (over) title.current?.focus({ preventScroll: true }); }, [over]);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <GameHead name={t.game.ten.name} />
      <Segmented<TenPart> fill even={false} label={tx.part} value={part} onChange={go} options={TEN_PARTS.map((p) => ({ value: p, label: tx.parts[p], icon: ICONS[p], sign: p === 'add' || p === 'take' }))} />
      {over ? (
        <section className="animate-fade-in space-y-4 rounded-[var(--radius-card)] bg-surface p-6 text-center shadow-[var(--shadow-soft)]">
          <LiveWave expression="starry" size={120} className="mx-auto" />
          <h2 ref={title} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done}</h2>
          <p className="text-lg text-muted">{tx.doneBody[part]}</p>
          <div className="flex flex-col gap-2">
            <Button size="xl" onClick={() => go(after)}>{tx.then[part]}</Button>
            <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(part)}>{tx.again}</Button>
          </div>
        </section>
      ) : <Task key={`${part}${round}${at}`} task={tasks[at]} at={at} tx={tx} voice={voice} onNext={next} />}
    </div>
  );
}

const Task = ({ task, at, tx, voice, onNext }: { task: TenTask; at: number; tx: TenTexts; voice: ReturnType<typeof useSayLines>; onNext: () => void }) => {
  const { part, a, b } = task;
  const answer = answerOf(task);
  const frames = part === 'add' || a > 10 ? 2 : 1;
  /** What stands above ten when dots are taken away. */
  const loose = part === 'take' ? a - 10 : 0;
  /** Dots or empty places the child touched, in that order: each shows its number. */
  const [touched, setTouched] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  /** Taking dots away after a miss: what is gone matters more than what was wrong. */
  const [busy, setBusy] = useState(false);
  const [right, setRight] = useState(false);
  const [filled, setFilled] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null);
  const ask = part === 'add' || part === 'take' ? tx.ask[part](a, b) : tx.ask[part];
  const aloud = part === 'take' ? tx.takeAloud(a, b) : ask.replace(/[\u2066\u2069]/g, '');
  const yes = part === 'count' ? tx.yes.count(a) : tx.yes[part](a, b);
  const why = part === 'add' ? tx.why(a, b) : part === 'take' ? tx.whyTake(a, b) : '';
  // Two misses, and every dot says its number: the last one is the answer.
  const told = wrong.length > 1;

  const asked = useRef(false);
  useEffect(() => { if (at > 0) heading.current?.focus({ preventScroll: true }); return () => { asked.current = false; }; }, []);
  useEffect(() => {
    if (!voice.ready || asked.current) return;
    asked.current = true;
    voice.auto([aloud]);
  }, [voice.ready]);
  useEffect(() => { if (right) onward.current?.focus({ preventScroll: true }); }, [right]);

  const touchPlace = (i: number) => {
    if (right || told) return;
    if (part === 'take') {
      // A dot that was taken away comes back when it is touched again.
      const back = touched.includes(i);
      if (!back && touched.length === b) return;
      play('turn');
      setBusy(true);
      setTouched((s) => (back ? s.filter((x) => x !== i) : [...s, i]));
      return;
    }
    if (touched.includes(i)) return;
    play('turn');
    setTouched((s) => [...s, i]);
  };
  /** Giving the number that went away is the most common slip in taking away. */
  const missed = (n: number, again: boolean) => (part === 'take' && n === b ? tx.thatWent(b) : again ? tx.notAgain(n) : tx.not(n));
  const choose = (n: number) => {
    if (right || wrong.includes(n)) return;
    asked.current = true;
    if (n === answer) {
      play('right');
      setRight(true); setFilled(true);
      voice.auto(why ? [yes, why] : [yes]);
      return;
    }
    play('wrong');
    if (wrong.length > 0) setFilled(true);
    voice.auto([missed(n, wrong.length > 0)]);
    setWrong((w) => [...w, n]); setBusy(false);
  };

  const dots = dotsOf(task);
  /** Dots that are gone. Once the answer is known they are always the last ones, so ten comes first. */
  const gone = part !== 'take' ? [] : right || told ? Array.from({ length: b }, (_, i) => a - b + i) : touched;
  const atTen = part === 'take' && touched.length === loose && touched.every((i) => i >= 10);
  // In "make ten" the free places are the ones to touch and count, in the others the dots.
  const things = part === 'ten' ? 10 : dots;
  const last = busy && !told ? undefined : wrong[wrong.length - 1];

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 ref={heading} tabIndex={-1} className="me-auto font-display text-2xl font-bold leading-tight outline-none"><span className="sr-only">{tx.step(at + 1, ROUNDS)}. </span>{ask}</h2>
        {voice.can && (
          <Button variant="secondary" size="icon" aria-label={voice.saying ? tx.stop : tx.say} title={voice.saying ? tx.stop : tx.say} onClick={() => { asked.current = true; voice.press([aloud]); }} className="shrink-0">
            {voice.saying ? <X className="size-5" /> : <Volume2 className="size-5" />}
          </Button>
        )}
      </div>

      {/* The frames always read from left to right, like the numbers. */}
      <div dir="ltr" role="group" aria-label={tx.frame} data-testid="frames" data-filled={filled || undefined}
        className="relative rounded-[var(--radius-card)] bg-[#0b2559] p-3 shadow-[var(--shadow-soft)] sm:p-4">
        {/* Two frames are smaller on a phone, so the numbers to choose from stay in sight. */}
        <div className={cn('relative', frames > 1 && 'mx-auto max-w-[13.5rem] sm:max-w-xs low:max-w-[10rem] short:max-w-[10.5rem]')}>
          {Array.from({ length: frames }, (_, f) => (
            <div key={f} aria-hidden="true" className={cn('grid grid-cols-5 overflow-hidden rounded-xl border-2 border-white/35', f > 0 && 'mt-3')}>
              {Array.from({ length: 10 }, (_, i) => <span key={i} className={cn('aspect-square border-white/20', i % 5 > 0 && 'border-s', i > 4 && 'border-t')} />)}
            </div>
          ))}
          {Array.from({ length: things }, (_, i) => {
            const free = part === 'ten' && i >= a;
            const [frame, place] = placeOf(task, i, filled);
            const away = gone.includes(i);
            const mark = part === 'take' ? -1 : touched.indexOf(i);
            const number = away ? 0 : right || told ? (part === 'ten' ? (free ? i - a + 1 : 0) : i + 1) : mark + 1;
            const solid = !away && (!free || mark >= 0 || right || told);
            const fixed = part === 'ten' && !free;
            const look = cn('flex size-[78%] items-center justify-center rounded-full font-display text-lg font-bold tabular-nums transition-[background-color,scale] duration-200 sm:text-2xl motion-reduce:transition-none',
              !solid ? 'border-2 border-dashed border-white/45' : free || (part === 'add' && i >= a) ? 'bg-accent-400 text-brand-950' : 'bg-[#3d98ff] text-[#0b2559]', mark >= 0 && 'scale-110');
            const spot = {
              transform: `translate(${(place % 5) * 100}%, calc(${(Math.floor(place / 5) + frame * 2) * 100}% + ${frame * 16}px))`,
            };
            const cls = 'absolute left-0 top-0 flex w-1/5 aspect-square items-center justify-center rounded-xl transition-transform duration-500 ease-[var(--ease-out)] motion-reduce:transition-none focus-visible:outline-white focus-visible:-outline-offset-4';
            return fixed ? <span key={i} role="img" aria-label={tx.dot} className={cls} style={spot}><span className={look} /></span> : (
              <button key={i} type="button" data-place={i} onClick={() => touchPlace(i)} className={cls} style={spot}
                aria-label={away ? tx.taken : number ? tx.numbered(number) : free ? tx.place : tx.dot}>
                <span className={look} aria-hidden="true">{number || ''}</span>
              </button>
            );
          })}
        </div>
      </div>

      {right ? (
        <div className="animate-fade-in space-y-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)]" role="status">
          <p className="flex items-start gap-3 font-display text-xl font-bold">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><Check className="size-5" weight="bold" aria-hidden="true" /></span>{yes}
          </p>
          {why && <p className="text-lg">{why}</p>}
        </div>
      ) : (
        <>
          <div className="flex min-h-11 items-center gap-3">
            <p role="status" className={cn('me-auto min-w-0', last ? 'font-semibold' : 'text-muted')}>{last ? missed(last, told) : part === 'add' ? '' : part !== 'take' ? tx.touch[part] : !touched.length ? tx.touch.take(b) : touched.length === b ? tx.allGone(b) : atTen ? tx.tenLeft(b - loose) : tx.gone(touched.length, b)}</p>
            {part === 'take' && !told && !touched.length && <Button variant="secondary" className="shrink-0" onClick={() => { play('turn'); setTouched(Array.from({ length: loose }, (_, i) => 10 + i)); }}>{tx.down}</Button>}
            {part === 'add' && !filled && <Button variant="secondary" className={cn('shrink-0', !last && 'mx-auto')} onClick={() => { play('turn'); setFilled(true); }}>{tx.fill}</Button>}
          </div>
          <div dir="ltr" role="group" aria-label={tx.choose} className="grid grid-cols-5 gap-2">
            {choicesOf(task).map((n) => (
              <button key={n} type="button" aria-disabled={wrong.includes(n) || undefined} onClick={() => choose(n)} data-answer={n}
                className={cn('relative flex h-14 items-center sm:h-16 short:h-12 justify-center rounded-2xl font-display text-2xl font-bold tabular-nums transition-[background-color,scale] duration-150',
                  wrong.includes(n) ? 'bg-surface-2 text-muted line-through' : 'bg-surface text-fg shadow-[0_3px_0_var(--color-line)] ring-1 ring-line hover:bg-surface-2 active:scale-95')}>
                {n}
              </button>
            ))}
          </div>
        </>
      )}
      {right && <Button ref={onward} size="xl" className="w-full" onClick={onNext}>{tx.next}<ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>}

      <ol className="flex justify-center gap-2" aria-hidden="true">
        {Array.from({ length: ROUNDS }, (_, i) => <li key={i} className={cn('size-3 rounded-full', i < at || (i === at && right) ? 'bg-accent-400' : i === at ? 'bg-brand-600' : 'bg-line')} />)}
      </ol>
    </section>
  );
};
