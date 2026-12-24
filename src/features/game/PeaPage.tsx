import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Check, RotateCcw, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { BackLink } from '@/ui/PageHeader';
import { Segmented } from '@/ui/Segmented';
import { track } from '@/features/stats/activity';
import { WAVY } from '@/features/videos/stage/wavy';
import { GROW, MANY, PAIRS, PEAS, PEA_ROUNDS, SURE, grow, hiddenPeas, isRound, proofOf, square, type Pea, type Trial } from '@shared/peaGame';
import { PEA_TEXTS, type PeaTexts } from './peaTexts';
import { showAfter } from './showAfter';

type Mode = 'square' | 'find';
const card = 'rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5';
const board = 'rounded-[var(--radius-card)] bg-[#0b2559] p-4 text-white shadow-[var(--shadow-soft)] sm:p-6';
/** So the tests of a pea never fill more than a phone. */
const MOST_TRIALS = 3;

/** Round is smooth and yellow, wrinkled is wavy and blue, as in the lessons. `text`: what is known of its letters. */
const PeaPicture = ({ round, text, className }: { round: boolean; text?: string; className?: string }) => (
  <svg viewBox="-1.12 -1.12 2.24 2.24" className={cn('shrink-0', className)} aria-hidden="true" data-pea={round ? 'round' : 'wrinkled'}>
    {round ? <circle r="1" fill="#febf46" stroke="#0b2559" strokeWidth="0.07" /> : <path d={WAVY} fill="#80b8ff" stroke="#0b2559" strokeWidth="0.07" />}
    {text && <text y="0.31" textAnchor="middle" fontSize="0.88" fontWeight="700" fill="#0b2559" className="font-sans" direction="ltr">{text}</text>}
  </svg>
);
const Mark = ({ ok }: { ok: boolean }) => (
  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full text-white', ok ? 'bg-emerald-600' : 'bg-coral-600')} aria-hidden="true">
    {ok ? <Check className="size-5" weight="bold" /> : <X className="size-5" weight="bold" />}
  </span>
);
const say = (tx: PeaTexts, p: Pea) => `${tx.spell[p]}, ${isRound(p) ? tx.round : tx.wrinkled}`;
const Onward = () => <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />;

/** The pea detective: fill the square of two parents, then find a hidden letter by growing children. Needs no lectures and has no clock. */
export default function PeaPage() {
  const { t, locale } = useI18n();
  const tx = PEA_TEXTS[locale];
  useHideTabBar();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get('what') === 'find' ? 'find' : 'square');
  const [round, setRound] = useState(0);
  const go = (m: Mode) => { setMode(m); setRound((r) => r + 1); };
  const Game = mode === 'square' ? Squares : Detective;
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <BackLink to="/play" label={t.game.title} />
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.game.peas.name}</h1>
      <Segmented<Mode> fill label={tx.mode} value={mode} onChange={go} options={(['square', 'find'] as const).map((m) => ({ value: m, label: tx.modes[m] }))} />
      <Game key={round} tx={tx} go={go} />
    </div>
  );
}

const Heading = ({ n, all, title, body, tx }: { n: number; all: number; title: string; body: string; tx: PeaTexts }) => {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (n > 0) head.current?.focus({ preventScroll: true }); }, [n]);
  return (
    <div>
      <p className="text-sm text-muted">{tx.step(n + 1, all)}</p>
      <h2 ref={head} tabIndex={-1} className="font-display text-xl font-bold outline-none sm:text-2xl">{title}</h2>
      <p className="mt-1 text-muted">{body}</p>
    </div>
  );
};

const Done = ({ tx, mode, title, go }: { tx: PeaTexts; mode: Mode; title: string; go: (m: Mode) => void }) => {
  const head = useRef<HTMLHeadingElement>(null);
  const other = mode === 'square' ? 'find' : 'square';
  useEffect(() => { play('done'); track({ quizzes: 1 }); head.current?.focus({ preventScroll: true }); }, []);
  return (
    <section className={cn(card, 'animate-fade-in space-y-5 text-center')}>
      <LiveWave expression="starry" size={104} className="mx-auto" />
      <div>
        <h2 ref={head} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{title}</h2>
        <p className="mx-auto mt-1 max-w-prose text-muted">{tx.doneBody[mode]}</p>
      </div>
      <div className="mx-auto flex max-w-md flex-col gap-2">
        <Button size="lg" onClick={() => go(other)}>{mode === 'square' ? tx.toFind : tx.toSquare}</Button>
        <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(mode)}>{tx.again}</Button>
        <Link to="/videos/example-peas" className={cn(linkButton, 'text-brand-700 hover:bg-surface-2 dark:text-brand-300')}>{tx.lesson}</Link>
      </div>
    </section>
  );
};

