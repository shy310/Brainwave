import { createPortal } from 'react-dom';
import { LikesPicker } from '@/features/media/LikesPicker';
import { useLikes } from '@/features/media/likes';
import { LIKES_TEXTS } from '@/features/media/likesTexts';
import { useState, type FormEvent } from 'react';
import { ToolHero } from '@/ui/PageHeader';
import { Bell, BookOpenText, KeyRound, Languages, LifeBuoy, LogOut, ShieldCheck, Mail, Mic, Palette, Trash2, Volume2, Heart, Download } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { AGE_TEXTS } from '@/features/auth/ageTexts';
import { useAuth } from '@/features/auth/AuthProvider';
import { useTheme, type Theme } from '@/app/ThemeProvider';
import { Button } from '@/ui/Button';
import { Field, Input, Select, Textarea } from '@/ui/Field';
import { Segmented } from '@/ui/Segmented';
import { Alert } from '@/ui/Alert';
import { Sheet } from '@/ui/Sheet';
import { ExpandRow, ListItem, ListRow, ListSection } from '@/ui/List';
import { GRADES, type Grade } from '@shared/grades';
import { NATIVE_NAME, LOCALES, type Locale } from '@shared/locales';
import { LECTURE_LANGUAGES, SUMMARY_MODES, type LectureLanguage, type SummaryMode } from '@shared/lectures';
import { supabase } from '@/lib/supabase';
import { setSounds, useSounds } from '@/lib/sound';
import { PASSWORD_TEXTS } from '@/features/auth/passwordTexts';
import { ChangeEmail, ChangePassword, DeleteAccount, supportEmail } from './AccountSection';
import { MyData } from './MyData';
import { MY_DATA_TEXTS } from './myDataTexts';
import { WaveRow } from './WaveRow';
import { StudyReminderControl, useStudyReminder } from './StudyReminderControl';

/** A list of choices that applies on tap (radio semantics), used inside rows that open in place. */
const Choices = <T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; lang?: string }[]; onChange: (v: T) => void }) => (
  <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
    {options.map((o) => (
      <button key={o.value} type="button" role="radio" aria-checked={value === o.value} lang={o.lang} onClick={() => onChange(o.value)}
        className={value === o.value
          ? 'press min-h-11 rounded-xl bg-fg px-4 font-semibold text-bg'
          : 'press min-h-11 rounded-xl bg-surface-2 px-4 font-semibold hover:bg-line'}>
        {o.label}
      </button>
    ))}
  </div>
);

/** Name, grade and learning style: the one place with a Save button. */
const ProfileSheet = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { t, locale } = useI18n();
  const { profile, updateProfile, child } = useAuth();
  const [name, setName] = useState(profile?.display_name ?? '');
  const [grade, setGrade] = useState<Grade>(profile?.grade ?? '9');
  const [style, setStyle] = useState(profile?.tutor_style ?? '');
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle');

  const save = async (e?: FormEvent) => {
    e?.preventDefault();
    setStatus('saving');
    try {
      await updateProfile({ ...(!child && { display_name: name.trim() || profile?.display_name }), grade, tutor_style: style.trim() || null });
      setStatus('idle');
      onClose();
    } catch { setStatus('error'); }
  };

  return (
    <Sheet open={open} onClose={onClose} title={t.settings.editProfile}
      footer={<Button block size="lg" loading={status === 'saving'} onClick={() => void save()}>{t.common.save}</Button>}>
      <form onSubmit={save} className="space-y-4">
        <Field label={t.onboarding.name} hint={child ? AGE_TEXTS[locale].nameStays : undefined}>
          {(id, by) => <Input id={id} aria-describedby={by} disabled={child} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Field label={t.onboarding.grade}>
          {(id) => (
            <Select id={id} value={grade} onChange={(e) => setGrade(e.target.value as Grade)}>
              {GRADES.map((g) => <option key={g} value={g}>{t.grades[g]}</option>)}
            </Select>
          )}
        </Field>
        <Field label={t.tutor.styleLabel} hint={t.tutor.styleHint}>
          {(id) => <Textarea id={id} rows={3} maxLength={500} value={style} onChange={(e) => setStyle(e.target.value)} />}
        </Field>
        {status === 'error' && <Alert tone="error">{t.auth.errors.generic}</Alert>}
      </form>
    </Sheet>
  );
};

