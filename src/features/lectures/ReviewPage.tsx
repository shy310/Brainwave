import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { linkButton } from '@/ui/linkButton';
import { BackLink, ToolHero } from '@/ui/PageHeader';
import { useHideTabBar } from '@/app/chrome';
import { Loading } from '@/ui/Wave';

import { useI18n } from '@/i18n';
import { ExampleLectureButton } from '@/features/lectures/ExampleLecture';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Headphones, Undo2, Users } from '@/ui/icons';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { FlipCard } from '@/ui/FlipCard';
import { Mascot } from '@/ui/Mascot';
import { Rich } from '@/ui/Rich';
import { SoundToggle } from '@/ui/SoundToggle';
import { useCardKeys } from '@/ui/useCardKeys';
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
  const [reviewed, setReviewed] = useState(0);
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

  const card = queue?.[0];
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
    setReviewed((n) => n + 1);
    setFlipped(false);
    // A missed card comes back at the end of this session.
    setQueue((q) => (q ? [...q.slice(1), ...(next.box === 0 ? [card] : [])] : q));
  };

  const undo = before && states ? () => {
    void unrate(states, before[0]);
    setStates(new Map(states));
    setReviewed((n) => n - 1);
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
          <BackLink to="/lectures" label={t.lectures.title} />
          <h1 className="text-2xl font-extrabold">{tr.title}</h1>
        </div>
      ) : <ToolHero tool="review" back={{ to: '/lectures', label: t.lectures.title }} title={tr.title} subtitle={tr.explain} />}

      {error && <Alert tone="error">{t.auth.errors.generic}</Alert>}
      {!queue && !error && <Loading label={t.common.loading} />}

      {queue && !card && rest.length > 0 && (
        <Card className="flex flex-col items-center gap-3 p-8 text-center" aria-live="polite">
          <Mascot mood="celebrating" size={104} />
          <p className="font-display text-2xl font-bold">{tr.setDone}</p>
          <p className="max-w-sm text-muted">{tr.doneBody(reviewed)} {tr.setRest(rest.length)}</p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            <Button size="lg" onClick={anotherSet}>{tr.setMore(nextSet(rest).set.length)}</Button>
            <Link to="/" className={cn(linkButton, 'text-brand-700 hover:bg-surface-2 dark:text-brand-300')}>{tr.setStop}</Link>
          </div>
          {undoButton}
        </Card>
      )}

      {queue && !card && !rest.length && (
        <Card className="flex flex-col items-center gap-3 p-8 text-center" aria-live="polite">
          <Mascot mood={reviewed ? 'celebrating' : total ? 'happy' : 'curious'} size={104} />
          <p className="font-display text-2xl font-bold">{reviewed ? tr.done : total ? tr.none : tr.noCards}</p>
          {reviewed > 0 && <p className="text-muted">{tr.doneBody(reviewed)}</p>}
          {total > 0 && nextDue() && <p className="text-sm text-muted">{tr.next(nextDue())}</p>}
          {total === 0 && !reviewed && <ExampleLectureButton variant="primary" onAdded={() => setAdded((n) => n + 1)} />}
          {undoButton}
        </Card>
      )}

      {card && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-sm text-muted">
            <span className="rounded-full bg-violet-50 px-3 py-1 font-semibold tabular-nums text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">{tr.left(queue!.length)}</span>
            {!states?.has(card.key) && <span className="me-auto rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">{tr.isNew}</span>}
            <span className="flex items-center gap-1">{undoButton}<SoundToggle /></span>
          </div>
          <FlipCard flipped={flipped} onFlip={flip} cardId={`${card.key}-${reviewed}`} swipe={{ again: tr.again, knew: tr.good, onSwipe: (knew) => void answer(knew ? 'good' : 'again') }} hint={!flipped && t.lectures.flip} meta={t.lectures.study.from(card.lectureTitle)}>
            <Rich text={flipped ? card.back : card.front} className={cn('max-w-full [overflow-wrap:anywhere]', flipped ? 'text-lg' : 'font-display text-2xl font-bold')} />
          </FlipCard>
          {flipped && (
            <div ref={showKeys} className="grid scroll-mb-6 grid-cols-3 gap-2">
              {RATINGS.map(({ rating, variant }) => (
                <Button key={rating} variant={variant} aria-label={`${tr[rating]} · ${back(rating)}`} className="h-auto min-h-14 px-2! py-2" onClick={() => void answer(rating)}>
                  <span className="flex flex-col leading-tight"><span className="text-base font-bold">{tr[rating]}</span><span className="text-xs font-medium opacity-80">{back(rating)}</span></span>
                </Button>
              ))}
            </div>
          )}
          {flipped && <SwipeHint keys={3} />}
          {!flipped && <div className="flex flex-wrap items-center justify-center gap-x-2">
            <Button variant="ghost" icon={<Users className="size-5" />} onClick={() => setAsked(true)}>{QUIZ_ME_TEXTS[locale].title}</Button>
            {canHear && <Button variant="ghost" icon={<Headphones className="size-5" />} onClick={openEar}>{EAR_TEXTS[locale].title}</Button>}
          </div>}
        </div>
      )}
      {asked && <QuizMe card={card} turn={`${card?.key}-${reviewed}`} left={tr.left(queue?.length ?? 0)} onAnswer={(knew) => void answer(knew ? 'good' : 'again')} onClose={() => setAsked(false)} />}
      {ear && (
        <ByEar card={card} turn={`${card?.key}-${reviewed}-${ear.aside.length}`} left={tr.left(queue!.length)} answered={reviewed - ear.from} aside={ear.aside.length}
          onAnswer={(knew) => void answer(knew ? 'good' : 'again')} onSkip={skip} onClose={closeEar} />
      )}
    </div>
  );
}