/** The three kinds of peas as buttons. */
const Choices = ({ of, tx, onPick }: { of: readonly Pea[]; tx: PeaTexts; onPick: (p: Pea) => void }) => (
  <div dir="ltr" className="flex gap-2">
    {of.map((p) => (
      <button key={p} type="button" onClick={() => onPick(p)} aria-label={say(tx, p)}
        className="flex min-h-16 flex-1 items-center justify-center rounded-2xl border border-line bg-surface p-2 shadow-[var(--shadow-soft)] transition-colors hover:bg-surface-2 sm:max-w-32">
        <PeaPicture round={isRound(p)} text={p} className="size-14" />
      </button>
    ))}
  </div>
);

const Squares = ({ tx, go }: { tx: PeaTexts; go: (m: Mode) => void }) => {
  const [n, setN] = useState(0);
  if (n >= PAIRS.length) return <Done tx={tx} mode="square" title={tx.squares} go={go} />;
  return <Square key={n} n={n} tx={tx} onNext={() => setN(n + 1)} />;
};

const Square = ({ n, tx, onNext }: { n: number; tx: PeaTexts; onNext: () => void }) => {
  const [a, b] = PAIRS[n], right = square(a, b);
  const [filled, setFilled] = useState<(Pea | null)[]>([null, null, null, null]);
  const [at, setAt] = useState(0);
  const [missed, setMissed] = useState(false);
  const [kids, setKids] = useState<Pea[] | null>(null);
  const full = filled.every(Boolean);
  const top = useRef<HTMLDivElement>(null), under = useRef<HTMLDivElement>(null), growing = useRef<HTMLButtonElement>(null), onward = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (full) showAfter(top.current, growing.current); }, [full]);
  useEffect(() => { if (kids) showAfter(under.current, onward.current); }, [kids]);
  // In the first square, and after a slip, the two letters that belong to the field light up.
  const lit = !full && (n === 0 || missed);

  const pick = (p: Pea) => {
    if (p !== right[at]) { play('wrong'); setMissed(true); return; }
    play('right');
    const next = filled.map((x, i) => (i === at ? p : x)), empty = next.indexOf(null);
    setFilled(next); setMissed(false);
    if (empty >= 0) setAt(empty);
  };
  const letter = (x: string, on: boolean) => <span className={cn('flex size-9 items-center justify-center rounded-full font-bold text-brand-950 text-lg transition-colors', on ? 'bg-accent-400 ring-4 ring-accent-400/40' : 'bg-white')}>{x}</span>;
  const parent = (p: Pea) => <PeaPicture round={isRound(p)} text={p} className="size-16 max-[359px]:size-12" />;
  const wrinkled = right.filter((p) => !isRound(p)).length, grown = kids?.filter((p) => !isRound(p)).length ?? 0;

  return (
    <section className="space-y-3">
      <Heading n={n} all={PAIRS.length} title={tx.ask} body={tx.rule} tx={tx} />
      <div ref={top} dir="ltr" className={board}>
        <p className="sr-only">{tx.parents}: {a} × {b}</p>
        <div className="mx-auto grid w-fit grid-cols-[4rem_2.25rem_5.25rem_5.25rem] max-[359px]:grid-cols-[3rem_2.25rem_4.25rem_4.25rem] items-center justify-items-center gap-2" data-testid="square">
          <span className="col-span-2" /><span className="col-span-2">{parent(a)}</span>
          <span className="col-span-2" aria-hidden="true" />{[...a].map((x, i) => <span key={i} aria-hidden="true">{letter(x, lit && at % 2 === i)}</span>)}
          <span className="row-span-2">{parent(b)}</span>
          {[0, 1].map((row) => [
            <span key={`l${row}`} aria-hidden="true">{letter(b[row], lit && at >> 1 === row)}</span>,
            ...[0, 1].map((col) => {
              const i = row * 2 + col, p = filled[i];
              return (
                <button key={i} type="button" disabled={p !== null} aria-pressed={p ? undefined : at === i} onClick={() => { setAt(i); setMissed(false); }}
                  aria-label={`${tx.field(i + 1)}, ${a[col]} + ${b[row]}${p ? `: ${say(tx, p)}` : ''}`}
                  className={cn('flex size-[5.25rem] max-[359px]:size-[4.25rem] items-center justify-center rounded-2xl border-2 bg-[#16397f] focus-visible:outline-accent-400', !p && at === i ? 'border-accent-400' : 'border-white/70')}>
                  {p && <span className="stage-dot"><PeaPicture round={isRound(p)} text={p} className="size-[4.25rem] max-[359px]:size-14" /></span>}
                </button>
              );
            }),
          ])}
        </div>
      </div>
      {!full ? (
        <>
          <Choices of={PEAS} tx={tx} onPick={pick} />
          <p role="status" className="flex min-h-12 items-center gap-2 font-semibold">{missed && <><Mark ok={false} />{tx.no}</>}</p>
        </>
      ) : (
        <div ref={under} className={cn(card, 'animate-fade-in space-y-3')}>
          <p role="status" className="font-display text-lg font-bold">{kids ? tx.grown(grown, MANY, (wrinkled * MANY) / 4) : tx.count(wrinkled, 4)}</p>
          {kids && <Children kids={kids} />}
          {kids ? <Button ref={onward} size="lg" className="w-full sm:w-auto" onClick={onNext}>{n + 1 === PAIRS.length ? tx.result : tx.next}<Onward /></Button>
            : <Button ref={growing} size="lg" className="w-full sm:w-auto" onClick={() => { play('turn'); setKids(grow(a, b, MANY)); }}>{tx.growMany}</Button>}
        </div>
      )}
    </section>
  );
};

