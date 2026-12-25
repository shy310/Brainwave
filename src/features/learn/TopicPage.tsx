import { NotThere } from '@/ui/NotThere';
import { useEffect, useMemo } from 'react';
import { ReportButton } from '@/ui/ReportButton';
import { Link, useParams } from 'react-router';
import { CheckCircle2, Clapperboard, Headphones, MessageCircle, RefreshCw, Target } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { callAi } from '@/lib/api';
import { storage } from '@/lib/storage';
import { DifficultyPicker } from './DifficultyPicker';
import { lessonKey, readLesson, useDifficulty } from './lessonCache';
import { cn } from '@/lib/cn';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { Rich, RichInline } from '@/ui/Rich';
import { WaveLoader } from '@/ui/WaveLoader';
import { findTopic } from '@shared/curriculum';
import { type Lesson } from '@shared/learn';
import { BackLink } from './CoursePage';
import { QuestionCard } from './QuestionCard';
import { SUBJECT_META } from './subjects';
import { useProgress } from './ProgressProvider';
import { TryNow } from '@/features/search/TryNow';
import { topicStatus } from './progress';
import { StatusText } from './StatusBadge';
import { ReadingTools } from '@/features/reading/ReadingTools';
import { lessonParts } from '@/features/reading/parts';
import { useAiTask } from './useAiTask';

