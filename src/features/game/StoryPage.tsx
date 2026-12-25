import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, Check, RotateCcw, Volume2, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { reducedMotion } from '@/ui/motion';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSayLines } from '@/features/media/useSayLines';
import { track } from '@/features/stats/activity';
import { isYoung } from '@shared/grades';
import { STORY_PARTS, STORY_ROUNDS, makeStories, makeStory, piecesOf, planOf, storyLine, sumFor, type Pic, type StoryPart, type StoryTask, type Tag } from '@shared/story';
import { GameHead } from './GameHead';
import { StoryPic, TagSign } from './StoryPic';
import { FIRST, STORY_TEXTS, type StoryTexts } from './storyTexts';
import { showAfter } from './showAfter';

type Voice = ReturnType<typeof useSayLines>;
const paper = 'rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)]';

/** Story in bars: which picture tells the story? Only then come the numbers and the sum. Needs no lectures, and nobody is timed. */
export default function StoryPage() {
  const { t, locale } = useI18n();
  const tx = STORY_TEXTS[locale];
  const { profile } = useAuth();
  useHideTabBar();
  const [params] = useSearchParams();
  const small = !!profile && isYoung(profile.grade);
  const [part, setPart] = useState<StoryPart>(() => STORY_PARTS.find((p) => p === params.get('part')) ?? (small ? 'join' : 'compare'));
  const [round, setRound] = useState(() => Math.floor(Math.random() * 1e6));
  const voice = useSayLines();
  const go = (p: StoryPart) => { voice.stop(); setPart(p); setRound((r) => r + 1); };
  return (
    <div className="mx-auto max-w-2xl space-y-4 short:space-y-3">
      <GameHead name={t.game.story.name} />
      <Segmented<StoryPart> fill even={false} label={tx.part} value={part} onChange={go} options={STORY_PARTS.map((p) => ({ value: p, label: tx.parts[p] }))} />
      <Round key={`${part}${round}`} part={part} small={small} seed={`${part}${round}`} tx={tx} voice={voice} go={go} />
    </div>
  );
}

const Round = ({ part, small, seed, tx, voice, go }: { part: StoryPart; small: boolean; seed: string; tx: StoryTexts; voice: Voice; go: (p: StoryPart) => void }) => {
  /** A story whose picture was missed comes once more after the six, with other numbers. */
  const [tasks, setTasks] = useState(() => makeStories(part, small, seed));
  const [at, setAt] = useState(0);
  const [first, setFirst] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const over = at >= tasks.length;
  useEffect(() => { if (over) title.current?.focus({ preventScroll: true }); }, [over]);
  const next = () => {
    if (at + 1 === tasks.length) { play('done'); track({ quizzes: 1 }); voice.auto([tx.doneBody[part]]); }
    setAt(at + 1);
  };
  const seen = (right: boolean) => {
    if (at >= STORY_ROUNDS) return;
    if (right) setFirst((n) => n + 1);
    else setTasks((all) => { const again = makeStory(all[at].kind, small, Math.random); return [...all, { ...again, variant: all[at].variant ? 0 : 1 }]; });
  };
  if (!over) return <Story key={at} task={tasks[at]} at={at} last={at + 1 === tasks.length} tx={tx} voice={voice} onSeen={seen} onNext={next} />;
  const after = STORY_PARTS[(STORY_PARTS.indexOf(part) + 1) % STORY_PARTS.length];
  return (
    <section className={cn(paper, 'animate-fade-in space-y-4 p-5 text-center')}>
      <LiveWave expression={first === STORY_ROUNDS ? 'starry' : 'happy'} size={96} className="mx-auto" />
      <h2 ref={title} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done(first, STORY_ROUNDS)}</h2>
      <p className="mx-auto max-w-prose text-lg text-muted">{tx.doneBody[part]}</p>
      <div className="mx-auto flex max-w-md flex-col gap-2">
        <Button size="xl" onClick={() => go(after)}>{tx.then[part]}</Button>
        <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(part)}>{tx.again}</Button>
      </div>
    </section>
  );
};