/** What you see of children: how they look, never their letters. */
const Children = ({ kids, small }: { kids: readonly Pea[]; small?: boolean }) => (
  <span className="flex flex-wrap gap-1.5" aria-hidden="true" data-testid="children">
    {kids.map((p, i) => <span key={i} className="stage-dot" style={{ animationDelay: `${i * 70}ms` }}><PeaPicture round={isRound(p)} className={small ? 'size-7' : 'size-9'} /></span>)}
  </span>
);

const Detective = ({ tx, go }: { tx: PeaTexts; go: (m: Mode) => void }) => {
  const [peas] = useState(() => hiddenPeas());
  const [n, setN] = useState(0);
  const [found, setFound] = useState(0);
  if (n >= PEA_ROUNDS) return <Done tx={tx} mode="find" title={tx.done(found, PEA_ROUNDS)} go={go} />;
  return <Hidden key={n} n={n} pea={peas[n]} tx={tx} onSay={(ok) => { if (ok) setFound(found + 1); }} onNext={() => setN(n + 1)} />;
};

/** What to learn from it: the right word can come from proof, from good odds, or from luck, and that is said. */
const reasonFor = (tx: PeaTexts, pea: Pea, said: Pea, trials: readonly Trial[]): string => {
  const proof = proofOf(trials), ok = said === pea;
  if (!trials.length) return tx.guess;
  if (proof.kind === 'shown') return ok ? tx.shown : tx.missed;
  if (proof.kind === 'none') return ok ? tx.lucky : tx.blind;
  if (pea === 'Rr') return ok ? tx.against : tx.unlucky(proof.oneIn);
  if (ok && proof.oneIn < SURE) return tx.weak(proof.oneIn);
  return proof.oneIn < SURE ? tx.likely(proof.oneIn) : `${tx.likely(proof.oneIn)} ${tx.science}`;
};