export default function TopicPage() {
  const { topicId = '' } = useParams();
  const { t, locale } = useI18n();
  const { profile } = useAuth();
  const { progress, markLesson, recordPractice } = useProgress();
  const lesson = useAiTask<Lesson>();
  const ref = findTopic(topicId);
  const [difficulty, setDifficulty] = useDifficulty();
  const key = lessonKey(topicId, locale, profile?.grade ?? '9', difficulty);

  useEffect(() => {
    lesson.reset();
    const cached = readLesson(key);
    if (cached) lesson.setData(cached);
  }, [key]);
  const parts = useMemo(() => (lesson.data ? lessonParts(lesson.data, locale, t.learn) : []), [lesson.data, locale, t]);

  if (!ref) return <NotThere message={t.learn.topicNotFound} to="/learn" label={t.learn.backToLearn} />;
  const { topic, unit, course } = ref;
  const meta = SUBJECT_META[course.subject];
  const p = progress[topicId];
  const status = topicStatus(p);

  const generate = async () => {
    const result = await lesson.run((signal) => callAi<Lesson>('lesson', { topicId, difficulty }, signal));
    if (result) storage.set(key, JSON.stringify(result));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <BackLink to={`/learn/course/${course.id}`} label={`${t.subjects[course.subject]} · ${t.bands[course.band]}`} />

      <header className="space-y-3">
        <p className="flex items-center gap-2 font-semibold text-muted"><i aria-hidden="true" className={cn('h-4 w-[5px] rounded-[3px]', meta.field)} />{unit.title[locale]}</p>
        <h1 className="text-[2rem] leading-[1.08] sm:text-[2.6rem]">{topic.title[locale]}</h1>
        <p className="text-lg text-muted">{topic.description[locale]}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <StatusText status={status} />
          {p?.quiz_attempts ? <span className="text-sm text-muted tabular-nums">{t.quiz.title}: {p.best_score}%</span> : null}
        </div>
        {topic.prerequisites.length > 0 && (
          <p className="text-sm text-muted">
            {t.learn.buildsOn}:{' '}
            {topic.prerequisites.map((id, i) => {
              const pre = findTopic(id);
              return pre ? (
                <span key={id}>{i > 0 && ', '}<Link to={`/learn/topic/${id}`} className="font-medium text-link hover:underline ">{pre.topic.title[locale]}</Link></span>
              ) : null;
            })}
          </p>
        )}
      </header>

      <nav className="flex flex-wrap gap-2" aria-label={topic.title[locale]}>
        <Link to={`/learn/topic/${topicId}/quiz`} className={cn(linkButton, 'press bg-brand-600 text-white hover:bg-brand-700')}>
          <Target className="size-4" aria-hidden="true" />{t.learn.takeQuiz}
        </Link>
        <Link to={`/tutor?topic=${topicId}`} className={cn(linkButton, 'press bg-surface-2 hover:bg-line')}>
          <MessageCircle className="size-4" aria-hidden="true" />{t.learn.askTutor}
        </Link>
        <Link to={`/videos?topic=${topicId}`} className={cn(linkButton, 'press bg-surface-2 hover:bg-line')}>
          <Clapperboard className="size-4" aria-hidden="true" />{t.videos.watchVideo}
        </Link>
        <Link to={`/podcasts?topic=${topicId}`} className={cn(linkButton, 'press bg-surface-2 hover:bg-line')}>
          <Headphones className="size-4" aria-hidden="true" />{t.podcasts.listen}
        </Link>
      </nav>

      {!lesson.data && !lesson.loading && (
        <section className="space-y-4 border-t-2 border-fg pt-5">
          <DifficultyPicker value={difficulty} onChange={setDifficulty} className="w-full" />
          {lesson.error && <Alert tone="error" className="w-full text-start">{lesson.error}</Alert>}
          <Button size="lg" onClick={generate}>
            {lesson.error ? t.common.tryAgain : t.learn.startLesson}
          </Button>
        </section>
      )}

      {lesson.loading && (
        <section className="space-y-4 border-t-2 border-fg pt-5" data-wave="work" aria-busy="true">
          <div className="flex items-center gap-3">
            
            <p className="flex flex-col gap-1.5 font-medium text-muted" role="status">{t.learn.writingLesson}<WaveLoader /></p>
          </div>
          {[80, 95, 70, 88].map((w, i) => <div key={i} className="h-4 animate-pulse rounded bg-surface-2" style={{ width: `${w}%` }} />)}
        </section>
      )}

      {lesson.data && !lesson.loading && (
        <article className="space-y-10 animate-fade-in">
          <ReadingTools key={key} id={key} parts={parts}>
            <div className="space-y-10">
              <div className="space-y-9">
                <p data-read="hook" className="text-[1.25em] font-semibold leading-[1.45]"><RichInline text={lesson.data.hook} /></p>
                {lesson.data.sections.map((s, i) => (
                  <section key={i} className="space-y-2">
                    {s.heading && <h2 data-read={`h${i}`} className="text-[1.55em] font-extrabold leading-tight tracking-tight"><RichInline text={s.heading} /></h2>}
                    <Rich text={s.body} readAs={`b${i}`} />
                  </section>
                ))}
              </div>

              {lesson.data.example.problem && (
                <section className="space-y-4 rounded-[var(--radius-card)] bg-surface-2 p-5 sm:p-7">
                  <h2 data-read="hx" className="text-[1.35em] font-extrabold tracking-tight">{t.learn.example}</h2>
                  <Rich text={lesson.data.example.problem} readAs="x" />
                  <ol className="space-y-2">
                    {lesson.data.example.steps.map((s, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="read-mark w-5 shrink-0 text-[1.15em] font-extrabold tabular-nums text-link">{i + 1}</span>
                        <Rich text={s} readAs={`x${i}`} className="min-w-0 flex-1" />
                      </li>
                    ))}
                  </ol>
                  {lesson.data.example.answer && (
                    <p data-read="xa" className="border-t-2 border-line pt-3 font-semibold">{t.learn.answer}: <RichInline text={lesson.data.example.answer} /></p>
                  )}
                </section>
              )}

              <section>
                <h2 data-read="hk" className="mb-4 text-[1.55em] font-extrabold leading-tight tracking-tight">{t.learn.keyPoints}</h2>
                <ul className="border-t-[1.5px] border-line">
                  {lesson.data.keyPoints.map((k, i) => (
                    <li key={i} className="flex gap-3 border-b-[1.5px] border-line py-3">
                      <CheckCircle2 className="read-mark mt-1 size-5 shrink-0 text-accent-500" aria-hidden="true" />
                      <span data-read={`k${i}`}><RichInline text={k} /></span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </ReadingTools>

          <section>
            <h2 className="mb-4 text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.learn.checkpoint}</h2>
            <QuestionCard key={lesson.data.checkpoint.prompt} question={lesson.data.checkpoint} topicId={topicId}
              onAnswered={() => markLesson(topicId)} onPractice={() => recordPractice(topicId)} />
          </section>

          <div className="flex flex-wrap items-center gap-2">
            {p?.lesson_done ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-5" aria-hidden="true" />{t.learn.lessonDone}
              </span>
            ) : (
              <Button variant="secondary" onClick={() => markLesson(topicId)}>{t.learn.markDone}</Button>
            )}
            <Link to={`/learn/topic/${topicId}/quiz`} className={cn(linkButton, 'press bg-brand-600 text-white hover:bg-brand-700')}>
              <Target className="size-4" aria-hidden="true" />{t.learn.takeQuiz}
            </Link>
            <Button variant="ghost" icon={<RefreshCw className="size-4" />} onClick={generate}>{t.learn.rewrite}</Button>
            <ReportButton kind="lesson" text={() => [lesson.data!.title, lesson.data!.hook, ...lesson.data!.sections.flatMap((x) => [x.heading, x.body])].join('\n')} />
          </div>
        </article>
      )}

      <TryNow topicId={topicId} />
    </div>
  );
}