export default function SettingsPage() {
  const { t, locale } = useI18n();
  const ts = t.settings;
  const { profile, user, demo, updateProfile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const reminder = useStudyReminder();
  const sounds = useSounds();
  const likes = useLikes();
  const [editing, setEditing] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  /** A choice that couldn't be kept jumps back by itself; the student should know why. */
  const save = (patch: Parameters<typeof updateProfile>[0]) => { setUnsaved(false); updateProfile(patch).catch(() => setUnsaved(true)); };
  const name = profile?.display_name ?? '';
  const mode = profile?.summary_mode ?? 'detailed';
  const lectureLanguage = profile?.lecture_language ?? 'auto';
  const notesLanguage = profile?.notes_language ?? 'app';
  const support = supportEmail();
  const themes: { value: Theme; label: string }[] = [
    { value: 'system', label: ts.themeSystem }, { value: 'light', label: ts.themeLight }, { value: 'dark', label: ts.themeDark },
  ];

  return (
    <div className="stagger mx-auto max-w-3xl space-y-8">
      <ToolHero tool="settings" title={ts.title} />

      {/* Who you are: tap Edit to change it. */}
      <div className="flex items-center gap-4 big:flex-wrap card">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-600 text-2xl font-extrabold text-white" aria-hidden="true">
          {(name.trim()[0] ?? '?').toLocaleUpperCase()}
        </span>
        <div className="min-w-0 flex-1 big:basis-[55%]">
          <p className="line-clamp-2 [overflow-wrap:anywhere] text-xl font-extrabold tracking-tight" dir="auto">{name || t.home.greeting('')}</p>
          <p className="text-sm text-muted [overflow-wrap:anywhere]">{t.grades[profile?.grade ?? '9']}{!demo && user?.email ? ` · ${user.email}` : ''}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setEditing(true)} aria-label={ts.editProfile}>{ts.edit}</Button>
      </div>
      <ProfileSheet key={editing ? 'open' : 'closed'} open={editing} onClose={() => setEditing(false)} />

      <ListSection title={ts.study}>
        <ExpandRow icon={BookOpenText} label={t.lectures.notesStyle} value={t.lectures.summaryModes[mode]}>
          <div className="space-y-2">
            <Choices<SummaryMode> label={t.lectures.notesStyle} value={mode} onChange={(m) => save({ summary_mode: m })}
              options={SUMMARY_MODES.map((m) => ({ value: m, label: t.lectures.summaryModes[m] }))} />
            <p className="text-sm text-muted">{t.lectures.notesStyleHint}</p>
          </div>
        </ExpandRow>
        <ExpandRow icon={Mic} label={ts.lectureLanguage} value={t.lectures.languages[lectureLanguage]}>
          <div className="space-y-2">
            <Choices<LectureLanguage> label={ts.lectureLanguage} value={lectureLanguage} onChange={(l) => save({ lecture_language: l })}
              options={LECTURE_LANGUAGES.map((l) => ({ value: l, label: t.lectures.languages[l] }))} />
            <p className="text-sm text-muted">{t.home.lectureLanguageHint}</p>
          </div>
        </ExpandRow>
        <ExpandRow icon={Languages} label={ts.notesLanguage} value={notesLanguage === 'app' ? ts.sameAsApp : <span lang={notesLanguage}>{NATIVE_NAME[notesLanguage]}</span>}>
          <div className="space-y-2">
            <Choices<Locale | 'app'> label={ts.notesLanguage} value={notesLanguage}
              onChange={(l) => save({ notes_language: l === 'app' ? null : l })}
              options={[{ value: 'app', label: ts.sameAsApp }, ...LOCALES.map((l) => ({ value: l, label: NATIVE_NAME[l], lang: l }))]} />
            <p className="text-sm text-muted">{ts.notesLanguageHint}</p>
          </div>
        </ExpandRow>
        <ExpandRow icon={Heart} label={LIKES_TEXTS[locale].short} value={likes.length ? <span dir="auto" className="line-clamp-2 [overflow-wrap:anywhere]">{likes.join(', ')}</span> : LIKES_TEXTS[locale].none}>
          <LikesPicker />
        </ExpandRow>
        <ExpandRow icon={Bell} label={t.notify.daily} value={reminder.enabled ? ts.reminderValue(reminder.time) : ts.off}>
          <StudyReminderControl />
        </ExpandRow>
      </ListSection>

      <ListSection title={ts.appearance}>
        <ExpandRow icon={Languages} label={t.onboarding.language} value={<span lang={locale}>{NATIVE_NAME[locale]}</span>}>
          <Choices<Locale> label={t.onboarding.language} value={locale} onChange={(l) => save({ locale: l })}
            options={LOCALES.map((l) => ({ value: l, label: NATIVE_NAME[l], lang: l }))} />
        </ExpandRow>
        <ExpandRow icon={Palette} label={ts.theme} value={themes.find((x) => x.value === theme)?.label}>
          <Segmented<Theme> label={ts.theme} value={theme} onChange={setTheme} options={themes} />
        </ExpandRow>
        <WaveRow />
        <ExpandRow icon={Volume2} label={ts.sounds} value={sounds ? ts.on : ts.off}>
          <div className="space-y-2">
            <Segmented<'on' | 'off'> label={ts.sounds} value={sounds ? 'on' : 'off'} onChange={(v) => setSounds(v === 'on')}
              options={[{ value: 'on', label: ts.on }, { value: 'off', label: ts.off }]} />
            <p className="text-sm text-muted">{ts.soundsHint}</p>
          </div>
        </ExpandRow>
      </ListSection>

      <ListSection title={ts.account} footer={demo ? ts.demoNote : undefined}>
        {!demo && supabase && (
          <ExpandRow icon={Mail} label={t.account.email} value={<span dir="ltr">{user?.email}</span>}>
            <ChangeEmail />
          </ExpandRow>
        )}
        {!demo && supabase && user?.email && <ExpandRow icon={KeyRound} label={PASSWORD_TEXTS[locale].row}><ChangePassword /></ExpandRow>}
        <ExpandRow icon={Download} label={MY_DATA_TEXTS[locale].row}><MyData /></ExpandRow>
      </ListSection>

      <ListSection title={ts.help}>
        {support && (
          <ListItem icon={LifeBuoy} label={ts.support} hint={t.account.supportHint}>
            <a className="press inline-flex h-11 items-center gap-2 rounded-xl bg-surface-2 px-4 font-semibold hover:bg-line shrink-0"
              href={`mailto:${support}?subject=${encodeURIComponent('BrainWave')}`}>{t.account.support}</a>
          </ListItem>
        )}
        <ListRow icon={ShieldCheck} label={t.landing.privacy} to="/privacy" />
      </ListSection>

      {/* The ways out, last and on their own. */}
      <ListSection>
        <ListRow icon={LogOut} label={t.nav.signOut} onClick={() => void signOut()} chevron={false} />
        <ExpandRow icon={Trash2} danger label={demo ? t.account.deleteDemo : t.account.deleteStart}>
          <DeleteAccount />
        </ExpandRow>
      </ListSection>
      {/* Out of the page: its parts come in one after another, and this would wait its turn. */}
      {unsaved && createPortal(<div className="animate-fade-in fixed inset-x-4 bottom-28 z-50 mx-auto max-w-md rounded-xl bg-surface shadow-[var(--shadow-float)] lg:bottom-6"><Alert tone="error">{t.auth.errors.generic}</Alert></div>, document.body)}
    </div>
  );
}