const Hidden = ({ n, pea, tx, onSay, onNext }: { n: number; pea: Pea; tx: PeaTexts; onSay: (ok: boolean) => void; onNext: () => void }) => {
  const [partner, setPartner] = useState<Pea | null>(null);
  const [trials, setTrials] = useState<Trial[]>([]);
  const [said, setSaid] = useState<Pea | null>(null);
  const top = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (said) showAfter(top.current, onward.current); }, [said]);
  const decide = (p: Pea) => { play(p === pea ? 'right' : 'wrong'); setSaid(p); onSay(p === pea); };
  const cross = () => { if (!partner) return; play('turn'); setTrials([...trials, { partner, children: grow(pea, partner, GROW) }]); };
  const lastOne = trials.at(-1), wrinkled = (x: Trial) => x.children.filter((c) => !isRound(c)).length;
  const more = trials.length < MOST_TRIALS;

  return (
    <section className="space-y-3">
      <Heading n={n} all={PEA_ROUNDS} title={tx.find} body={tx.findBody} tx={tx} />
      <div ref={top} className={cn(board, 'space-y-3')}>
        <div dir="ltr" className="flex items-center justify-center gap-4">
          <span role="img" aria-label={said ? say(tx, pea) : tx.hidden} data-testid="hidden"><PeaPicture key={said ? 'open' : 'shut'} round text={said ? pea : 'R?'} className={cn('size-24', said && 'stage-pop')} /></span>
          <span className="font-display text-3xl font-bold" aria-hidden="true">×</span>
          <span className="flex size-24 items-center justify-center" aria-hidden="true">
            {partner ? <PeaPicture key={partner} round={isRound(partner)} text={partner} className="stage-pop size-24" /> : <span className="flex size-20 items-center justify-center rounded-full border-2 border-dashed border-white/70 font-display text-3xl font-bold">?</span>}
          </span>
        </div>
        {trials.length > 0 && (
          <ul className="space-y-2">
            {trials.map((x, i) => (
              <li key={i} className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-white/10 px-3 py-2">
                <span className="min-w-12 font-semibold">{tx.trial(x.partner)}</span><Children small kids={x.children} /><span className="ms-auto text-sm">{tx.got(wrinkled(x), x.children.length)}</span>
              </li>
            ))}
          </ul>
        )}
        <p role="status" className="sr-only">{lastOne && !said ? `${tx.trial(lastOne.partner)}: ${tx.got(wrinkled(lastOne), lastOne.children.length)}` : ''}</p>
      </div>
      {said ? (
        <>
          <div role="status" className={cn(card, 'animate-fade-in space-y-2')}>
            <p className="flex items-center gap-3 font-display text-xl font-bold"><Mark ok={said === pea} />{said === pea ? tx.yes : tx.not} {tx.it(pea)}</p>
            <p>{reasonFor(tx, pea, said, trials)}</p>
          </div>
          <Button ref={onward} size="lg" className="w-full sm:w-auto" onClick={onNext}>{n + 1 === PEA_ROUNDS ? tx.result : tx.next}<Onward /></Button>
        </>
      ) : (
        <>
          {more && (
            <div className="space-y-2">
              <h3 className="font-display text-lg font-bold">{tx.partner}</h3>
              <div className="flex gap-2">
              <div role="radiogroup" aria-label={tx.partner} dir="ltr" className="flex flex-[3] gap-2">
                {PEAS.map((p) => (
                  <label key={p} className={cn('relative flex min-h-14 flex-1 cursor-pointer items-center justify-center rounded-2xl border-2 bg-surface p-1 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600', partner === p ? 'border-brand-600 bg-brand-50 dark:border-brand-400 dark:bg-brand-500/15' : 'border-line hover:bg-surface-2')}>
                    <input type="radio" name="partner" checked={partner === p} onChange={() => setPartner(p)} aria-label={say(tx, p)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                    <PeaPicture round={isRound(p)} text={p} className="size-11" />
                  </label>
                ))}
              </div>
              <Button variant={trials.length ? 'secondary' : 'primary'} className="h-auto min-h-14 min-w-0 flex-[2] whitespace-normal px-3 leading-tight" disabled={!partner} onClick={cross}>{trials.length ? tx.more : tx.grow}</Button>
              </div>
            </div>
          )}
          <div className="space-y-2">
            <h3 className="font-display text-lg font-bold">{tx.say}</h3>
            <Choices of={['RR', 'Rr']} tx={tx} onPick={decide} />
          </div>
        </>
      )}
    </section>
  );
};
