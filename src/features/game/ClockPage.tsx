import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, Check, Minus, Plus, RotateCcw, Volume2, X } from '@/ui/icons';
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
import { CLOCK_PARTS, DAY, STEP, digital, hourOf, makeDay, minuteOf, readChoices, setSlip, timeWords, wrap, type ClockPart, type ClockTask, type Doing } from '@shared/clock';
import { ClockFace } from './ClockFace';
import { CLOCK_TEXTS, type ClockTexts } from './clockTexts';
import { GameHead } from './GameHead';
import { showAfter } from './showAfter';

const LOOKS: Record<Doing, keyof typeof PICTURE> = { up: 'sun', breakfast: 'bread', school: 'book', lunch: 'orange', play: 'ball', bed: 'moon' };
/** The sky behind the clock, from the morning to the night. */
const SKY: Record<Doing, string> = { up: 'bg-[#0b4a9e]', breakfast: 'bg-[#0052be]', school: 'bg-[#0064e6]', lunch: 'bg-[#0064e6]', play: 'bg-[#0b4a9e]', bed: 'bg-[#0b2559]' };

/** Wave's day: set a clock and read one, first with the short hand alone. Needs no lectures, and nobody is timed. */
export default function ClockPage() {
  const { t, locale } = useI18n();
  const tx = CLOCK_TEXTS[locale];
  const { profile } = useAuth();
  useHideTabBar();
  const [params] = useSearchParams();
  const [part, setPart] = useState<ClockPart>(() => CLOCK_PARTS.find((p) => p === params.get('part')) ?? (!profile || profile.grade === 'k' || profile.grade === '1' ? 'hour' : profile.grade === '2' ? 'half' : 'five'));
  const [round, setRound] = useState(0);
  const day = useMemo(() => makeDay(part), [part, round]);
  const [at, setAt] = useState(0);
  const voice = useSayLines();
  const go = (p: ClockPart) => { voice.stop(); setPart(p); setAt(0); setRound((r) => r + 1); };
  const over = at >= day.length;
  const next = () => {
    if (at + 1 === day.length) { play('done'); track({ quizzes: 1 }); voice.auto([tx.done, tx.doneBody[part]]); }
    setAt((n) => n + 1);
  };
  const after = CLOCK_PARTS[(CLOCK_PARTS.indexOf(part) + 1) % CLOCK_PARTS.length];
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (over) title.current?.focus({ preventScroll: true }); }, [over]);

  return (
    <div className="mx-auto max-w-md space-y-4 short:space-y-2 low:max-w-3xl">
      <GameHead name={t.game.clock.name} />
      <Segmented<ClockPart> fill even={false} label={tx.part} value={part} onChange={go} options={CLOCK_PARTS.map((p) => ({ value: p, label: tx.parts[p] }))} />
      {over ? (
        <section className="animate-fade-in space-y-4 rounded-[var(--radius-card)] bg-surface p-5 text-center shadow-[var(--shadow-soft)]">
          <LiveWave expression="sleepy" size={96} className="mx-auto" />
          <h2 ref={title} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done}</h2>
          <p className="text-lg text-muted">{tx.doneBody[part]}</p>
          <ol className="grid grid-cols-3 gap-3 low:grid-cols-6" data-testid="day">
            {day.map(({ doing, t: time }) => (
              <li key={doing} className="space-y-1">
                <ClockFace t={time} one={part === 'hour'} label={tx.doing[doing]} says={timeWords(time, locale)} className="mx-auto w-20 sm:w-24" />
                <p className="text-sm leading-tight" aria-hidden="true"><bdi className="font-display font-bold tabular-nums">{digital(time)}</bdi><br />{tx.doing[doing]}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-2 low:flex-row low:justify-center">
            {/* After all times there is nothing new, so another day comes first. */}
            {part !== 'five' && <Button size="xl" onClick={() => go(after)}>{tx.then[part]}</Button>}
            <Button size={part === 'five' ? 'xl' : 'lg'} variant={part === 'five' ? 'primary' : 'secondary'} icon={<RotateCcw className="size-4" />} onClick={() => go(part)}>{tx.again}</Button>
            {part === 'five' && <Button size="lg" variant="secondary" onClick={() => go(after)}>{tx.then[part]}</Button>}
          </div>
        </section>
      ) : <Task key={`${part}${round}${at}`} task={day[at]} from={at ? day[at - 1].t : 0} at={at} part={part} tx={tx} voice={voice} onNext={next} />}
    </div>
  );
}

const Task = ({ task, from, at, part, tx, voice, onNext }: { task: ClockTask; /** Where the hands stand to begin with. */ from: number; at: number; part: ClockPart; tx: ClockTexts; voice: ReturnType<typeof useSayLines>; onNext: () => void }) => {
  const { locale } = useI18n();
  const set = task.kind === 'set', words = timeWords(task.t, locale);
  const [mine, setMine] = useState(from);
  const [wrong, setWrong] = useState<number[]>([]);
  const [note, setNote] = useState('');
  const [over, setOver] = useState<'right' | 'told' | null>(null);
  const heading = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null), clock = useRef<HTMLDivElement>(null);
  const Look = PICTURE[LOOKS[task.doing]];
  const aloud = [`${tx.doing[task.doing]}.`, set ? `${tx.set} ${words}.` : tx.read];
  const h = hourOf(task.t), m = minuteOf(task.t);
  const why = m === 0 ? tx.why.hour(h) : m === 30 ? tx.why.half(h, (h % 12) + 1) : tx.why.five(m / 5, m > 25 ? `5, 10, 15 … ${m}` : Array.from({ length: m / 5 }, (_, i) => i * 5 + 5).join(', '));

  const asked = useRef(false);
  useEffect(() => { if (at > 0) heading.current?.focus({ preventScroll: true }); return () => { asked.current = false; }; }, []);
  useEffect(() => { if (voice.ready && !asked.current) { asked.current = true; voice.auto(aloud); } }, [voice.ready]);
  useEffect(() => { if (over) showAfter(clock.current, onward.current); }, [over]);

  const end = (how: 'right' | 'told') => {
    play(how === 'right' ? 'right' : 'wrong');
    setMine(task.t); setOver(how); setNote('');
    voice.auto([how === 'right' ? tx.yes(words) : tx.told, why]);
  };
  const miss = (what: number, lines: string[]) => {
    asked.current = true;
    if (wrong.length) { setWrong((w) => [...w, what]); end('told'); return; }
    play('wrong');
    setWrong([what]); setNote(lines.join(' '));
    voice.auto(lines);
  };
  const check = () => {
    const slip = setSlip(task.t, mine, part);
    if (!slip) { end('right'); return; }
    miss(mine, [tx.shows(timeWords(mine, locale)), tx.setSlips[slip]]);
  };
  const turn = (to: number) => { if (to !== mine) play('turn'); setMine(to); };

  return (
    <section className="space-y-3 short:space-y-2 low:grid low:grid-cols-2 low:items-start low:gap-6 low:space-y-0">
      <div className={cn('relative rounded-[var(--radius-card)] p-3 shadow-[var(--shadow-soft)] transition-colors sm:p-4', SKY[task.doing])} ref={clock}>
        <div className="flex items-center gap-3 pb-3 text-white short:pb-2">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-accent-400"><Look className="size-7" weight="fill" aria-hidden="true" /></span>
          <p className="min-w-0 flex-1 text-lg font-semibold leading-tight">{tx.doing[task.doing]}</p>
          <LiveWave expression={over ? 'happy' : task.doing === 'bed' ? 'sleepy' : 'neutral'} size={44} className="shrink-0" />
        </div>
        <ClockFace t={over || set ? mine : task.t} one={part === 'hour'} step={STEP[part]} label={tx.clock} says={set || over ? timeWords(over ? task.t : mine, locale) : tx.hands(h, m ? (h % 12) + 1 : 0, part === 'hour' ? 0 : m / 5 || 12)}
          between={m > 0 && (Boolean(over) || wrong.length > 0) && (!set || Boolean(over))} fives={part === 'five' && (Boolean(over) || wrong.length > 0)}
          onTurn={set && !over ? turn : undefined} className="mx-auto w-full max-w-[17rem] short:max-w-[10rem]" />
        {set && !over && (
          <div dir="ltr" className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-between">
            {([[-1, tx.back, Minus], [1, tx.on, Plus]] as const).map(([by, label, Icon]) => (
              <button key={by} type="button" aria-label={label} title={label} onClick={() => turn(wrap(mine + by * STEP[part]))}
                className="pointer-events-auto flex size-12 items-center justify-center rounded-full bg-white text-[#0b2559] shadow-[0_3px_0_rgb(0_0_0/0.25)] active:translate-y-0.5 focus-visible:outline-white"><Icon className="size-6" weight="bold" aria-hidden="true" /></button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3 short:space-y-2">
        <div className="flex items-center gap-3">
          <h2 ref={heading} tabIndex={-1} className={cn('me-auto font-display text-2xl font-bold leading-tight outline-none short:text-lg', (note || over) && !set && 'short:sr-only')}>
            <span className="sr-only">{tx.step(at + 1, DAY.length)}. </span>
            {set ? <>{tx.set} <span className="text-brand-700 dark:text-brand-300">{words}</span> <bdi className="whitespace-nowrap rounded-lg bg-surface-2 px-2 py-0.5 text-lg tabular-nums">{digital(task.t)}</bdi></> : tx.read}
          </h2>
          {voice.can && (
            <Button variant="secondary" size="icon" aria-label={voice.saying ? tx.stop : tx.say} title={voice.saying ? tx.stop : tx.say} onClick={() => { asked.current = true; voice.press(note ? [note] : aloud); }} className="shrink-0">
              {voice.saying ? <X className="size-5" /> : <Volume2 className="size-5" />}
            </Button>
          )}
        </div>

        <div role="status">
          {over ? (
            <div className="animate-fade-in space-y-1 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)]">
              <p className="flex items-center gap-3 font-display text-xl font-bold">
                {over === 'right' && <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><Check className="size-5" weight="bold" aria-hidden="true" /></span>}
                {over === 'right' ? tx.yes(words) : tx.told}
              </p>
              {over === 'told' && <p className="font-semibold">{words} <bdi className="tabular-nums text-muted">{digital(task.t)}</bdi></p>}
              <p className="text-lg">{why}</p>
            </div>
          ) : <p className={cn('short:text-sm', note ? 'font-semibold' : 'text-muted')}>{note || (set ? tx.turn[part] : '')}</p>}
        </div>

        {over ? <Button ref={onward} size="xl" className="w-full" onClick={onNext}>{tx.next}<ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>
          : set ? <Button size="xl" className="w-full" disabled={mine === from && !wrong.length} onClick={check}>{tx.ready}</Button>
            : (
              <div role="group" aria-label={tx.choose} className={cn('grid gap-2', part === 'hour' ? 'grid-cols-3' : 'grid-cols-2')}>
                {readChoices(task, part).map((c) => {
                  const no = wrong.includes(c.t);
                  return (
                    <button key={c.t} type="button" aria-disabled={no || undefined} data-answer={c.slip ?? 'right'}
                      onClick={() => { if (!no) { if (c.slip) miss(c.t, [tx.readSlips[c.slip](h, (h % 12) + 1)]); else { asked.current = true; end('right'); } } }}
                      className={cn('flex min-h-14 flex-col items-center justify-center rounded-2xl px-2 py-1.5 text-center transition-[background-color,scale] duration-150', no ? 'bg-surface-2 text-muted line-through' : 'bg-surface text-fg shadow-[0_3px_0_var(--color-line)] ring-1 ring-line hover:bg-surface-2 active:scale-95')}>
                      <bdi className="font-display text-xl font-bold tabular-nums">{digital(c.t)}</bdi>
                      {part !== 'five' && <span className="text-sm leading-tight">{timeWords(c.t, locale)}</span>}
                    </button>
                  );
                })}
              </div>
            )}

        <ol className="flex justify-center gap-2" aria-hidden="true">
          {DAY.map((d, i) => <li key={d} className={cn('size-3 rounded-full', i < at || (i === at && over) ? 'bg-accent-400' : i === at ? 'bg-brand-600' : 'bg-line')} />)}
        </ol>
      </div>
    </section>
  );
};
