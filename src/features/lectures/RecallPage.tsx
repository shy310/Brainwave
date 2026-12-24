import { ltr } from '@/ui/ltr';
import { NotThere } from '@/ui/NotThere';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowRight, Check, Layers, Lightbulb, RotateCcw } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { useFailed } from '@/lib/useFailed';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Textarea } from '@/ui/Field';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { NoConnection } from '@/ui/NoConnection';
import { BackLink } from '@/ui/PageHeader';
import { RichInline } from '@/ui/Rich';
import { Loading } from '@/ui/Wave';
import { track } from '@/features/stats/activity';
import { MAX_CARDS } from '@shared/cardEdit';
import { afterRound, cardFor, firstWords, recallParts, stillThere, type RecallPart } from '@shared/recall';
import { lectureRepo, type Lecture } from './repo';
import { readRecall, saveRecall } from './recallStore';
import { lectureTitle } from './title';

interface Round { only: boolean; parts: RecallPart[]; at: number; got: string[]; lost: string[] }

/** From memory: a heading, an empty page, and then the notes to compare with. Needs no AI. */
export default function RecallPage() {
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const tr = t.lectures.recall;
  useHideTabBar();
  const [lecture, setLecture] = useState<Lecture | null | undefined>(undefined);
  const { failed, failOr, attempt, retry } = useFailed();
  const [round, setRound] = useState<Round | null>(null);
  const [text, setText] = useState('');
  const [hint, setHint] = useState(false);
  /** The points ticked while comparing; null while still writing. */
  const [ticked, setTicked] = useState<string[] | null>(null);
  const [cards, setCards] = useState<'saving' | 'failed' | number | null>(null);
  const top = useRef<HTMLHeadingElement>(null);

  const begin = (l: Lecture, only: string[] | undefined) => {
    setRound({ only: !!only, parts: recallParts(l.notes!, only), at: 0, got: [], lost: [] });
    setText(''); setHint(false); setTicked(null); setCards(null);
  };
  useEffect(() => {
    lectureRepo.get(id).then((l) => {
      setLecture(l);
      if (!l?.notes) return;
      const before = readRecall(id), there = stillThere(before, l.notes);
      if (before?.open) {
        // Go on where a reload or a closed tab stopped it.
        const { only, part, text: written, got, lost } = before.open, parts = recallParts(l.notes, only ? there.missed : undefined);
        if (part < parts.length) { setRound({ only, parts, at: part, got, lost }); setText(written); return; }
      }
      if (!there.missed.length) begin(l, undefined);
    }).catch(failOr(() => setLecture(null)));
  }, [id, attempt, failOr]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (lecture === undefined) return <Loading label={t.common.loading} />;
  if (!lecture) return <NotThere message={t.lectures.notFound} to="/lectures" label={t.lectures.title} />;
  const back = <BackLink to={`/lectures/${id}`} label={lectureTitle(lecture, t.lectures.untitled, locale)} />;
  if (!lecture.notes) return (
    <div className="mx-auto max-w-2xl space-y-4">{back}
      <Card className="space-y-4 p-8 text-center"><p>{tr.noNotes}</p><Link to={`/lectures/${id}`} className={`${linkButton} bg-brand-600 text-white hover:bg-brand-700`}>{tr.toLecture}</Link></Card>
    </div>
  );
  const notes = lecture.notes, there = stillThere(readRecall(id), notes);
  const total = round?.parts.reduce((n, p) => n + p.items.length, 0) ?? 0;
  const part = round?.parts[round.at];

  const keep = (r: Round, written: string) => {
    const before = readRecall(id);
    saveRecall(id, { at: Date.now(), known: before?.known ?? [], missed: before?.missed ?? [], open: { only: r.only, part: r.at, text: written, got: r.got, lost: r.lost } });
  };
  const write = (v: string) => { setText(v); if (round) keep(round, v); };
  const next = () => {
    if (!round || !part || !ticked) return;
    const keys = part.items.map((x) => x.key);
    const r = { ...round, at: round.at + 1, got: [...round.got, ...keys.filter((k) => ticked.includes(k))], lost: [...round.lost, ...keys.filter((k) => !ticked.includes(k))] };
    setRound(r); setText(''); setHint(false); setTicked(null);
    if (r.at < r.parts.length) { keep(r, ''); } else {
      saveRecall(id, afterRound(readRecall(id), r.got, r.lost, Date.now()));
      track({ quizzes: 1 });
      play('done');
    }
    requestAnimationFrame(() => top.current?.focus());
  };
  const lost = round ? round.parts.map((p) => ({ ...p, items: p.items.filter((x) => round.lost.includes(x.key)) })).filter((p) => p.items.length) : [];
  const makeCards = async () => {
    const have = new Set((lecture.flashcards?.cards ?? []).map((c) => c.front.trim()));
    const fresh = lost.flatMap((p) => p.items.map((x) => cardFor(x, p.heading))).filter((c) => !have.has(c.front.trim()) && have.add(c.front.trim()));
    const flashcards = { ...(lecture.flashcards ?? {}), cards: [...fresh, ...(lecture.flashcards?.cards ?? [])].slice(0, MAX_CARDS) };
    setCards('saving');
    try {
      if (fresh.length) await lectureRepo.update(id, { flashcards });
      setLecture({ ...lecture, flashcards }); setCards(fresh.length);
    } catch { setCards('failed'); }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {back}
      <h1 ref={top} tabIndex={-1} className="font-display text-2xl font-bold outline-none sm:text-3xl">{tr.title}</h1>

      {!round ? (
        <Card className="flex flex-wrap items-center gap-5 p-5 sm:p-6">
          <LiveWave expression="thinking" size={88} className="shrink-0" />
          <div className="min-w-0 flex-[1_1_15rem] space-y-3">
            <p className="font-display text-xl font-bold">{tr.lastTime(there.missed.length)}</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => begin(lecture, there.missed)}>{tr.onlyMissed}</Button>
              <Button variant="secondary" onClick={() => begin(lecture, undefined)}>{tr.everything}</Button>
            </div>
          </div>
        </Card>
      ) : part ? (
        <>
          <div className="flex items-center gap-3">
            <p className="shrink-0 text-sm font-semibold text-muted">{tr.part(round.at + 1, round.parts.length)}</p>
            <div className="flex flex-1 gap-1" aria-hidden="true">
              {round.parts.map((p, i) => <span key={p.id} className={cn('h-2 flex-1 rounded-full', i < round.at ? 'bg-brand-600 dark:bg-brand-300' : i === round.at ? 'bg-accent-400' : 'bg-line')} />)}
            </div>
          </div>
          <Card key={part.id} className="animate-fade-in space-y-4 p-5 sm:p-7">
            <div>
              <h2 className="font-display text-2xl font-bold leading-tight" dir="auto">{part.heading || tr.terms}</h2>
              {ticked === null && part.heading && <p className="mt-1 text-muted">{tr.points(part.items.length)}</p>}
            </div>
            {ticked === null ? (
              <>
                {!part.heading && <ul className="flex flex-wrap gap-2">{part.items.map((x) => <li key={x.key} className="rounded-full bg-brand-50 px-3.5 py-1.5 font-semibold text-brand-800 dark:bg-brand-900/40 dark:text-brand-100" dir="auto"><RichInline text={x.term!} /></li>)}</ul>}
                <div className="space-y-2.5">
                  <label htmlFor="recall" className="block text-sm text-muted">{tr.how}</label>
                  <Textarea id="recall" rows={6} maxLength={4000} dir="auto" value={text} onChange={(e) => write(e.target.value)} />
                </div>
                {hint && <ul className="space-y-1 rounded-2xl bg-accent-200/60 px-4 py-3 dark:bg-accent-600/15" role="status">{part.items.map((x) => <li key={x.key} dir="auto">{firstWords(x.text)}</li>)}</ul>}
                <div className="flex flex-wrap gap-2">
                  <Button size="lg" onClick={() => setTicked([])}>{tr.compare}</Button>
                  {!hint && <Button size="lg" variant="ghost" icon={<Lightbulb className="size-5" />} onClick={() => setHint(true)}>{tr.hint}</Button>}
                </div>
              </>
            ) : (
              <>
                {text.trim() && (
                  <div className="rounded-2xl bg-surface-2 px-4 py-3">
                    <p className="text-sm font-semibold text-muted">{tr.yours}</p>
                    <p className="whitespace-pre-wrap [overflow-wrap:anywhere]" dir="auto">{ltr(text.trim())}</p>
                  </div>
                )}
                <div role="group" aria-labelledby="recall-tick" className="space-y-2">
                  <p id="recall-tick" className="font-semibold">{tr.tick}</p>
                  {part.items.map((x) => {
                    const on = ticked.includes(x.key);
                    return (
                      <button key={x.key} type="button" role="checkbox" aria-checked={on} onClick={() => setTicked(on ? ticked.filter((k) => k !== x.key) : [...ticked, x.key])}
                        className={cn('flex w-full items-start gap-3 rounded-[1.25rem] border-2 px-3.5 py-3 text-start transition-[background-color,border-color] duration-200',
                          on ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' : 'border-line bg-surface hover:border-brand-300')}>
                        <span aria-hidden="true" className={cn('mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg border-2', on ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-muted')}>{on && <Check className="size-4" weight="bold" />}</span>
                        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]" dir="auto">{x.term && <strong className="block"><RichInline text={x.term} /></strong>}<RichInline text={x.text} /></span>
                      </button>
                    );
                  })}
                </div>
                <Button size="lg" onClick={next} icon={<ArrowRight className="size-5 rtl:-scale-x-100" />}>{round.at + 1 < round.parts.length ? tr.next : tr.finish}</Button>
              </>
            )}
          </Card>
        </>
      ) : (
        <Card className="animate-fade-in space-y-5 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-5">
            <LiveWave expression={lost.length ? 'happy' : 'starry'} size={96} className="shrink-0" />
            <div className="min-w-0 flex-[1_1_14rem]">
              <p className="font-display text-xl font-bold">{tr.result(round.got.length, total)}</p>
              <p className="text-muted">{lost.length ? tr.gaps : tr.noGaps}</p>
            </div>
          </div>
          {lost.map((p) => (
            <section key={p.id}>
              <h2 className="font-display text-lg font-bold" dir="auto">{p.heading || t.lectures.keyTerms}</h2>
              <ul className="notes-points mt-1.5 space-y-2">{p.items.map((x) => <li key={x.key} dir="auto">{x.term && <><strong><RichInline text={x.term} /></strong>: </>}<RichInline text={x.text} /></li>)}</ul>
            </section>
          ))}
          {lost.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button icon={<RotateCcw className="size-4" />} onClick={() => begin(lecture, round.lost)}>{tr.tryMissed}</Button>
              {typeof cards !== 'number' && <Button variant="secondary" loading={cards === 'saving'} icon={<Layers className="size-4" />} onClick={() => void makeCards()}>{tr.makeCards}</Button>}
            </div>
          )}
          {typeof cards === 'number' && <p role="status" className="font-semibold">{tr.cardsMade}</p>}
          {cards === 'failed' && <Alert tone="error">{tr.cardsFailed}</Alert>}
          {!lost.length && <Link to={`/lectures/${id}`} className={`${linkButton} bg-brand-600 text-white hover:bg-brand-700`}>{tr.toLecture}</Link>}
        </Card>
      )}
    </div>
  );
}
