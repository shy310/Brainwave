import { WaveHere } from '@/wave/Here';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { linkButton } from '@/ui/linkButton';
import { BackLink, ToolHero } from '@/ui/PageHeader';
import { useHideTabBar, useStudying } from '@/app/chrome';
import { Loading } from '@/ui/WaveLoader';

import { useI18n } from '@/i18n';
import { ExampleLectureButton } from '@/features/lectures/ExampleLecture';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Headphones, Undo2, Users } from '@/ui/icons';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { FlipCard } from '@/ui/FlipCard';
import { Rich } from '@/ui/Rich';
import { useCardKeys } from '@/ui/useCardKeys';
import { CardRound } from './CardRound';
import { showKeys, SwipeHint } from './Flashcards';
import { buildQueue, nextSet, preview, type CardState, type Rating } from '@shared/srs';
import { lectureTitle } from './title';
import { lectureRepo } from './repo';
import { rate, reviewCards, unrate, reviewRepo, type ReviewCard } from './reviews';
import { dateLocale } from '@shared/locales';
import { primeAudio, useCloudVoices } from '@/features/media/cloudVoice';
import { useVoices } from '@/features/media/speech';
import { voiceFor } from '@/features/media/sayAll';
import { ByEar, cardLang } from './ByEar';
import { EAR_TEXTS } from './earTexts';
import { QuizMe } from './QuizMe';
import { QUIZ_ME_TEXTS } from './quizMeTexts';

const RATINGS: { rating: Rating; variant: 'secondary' | 'primary' }[] = [
  { rating: 'again', variant: 'secondary' }, { rating: 'good', variant: 'primary' }, { rating: 'easy', variant: 'secondary' },
];