const Story = ({ task, at, last, tx, voice, onSeen, onNext }: { task: StoryTask; at: number; last: boolean; tx: StoryTexts; voice: Voice; onSeen: (first: boolean) => void; onNext: () => void }) => {
  const { locale } = useI18n();
  const plan = planOf(task.kind), right = useMemo(() => sumFor(plan.right, task.values), [plan, task]);
  const told = tx.stories[task.kind][task.variant];
  const lead = FIRST[task.kind]?.[task.variant];
  const names = lead && { first: tx.names[lead], other: tx.names[lead === 'maya' ? 'adam' : 'maya'] };
  /** What was tried in vain: pictures first, then sums. */
  const [out, setOut] = useState<number[]>([]);
  const [step, setStep] = useState<'pic' | 'sum' | 'done'>('pic');
  const [note, setNote] = useState<{ text: string; tag?: Tag } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null), top = useRef<HTMLDivElement>(null);
  const values = step === 'pic' ? null : task.values;
  const line = storyLine(told, values, locale, tx.several);
  useEffect(() => {
    if (step === 'done' || (step === 'pic' && at === 0)) return;
    heading.current?.focus({ preventScroll: true });
    // On a phone the pictures end far below the story: back up to it, if it isn't in sight.
    const under = (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0) + 8, y = top.current!.getBoundingClientRect().top;
    if (y < under) window.scrollBy({ top: y - under, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [step]);
  useEffect(() => { if (step === 'done') showAfter(top.current, onward.current); }, [step]);
  const asked = useRef(false);
  useEffect(() => { if (voice.ready && !asked.current) { asked.current = true; voice.auto([line, tx.askPic]); } return () => { asked.current = false; }; }, [voice.ready]);

  /** A sentence about a wrong picture, with the sign it talks about. */
  const slipText = (pic: Pic, slip: keyof StoryTexts['slips']): { text: string; tag?: Tag } => {
    const longer: Tag = pic.shape === 'compare' ? pic.long : pic.shape === 'times' ? pic.many : '?';
    const name = names ? (slip === 'onlyGap' ? names.other : longer === 'a' ? names.first : names.other) : '';
    const tag = slip === 'onlyGap' ? 'b' : pic.shape === 'parts' ? pic.whole : pic.shape === 'groups' ? pic.total : undefined;
    return { text: tx.slips[slip].replace('{name}', name), tag };
  };
  const say = (n: { text: string; tag?: Tag }) => n.text.replace('{t}', n.tag ? tx.tag[n.tag] : '');
  const pick = (i: number) => {
    const { pic, slip } = task.pics[i];
    if (!slip) { play('right'); if (!out.length) onSeen(true); setOut([]); setNote(null); setStep('sum'); voice.auto([tx.seeSum, storyLine(told, task.values, locale, tx.several), tx.askSum]); return; }
    if (out.includes(i)) return;
    play('wrong');
    if (!out.length) onSeen(false);
    const n = slipText(pic, slip);
    setOut([...out, i]); setNote(n); voice.auto([say(n)]);
  };
  const pickSum = (i: number) => {
    const s = task.sums[i];
    if (s.value === right.value) { play('right'); setNote(null); setStep('done'); voice.auto([tx.right, `${s.x} ${s.op} ${s.y} = ${s.value}.`, ...(plan.trap ? [tx.traps[plan.trap]] : [])]); return; }
    if (out.includes(i)) return;
    play('wrong');
    const n = { text: s.value < right.value ? tx.more(s.value) : tx.less(s.value) };
    setOut([...out, i]); setNote(n); voice.auto([n.text]);
  };
  const seen = (p: Pic, v: Record<Tag, number> | null) => {
    const w = (tag: Tag) => (tag !== '?' && v ? String(v[tag]) : tx.tag[tag]);
    const named = (tag: Tag) => (names ? `${tag === 'a' ? names.first : names.other}, ${w(tag)}` : w(tag));
    return p.shape === 'parts' ? tx.see.parts(w(p.whole), w(p.parts[0]), w(p.parts[1])) : p.shape === 'compare' ? tx.see.compare(named(p.long), named(p.short), w(p.gap))
      : p.shape === 'groups' ? tx.see.groups(w(p.total), w(p.count), w(p.each)) : tx.see.times(named(p.many), named(p.one), w(p.times));
  };
  const picture = (p: Pic, v: Record<Tag, number> | null) => <StoryPic pic={p} values={v ?? undefined} names={p.shape === 'compare' || p.shape === 'times' ? names : undefined} solved={step === 'done'} groups={tx.groups} />;
  const ask = step === 'pic' ? tx.askPic : step === 'sum' ? tx.askSum : tx.right;

  return (
    <section className="space-y-3">
      <div ref={top} className={cn(paper, 'flex items-start gap-3 p-4')}>
        <div className="me-auto min-w-0">
          <p className="text-sm text-muted">{at < STORY_ROUNDS ? tx.step(at + 1, STORY_ROUNDS) : tx.again1}</p>
          <p data-testid="story" data-kind={task.kind} data-variant={task.variant} className="mt-1 text-pretty text-lg leading-relaxed sm:text-xl sm:leading-relaxed">
            {piecesOf(told, values, locale).map((p, i) => (
              <span key={i}>{p.tag && <><span className="sr-only">{values ? values[p.tag] : tx.tag[p.tag]}</span><span aria-hidden="true"><TagSign tag={p.tag} value={values?.[p.tag]} className="mx-0.5" /></span></>}{p.text}</span>
            ))}
          </p>
        </div>
        {voice.can && (
          <Button variant="secondary" size="icon" aria-label={voice.saying ? tx.stop : tx.say} title={voice.saying ? tx.stop : tx.say} onClick={() => voice.press([line, ask])} className="shrink-0">
            {voice.saying ? <X className="size-5" /> : <Volume2 className="size-5" />}
          </Button>
        )}
      </div>

      {step === 'done' ? null : (
        <div>
          <h2 ref={heading} tabIndex={-1} className="font-display text-xl font-bold outline-none sm:text-2xl">{step === 'sum' && <span className="sr-only">{tx.seeSum} </span>}{ask}</h2>
          {step === 'pic' && !note && at === 0 && <p className="text-muted">{tx.hidden}</p>}
        </div>
      )}

      {step === 'pic' ? (
        <div role="group" aria-label={tx.pictures} className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {task.pics.map(({ pic, slip }, i) => (
            <button key={i} type="button" data-pic={slip ?? 'right'} aria-label={seen(pic, null)} aria-disabled={out.includes(i) || undefined} onClick={() => pick(i)}
              className={cn(paper, 'pressable relative p-3 text-start ring-2 transition-shadow', out.includes(i) ? 'ring-transparent' : 'ring-transparent hover:ring-brand-500')}>
              <span className={cn('block', out.includes(i) && 'opacity-50')}>{picture(pic, null)}</span>
              {/* On a phone the reason stands where the finger is. */}
              {note && out.at(-1) === i && <span className="mt-2 block animate-fade-in font-semibold sm:hidden" aria-hidden="true">{withSign(note, tx)}</span>}
              {out.includes(i) && <span className="absolute -end-1.5 -top-1.5 flex size-7 items-center justify-center rounded-full bg-coral-600 text-white" aria-hidden="true"><X className="size-4" weight="bold" /></span>}
            </button>
          ))}
        </div>
      ) : (
        <div role="img" aria-label={seen(plan.right, task.values)} data-testid="picture" className={cn(paper, 'animate-fade-in p-4')}>{picture(plan.right, task.values)}</div>
      )}

      {step === 'sum' && (
        <div className={cn('grid gap-2.5', task.sums.length === 3 ? 'grid-cols-3' : 'grid-cols-2')} dir="ltr">
          {task.sums.map((s, i) => (
            <button key={`${s.op}`} type="button" data-op={s.op} aria-disabled={out.includes(i) || undefined} onClick={() => pickSum(i)}
              className={cn(paper, 'pressable relative flex min-h-16 items-center justify-center p-2 font-display text-xl font-bold tabular-nums ring-2 sm:text-2xl ring-transparent hover:ring-brand-500', out.includes(i) && 'opacity-55 hover:ring-transparent')}>
              {s.x} {s.op} {s.y}
              {out.includes(i) && <span className="absolute -end-1.5 -top-1.5 flex size-7 items-center justify-center rounded-full bg-coral-600 text-white" aria-hidden="true"><X className="size-4" weight="bold" /></span>}
            </button>
          ))}
        </div>
      )}

      <div role="status">
        {note && step !== 'done' && <p key={note.text} className={cn('animate-fade-in rounded-2xl bg-accent-200 px-4 py-3 font-semibold text-[#0b2559]', step === 'pic' && 'max-sm:sr-only')}>{withSign(note, tx)}</p>}
        {step === 'done' && (
          <div className={cn(paper, 'animate-fade-in space-y-2 p-4')}>
            <p className="flex items-center gap-3 font-display text-2xl font-bold">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><Check className="size-5" weight="bold" aria-hidden="true" /></span>
              <span className="sr-only">{tx.right} </span><bdi dir="ltr" data-testid="answer">{right.x} {right.op} {right.y} = {right.value}</bdi>
            </p>
            {plan.trap && <p className="text-lg">{tx.traps[plan.trap]}</p>}
          </div>
        )}
      </div>
      {step === 'done' && <Button ref={onward} size="xl" className="w-full" onClick={onNext}>{last ? tx.result : tx.next}<ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>}
    </section>
  );
};

/** The sentence, with the sign from the picture in the middle of it. */
const withSign = ({ text, tag }: { text: string; tag?: Tag }, tx: StoryTexts): ReactNode => {
  const [before, after] = text.split('{t}');
  return after === undefined || !tag ? before : <>{before}<span className="sr-only">{tx.tag[tag]}</span><span aria-hidden="true"><TagSign tag={tag} className={tag === '?' ? 'border-[#0b2559]! bg-white! text-[#0b2559]!' : undefined} /></span>{after}</>;
};
