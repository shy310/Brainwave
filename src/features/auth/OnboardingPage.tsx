import { WaveHere } from '@/wave/Here';
import { Paper } from '@/ui/Paper';
import { useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useAuth } from './AuthProvider';
import { AGE_TEXTS } from './ageTexts';
import { takeReturnTo } from './returnTo';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { Field, Input, Select } from '@/ui/Field';
import { Segmented } from '@/ui/Segmented';
import { Alert } from '@/ui/Alert';
import { Logo } from '@/ui/Logo';
import { GRADES, type Grade } from '@shared/grades';
import { NATIVE_NAME, LOCALES, type Locale } from '@shared/locales';
import { STUDY_GOALS, summaryModeForGoal, type StudyGoal } from '@shared/profile';
import { LECTURE_LANGUAGES, type LectureLanguage } from '@shared/lectures';

export default function OnboardingPage() {
  const { t, locale, setLocale } = useI18n();
  const { profile, updateProfile, child } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(profile?.display_name ?? '');
  const [grade, setGrade] = useState<Grade>(profile?.grade ?? '9');
  const [goal, setGoal] = useState<StudyGoal>(profile?.study_goal ?? 'understand');
  const [lectureLanguage, setLectureLanguage] = useState<LectureLanguage>(profile?.lecture_language ?? 'auto');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [noName, setNoName] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);

  if (profile?.onboarded) return <Navigate to="/" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    // Say what's missing instead of a button that does nothing.
    if (!name.trim()) { setNoName(true); nameInput.current?.focus(); return; }
    setBusy(true); setError(false);
    try {
      await updateProfile({
        display_name: name.trim(), grade, locale, onboarded: true,
        // The goal sets how notes are written; both can be changed later in Settings.
        study_goal: goal, summary_mode: summaryModeForGoal(goal), lecture_language: lectureLanguage,
      });
      navigate(takeReturnTo(), { replace: true });
    } catch { setError(true); } finally { setBusy(false); }
  };

  return (
    <div className="min-h-dvh bg-ground"><div className="mx-auto flex max-w-xl flex-col px-3 py-6 sm:px-4 sm:py-10">
      <Logo className="self-start max-sm:ms-2" />
      <Paper className="mt-20">
        <WaveHere at="ledge" tell="hello" />
        <form onSubmit={submit} noValidate className="space-y-5">
          <div>
            <h1 className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{t.onboarding.title}</h1>
            <p className="mt-2 text-[1.0625rem] text-muted">{t.onboarding.subtitle}</p>
          </div>
          {error && <Alert tone="error">{t.auth.errors.generic}</Alert>}
          <Field label={t.onboarding.name} hint={child ? AGE_TEXTS[locale].nameOnce : undefined} error={noName && !name.trim() ? t.onboarding.nameMissing : undefined}>
            {(id, describedBy) => <Input ref={nameInput} id={id} required aria-invalid={noName && !name.trim()} aria-describedby={describedBy} maxLength={60} autoComplete="given-name" placeholder={t.onboarding.namePlaceholder} value={name} onChange={e => setName(e.target.value)} />}
          </Field>
          <Field label={t.onboarding.grade}>
            {id => (
              <Select id={id} value={grade} onChange={e => setGrade(e.target.value as Grade)}>
                {GRADES.map(g => <option key={g} value={g}>{t.grades[g]}</option>)}
              </Select>
            )}
          </Field>
          <Field label={t.home.goal}>
            {id => (
              <Select id={id} value={goal} onChange={e => setGoal(e.target.value as StudyGoal)}>
                {STUDY_GOALS.map(g => <option key={g} value={g}>{t.home.goals[g]}</option>)}
              </Select>
            )}
          </Field>
          <Field label={t.home.lectureLanguage}>
            {id => (
              <Select id={id} value={lectureLanguage} onChange={e => setLectureLanguage(e.target.value as LectureLanguage)}>
                {LECTURE_LANGUAGES.map(l => <option key={l} value={l}>{t.lectures.languages[l]}</option>)}
              </Select>
            )}
          </Field>
          <div className="space-y-1.5">
            <span className="block font-semibold">{t.onboarding.language}</span>
            <Segmented<Locale> pairs label={t.onboarding.language} value={locale} onChange={setLocale}
              options={LOCALES.map((l) => ({ value: l, label: NATIVE_NAME[l] }))} />
          </div>
          <Button type="submit" block size="lg" loading={busy}>{t.onboarding.finish}</Button>
        </form>
      </Paper>
    </div></div>
  );
}