/** Today's flashcard review across every lecture, scheduled by spaced repetition. */
export default function ReviewPage() {
  const { t, locale } = useI18n();
  const tr = t.lectures.review;
  const [states, setStates] = useState<Map<string, CardState> | null>(null);
  const [queue, setQueue] = useState<ReviewCard[] | null>(null);
  /** The cards after this set of ten. */
  const [rest, setRest] = useState<ReviewCard[]>([]);
  const [total, setTotal] = useState(0);
  const [flipped, setFlipped] = useState(false);
  /** The answers of this visit, by card. One that comes back is answered twice, and still is one card. */
  const [answers, setAnswers] = useState<string[]>([]);
  const reviewed = answers.length, cards = new Set(answers).size;
  const [error, setError] = useState(false);
  const [before, setBefore] = useState<ReviewCard[] | null>(null);

  const [added, setAdded] = useState(0);
  useEffect(() => {
    Promise.all([lectureRepo.studyMaterial('all'), reviewRepo.list()]).then(([lectures, st]) => {
      const cards = reviewCards(lectures, (l) => lectureTitle(l, t.lectures.untitled, locale));
      const { set: q, rest: after } = nextSet(buildQueue(cards, st, Date.now()));
      setRest(after);
      setTotal(cards.length);
      setStates(st);
      setQueue(q);
    }).catch(() => setError(true));
    // Built once per visit; ratings change the queue from here on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [added]);

  const card = queue?.[0], navigate = useNavigate();
  useStudying(!!card);
  useHideTabBar(Boolean(card));

  // By ear: cards heard without a tap wait here, and come back to the front when the student looks again.
  const [params, setParams] = useSearchParams();
  const [ear, setEar] = useState<{ aside: ReviewCard[]; from: number } | null>(null);
  const lang = card ? cardLang(card, locale) : locale;
  useVoices(lang);
  const cloud = !!useCloudVoices();
  const canHear = voiceFor(lang, cloud) !== null;
  const openEar = () => { primeAudio(); setEar({ aside: [], from: reviewed }); };
  const closeEar = () => {
    if (ear?.aside.length) { setQueue((q) => [...ear.aside, ...(q ?? [])]); setBefore(null); }
    setFlipped(false);
    setEar(null);
  };
  const skip = () => {
    if (!card) return;
    setEar((e) => e && { ...e, aside: [...e.aside, card] });
    setQueue((q) => (q ? q.slice(1) : q));
  };
  /** Somebody else holds the screen and asks. */
  const [asked, setAsked] = useState(false);
  useEffect(() => { if (card && params.has('ask')) { setParams({}, { replace: true }); setAsked(true); } }, [card, params, setParams]);

  // The search opens it directly ("?ear").
  const wanted = params.has('ear') && !!card && canHear;
  useEffect(() => { if (wanted) { setParams({}, { replace: true }); openEar(); } }, [wanted]);

  const answer = async (rating: Rating) => {
    if (!card || !states) return;
    setBefore(queue);
    const next = await rate(states, card, rating);
    play(next.box !== 0 && queue!.length === 1 ? 'done' : next.box ? 'right' : 'wrong');
    setStates(new Map(states));
    setAnswers((a) => [...a, card.key]);
    setFlipped(false);
    // A missed card comes back at the end of this session.
    setQueue((q) => (q ? [...q.slice(1), ...(next.box === 0 ? [card] : [])] : q));
  };

  const undo = before && states ? () => {
    void unrate(states, before[0]);
    setStates(new Map(states));
    setAnswers((a) => a.slice(0, -1));
    setQueue(before);
    setBefore(null);
    setFlipped(true); // back to the answer, to choose again
  } : undefined;
  const anotherSet = () => {
    const { set, rest: after } = nextSet(rest);
    setBefore(null);
    setQueue(set);
    setRest(after);
  };
  const flip = () => setFlipped((f) => !f);
  useCardKeys({ flipped: flipped && Boolean(card) && !ear, flip: ear ? () => {} : flip, answers: RATINGS.map(({ rating }) => () => void answer(rating)), undo: ear ? undefined : undo });
  const undoButton = undo && (
    <Button variant="ghost" size="sm" icon={<Undo2 className="size-4 rtl:-scale-x-100" />} onClick={undo}>{t.lectures.undoAnswer}</Button>
  );

  /** When a card comes back after this answer. */
  const back = (rating: Rating) => {
    const p = preview(states?.get(card?.key ?? ''), rating);
    return p.minutes ? tr.inMinutes(p.minutes) : tr.inDays(p.days!);
  };

  const nextDue = () => {
    const soonest = Math.min(...[...(states?.values() ?? [])].map((s) => s.due));
    if (!Number.isFinite(soonest)) return '';
    return new Date(soonest).toLocaleString(dateLocale(locale), { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {card || (!queue && !error) || reviewed > 0 ? (
        // While reviewing, the card is the page: the answer keys fit on a phone without scrolling.
        <div className="space-y-1">
          <BackLink to="/study" label={t.nav.study} />
          <h1 className="text-2xl font-extrabold">{tr.title}</h1>
        </div>
      ) : <ToolHero tool="review" back={{ to: '/study', label: t.nav.study }} title={tr.title} subtitle={tr.explain} />}

      {error && <Alert tone="error">{t.auth.errors.generic}</Alert>}
      {!queue && !error && <Loading label={t.common.loading} />}

      {queue && !card && rest.length > 0 && (
        <div className="rounded-[1.25rem] border-2 border-line p-5 sm:p-7" aria-live="polite">
          <WaveHere />
          <p className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{tr.setDone}</p>
          <p className="mt-1.5 text-[1.0625rem] text-muted">{tr.doneBody(cards)} {tr.setRest(rest.length)}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button size="lg" onClick={anotherSet}>{tr.setMore(nextSet(rest).set.length)}</Button>
            <Link to="/" className={cn(linkButton, 'text-link hover:bg-surface-2 ')}>{tr.setStop}</Link>
          </div>
          {undoButton}
        </div>
      )}

      {queue && !card && !rest.length && (
        <div className="rounded-[1.25rem] border-2 border-line p-5 sm:p-7" aria-live="polite">
          {reviewed ? <WaveHere /> : <WaveHere at="ledge" tell="hello" />}
          <p className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{reviewed ? tr.done : total ? tr.none : tr.noCards}</p>
          {reviewed > 0 && <p className="mt-1.5 text-[1.0625rem] text-muted">{tr.doneBody(cards)}</p>}
          {total > 0 && nextDue() && <p className="mt-1 text-muted">{tr.next(nextDue())}</p>}
          {total === 0 && !reviewed && <div className="mt-4"><ExampleLectureButton variant="primary" onAdded={() => setAdded((n) => n + 1)} /></div>}
          {undoButton}
        </div>
      )}

      {card && (
        <CardRound full onLeave={() => void navigate('/study')} done={reviewed / (reviewed + queue!.length)} tools={undoButton}
          count={<span className="flex items-center gap-3 font-semibold tabular-nums">{tr.left(queue!.length)}{!states?.has(card.key) && <span className="rounded-lg bg-surface px-2.5 py-1 text-[0.90625rem] text-link">{tr.isNew}</span>}</span>}
          under={flipped && <SwipeHint keys={3} />}
          keys={flipped ? (
            <div ref={showKeys} className="grid scroll-mb-6 grid-cols-3 gap-2">
              {RATINGS.map(({ rating, variant }) => (
                <Button key={rating} variant={variant} aria-label={`${tr[rating]} · ${back(rating)}`} className="h-auto min-h-14 px-2! py-2" onClick={() => void answer(rating)}>
                  <span className="flex flex-col leading-tight"><span className="text-base font-bold">{tr[rating]}</span><span className="text-xs font-medium opacity-80">{back(rating)}</span></span>
                </Button>
              ))}
            </div>
          ) : <div className="flex flex-wrap items-center justify-center gap-x-2">
            <Button variant="ghost" icon={<Users className="size-5" />} onClick={() => setAsked(true)}>{QUIZ_ME_TEXTS[locale].title}</Button>
            {canHear && <Button variant="ghost" icon={<Headphones className="size-5" />} onClick={openEar}>{EAR_TEXTS[locale].title}</Button>}
          </div>}>
          <FlipCard flipped={flipped} onFlip={flip} cardId={`${card.key}-${reviewed}`} swipe={{ again: tr.again, knew: tr.good, onSwipe: (knew) => void answer(knew ? 'good' : 'again') }} hint={!flipped && t.lectures.flip} meta={t.lectures.study.from(card.lectureTitle)}>
            <Rich text={flipped ? card.back : card.front} className={cn('max-w-full [overflow-wrap:anywhere]', flipped ? 'text-xl leading-relaxed' : 'text-[1.7rem] font-extrabold leading-tight tracking-tight')} />
          </FlipCard>
        </CardRound>
      )}
      {asked && <div data-stay><QuizMe card={card} turn={`${card?.key}-${reviewed}`} left={tr.left(queue?.length ?? 0)} onAnswer={(knew) => void answer(knew ? 'good' : 'again')} onClose={() => setAsked(false)} /></div>}
      {ear && (
        <div data-stay><ByEar card={card} turn={`${card?.key}-${reviewed}-${ear.aside.length}`} left={tr.left(queue!.length)} answered={reviewed - ear.from} aside={ear.aside.length}
          onAnswer={(knew) => void answer(knew ? 'good' : 'again')} onSkip={skip} onClose={closeEar} /></div>
      )}
    </div>
  );
}
