import { useEffect, useMemo, useRef, useState } from 'react';
import { copyText } from '@/lib/copyText';
import { ArrowRight, Flame, Lightbulb, Minus, Plus, RotateCcw, Share2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { publicUrl } from '@/lib/platform';
import { canShare, share } from '@/lib/share';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { track } from '@/features/stats/activity';
import { Atoms } from '@/features/videos/stage/Atoms';
import { localDay } from '@shared/activity';
import { reactionText, type Term } from '@shared/chem';
import { gradeBand } from '@shared/grades';
import { dateLocale } from '@shared/locales';
import { MOST, SIDES_LEVELS, SIDES_PER_DAY, answerOf, atomsOn, dailyReactions, equationOf, moreReactions, nextNumber, solutionOf, verdict, withNumbers, type Numbers, type ReactionId, type SidesLevel } from '@shared/sides';
import type { LessonScene } from '@shared/videoLesson';
import { GameHead } from './GameHead';
import { REACTION_TEXTS } from './reactionTexts';

const KEY = 'bw.sides';
/** More than this on one side is only a cloud of dots. */
const CROWD = 60;
type Done = 'alone' | 'hint';
interface Saved { day: string; level?: SidesLevel; done: Partial<Record<SidesLevel, Done[]>>; helped: string[] }
const load = (day: string): Saved => {
  try { const s = JSON.parse(storage.get(KEY) ?? 'null') as Saved | null; if (s) return { day, level: s.level, helped: s.helped ?? [], done: s.day === day ? s.done : {} }; } catch { /* start fresh */ }
  return { day, done: {}, helped: [] };
};

interface Round { kind: 'day' | 'again' | 'more'; ids: ReactionId[]; done: Done[] }
/** What stands on the board: 0 the equation, 1 also the molecules, 2 also the counting. A hint shows one more. */
type Aid = 0 | 1 | 2;
const START: Record<SidesLevel, Aid> = { easy: 2, medium: 1, hard: 0 };
type Note = { kind: 'atoms' } | { kind: 'counts' } | { kind: 'look'; el: string; left: number; right: number } | { kind: 'put'; n: number; formula: string } | { kind: 'not'; el: string; left: number; right: number } | { kind: 'smaller'; by: number };

const nameOf = (t: Term) => reactionText({ left: [{ ...t, n: 1 }], right: [], bothWays: false });

/** Both sides: three equations a day to balance, by adding real molecules. Needs no lectures. */
export default function SidesPage() {
  const { t, locale } = useI18n();
  const ts = t.game.sides;
  const { profile } = useAuth();
  // On a small phone the picture and the numbers must fit on one screen.
  useHideTabBar();
  const [day] = useState(() => localDay());
  const [saved, setSaved] = useState(() => load(day));
  const band = profile ? gradeBand(profile.grade) : 'middle';
  const level = saved.level ?? (band === 'college' ? 'medium' : 'easy');
  const save = (s: Saved) => { setSaved(s); storage.set(KEY, JSON.stringify(s)); };
  const today = (l: SidesLevel): Round => ({ kind: 'day', ids: dailyReactions(day, l), done: saved.done[l] ?? [] });
  const [round, setRound] = useState<Round>(() => today(level));
  const [solved, setSolved] = useState(false);
  const at = solved ? round.done.length - 1 : round.done.length, over = at >= round.ids.length, id = round.ids[Math.min(at, round.ids.length - 1)];
  const [numbers, setNumbers] = useState<Numbers>(() => solutionOf(id).map(() => 1));
  const [aid, setAid] = useState<Aid>(START[level]);
  const [note, setNote] = useState<Note | null>(null);
  const [helped, setHelped] = useState(false);
  const [copied, setCopied] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!solved) top.current?.scrollIntoView({ block: 'nearest' }); }, [at, solved]);

  const reaction = useMemo(() => answerOf(id), [id]), terms = [...reaction.left, ...reaction.right];
  const crowded = atomsOn(withNumbers(id, numbers)) > CROWD;
  const text = equationOf(id, numbers);
  const scene = useMemo(() => ({ kind: 'atoms', items: [{ id: 'eq', text, note: '' }], shapes: [] }) as unknown as LessonScene, [text]);
  const stage = useMemo(() => ({ shown: new Set(['eq', ...(aid > 1 ? ['count'] : []), ...(solved ? ['go'] : [])]), focus: null, moved: new Map(), ran: 0 }), [aid, solved]);

  const begin = (r: Round, l: SidesLevel) => {
    const next = r.ids[r.done.length] ?? r.ids[0];
    setRound(r); setSolved(false); setNumbers(solutionOf(next).map(() => 1)); setAid(START[l]); setNote(null); setHelped(false); setCopied(false);
  };
  const pickLevel = (l: SidesLevel) => { save({ ...saved, level: l }); begin(today(l), l); };
  const change = (i: number, by: number) => { setNumbers((n) => n.map((v, k) => (k === i ? Math.max(1, Math.min(MOST, v + by)) : v))); setNote(null); };

  const react = () => {
    const v = verdict(id, numbers);
    if (v.kind !== 'fits') { play('wrong'); setNote(v.kind === 'smaller' ? v : { kind: 'not', ...v.count }); return; }
    play('right');
    const done: Done = helped ? 'hint' : 'alone', next = { ...round, done: [...round.done, done] };
    setRound(next); setSolved(true); setNote(null); setAid(2);
    const list = helped ? [...new Set([...saved.helped, id])] : saved.helped.filter((x) => x !== id);
    if (round.kind === 'day') {
      if (next.done.length === next.ids.length) track({ quizzes: 1 });
      save({ ...saved, level, helped: list, done: { ...saved.done, [level]: next.done } });
    } else save({ ...saved, level, helped: list });
  };
  /** First see more, then where to look, and only then a number. */
  const hint = () => {
    const v = verdict(id, numbers), put = nextNumber(id, numbers);
    if (aid < 2 && note?.kind !== 'look') { setHelped(true); setAid((aid + 1) as Aid); setNote({ kind: aid ? 'counts' : 'atoms' }); return; }
    if (!put) { react(); return; }
    setHelped(true);
    setNote(v.kind === 'smaller' ? v : v.kind === 'not' && note?.kind !== 'look' ? { kind: 'look', ...v.count } : { kind: 'put', ...put });
  };
  const goOn = () => begin(round, level);
  const alone = round.done.filter((d) => d === 'alone').length, again = round.ids.filter((_, i) => round.done[i] === 'hint');
  const shareResult = async () => {
    // The game opens without an account, so the link is worth sending along.
    const s = `${ts.shareText(new Date().toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'long' }), t.game.numbers.levels[level], alone, SIDES_PER_DAY)}\n${publicUrl('/play/sides')}`;
    if (canShare()) await share({ text: s }); else setCopied(await copyText(s));
  };
  const say = (n: Note) => n.kind === 'atoms' ? ts.hints.atoms : n.kind === 'counts' ? ts.hints.counts : n.kind === 'look' ? ts.hints.look(n.el, n.left, n.right)
    : n.kind === 'put' ? ts.hints.put(n.n, nameOf(terms.find((x) => x.formula === n.formula)!)) : n.kind === 'smaller' ? ts.smaller(n.by) : ts.notYet(n.el, n.left, n.right);
  const [title, fact] = REACTION_TEXTS[locale][id];

  const side = (label: string, list: Term[], from: number) => (
    <fieldset className="min-w-0 rounded-[var(--radius-card)] bg-surface p-3 shadow-[var(--shadow-soft)] sm:p-4">
      <legend className="contents"><span className="mb-2 block text-center text-sm font-semibold text-muted" dir="auto">{label}</span></legend>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
        {list.map((term, k) => {
          const i = from + k, name = nameOf(term);
          return (
            <div key={name} role="group" aria-label={name} className="flex flex-col items-center">
              <span className="font-display text-lg font-bold" aria-hidden="true">{name}</span>
              <span className="flex items-center">
                <button type="button" className="pressable flex size-11 items-center justify-center rounded-full bg-surface-2 disabled:opacity-40" disabled={solved || numbers[i] <= 1} aria-label={ts.less(name)} onClick={() => change(i, -1)}><Minus className="size-4" weight="bold" /></button>
                <output className="w-9 text-center font-display text-2xl font-bold tabular-nums">{numbers[i]}</output>
                <button type="button" className="pressable flex size-11 items-center justify-center rounded-full bg-brand-600 text-white disabled:opacity-40" disabled={solved || numbers[i] >= MOST} aria-label={ts.plus(name)} onClick={() => change(i, 1)}><Plus className="size-4" weight="bold" /></button>
              </span>
            </div>
          );
        })}
      </div>
    </fieldset>
  );

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-24 space-y-4">
      <GameHead name={ts.name}>
        <Segmented label={t.game.numbers.level} value={level} onChange={pickLevel} options={SIDES_LEVELS.map((l) => ({ value: l, label: t.game.numbers.levels[l] }))} />
      </GameHead>

      {!over ? (
        <>
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-muted">{round.kind === 'day' ? ts.today : round.kind === 'again' ? ts.again : ts.more} · {ts.step(at + 1, round.ids.length)}</p>
              <h2 className="font-display text-2xl font-bold leading-tight sm:text-3xl" dir="auto">{title}</h2>
            </div>
            <ol className="flex shrink-0 gap-1.5 pb-1.5" aria-hidden="true">
              {round.ids.map((x, i) => <li key={x} className={cn('size-3 rounded-full', i < round.done.length ? (round.done[i] === 'alone' ? 'bg-emerald-600' : 'bg-accent-400') : i === at ? 'bg-brand-600' : 'bg-line')} />)}
            </ol>
          </div>

          <div className="rounded-[var(--radius-card)] bg-[#0b2559] p-3 text-white shadow-[var(--shadow-soft)] sm:p-5" data-testid="board">
            <p className="sr-only">{text}</p>
            <div className="relative mx-auto aspect-[2/1] w-full low:max-w-[max(24rem,calc(200vh-56rem))] [container-type:inline-size]">
              {(aid > 0 && !crowded) || solved ? <Atoms key={id} scene={scene} stage={stage} /> : (
                <div className="flex size-full flex-col items-center justify-center gap-[3cqw] text-center">
                  <p className="whitespace-nowrap font-display font-bold" style={{ fontSize: `${Math.min(6, 150 / text.length)}cqw` }} dir="ltr" aria-hidden="true">{text}</p>
                  {crowded && aid > 0 && <p className="text-balance text-white/80">{ts.tooMany}</p>}
                </div>
              )}
            </div>
          </div>

          {!solved && (
            <>
              {/* A reaction is always written from left to right, also in Hebrew and Arabic. */}
              <div className="grid grid-cols-2 gap-3" dir="ltr">
                {side(ts.goesIn, reaction.left, 0)}
                {side(ts.comesOut, reaction.right, reaction.left.length)}
              </div>
              <p role="status" className={cn('min-h-12 text-balance text-center', note ? 'font-semibold' : 'text-muted')} dir="auto">{note ? say(note) : ts.how}</p>
              <div className="flex flex-wrap justify-center gap-2">
                <Button size="lg" onClick={react} icon={<Flame className="size-5" />}>{ts.react}</Button>
                <Button size="lg" variant="secondary" onClick={hint} icon={<Lightbulb className="size-5" />}>{t.game.numbers.hint}</Button>
              </div>
            </>
          )}
          {solved && (
            <section role="status" className="animate-fade-in flex flex-wrap items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5">
              <LiveWave expression={round.done[at] === 'alone' ? 'starry' : 'happy'} size={64} className="shrink-0" />
              <div className="min-w-0 flex-[1_1_14rem]">
                <h3 className="font-display text-xl font-bold">{ts.solved}</h3>
                <p dir="auto">{fact}</p>
              </div>
              <Button onClick={goOn} autoFocus icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{at + 1 < round.ids.length ? ts.next : ts.finish}</Button>
            </section>
          )}
        </>
      ) : (
        <section className="animate-fade-in space-y-5 rounded-[var(--radius-card)] bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-6">
          <div className="flex flex-wrap items-center gap-5">
            <LiveWave expression={again.length ? 'happy' : 'starry'} size={96} className="shrink-0" />
            <div className="min-w-0 flex-[1_1_14rem]">
              <h2 className="font-display text-xl font-bold">{round.kind === 'day' ? ts.allDone : ts.roundDone}</h2>
              <p>{ts.alone(alone, round.ids.length)}</p>
              <p className="text-muted">{again.length ? ts.comesBack : round.kind === 'day' ? ts.tomorrow : ''}</p>
            </div>
          </div>
          <ul className="divide-y divide-line">
            {round.ids.map((x) => (
              <li key={x} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2">
                <strong className="min-w-0" dir="auto">{REACTION_TEXTS[locale][x][0]}</strong>
                <span className="tabular-nums text-muted" dir="ltr">{equationOf(x, solutionOf(x))}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {again.length > 0 && <Button icon={<RotateCcw className="size-4" />} onClick={() => begin({ kind: 'again', ids: again, done: [] }, level)}>{ts.tryAgain}</Button>}
            <Button variant={again.length ? 'secondary' : 'primary'} onClick={() => begin({ kind: 'more', ids: moreReactions(level, saved.helped, round.ids), done: [] }, level)}>{ts.playMore}</Button>
            {round.kind === 'day' && <Button variant="secondary" icon={<Share2 className="size-4" />} onClick={() => void shareResult()}>{copied ? t.game.numbers.copied : t.game.numbers.share}</Button>}
          </div>
        </section>
      )}
    </div>
  );
}
