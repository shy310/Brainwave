import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { LanguageToggle } from '@/app/LanguageToggle';
import { ApiError, postApi } from '@/lib/api';
import { saveFile } from '@/lib/share';
import { supportEmail } from '@/features/settings/AccountSection';
import { MY_DATA_TEXTS } from '@/features/settings/myDataTexts';
import type { MyData } from '@/features/settings/myData';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Field, Input } from '@/ui/Field';
import { Download } from '@/ui/icons';
import { Logo } from '@/ui/Logo';
import { NoConnection } from '@/ui/NoConnection';
import { Loading } from '@/ui/WaveLoader';
import { isEmail, type ParentView } from '@shared/age';
import { GRADES, type Grade } from '@shared/grades';
import { dateLocale } from '@shared/locales';
import { PARENT_TEXTS } from './parentTexts';

type Recording = { lecture: string; url: string };
const H1 = 'text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]';
const COUNTED = ['lectures', 'media', 'essays', 'card_reviews', 'mistakes', 'topic_progress', 'study_days', 'exams', 'deadlines', 'class_slots', 'grader_tasks', 'ai_reports'] as const;

/** Where the link in our email leads: a parent looks, says yes or no, and later sees or deletes what their child has here. */
export default function ParentPage() {
  const { t, locale } = useI18n();
  const tx = PARENT_TEXTS[locale], support = supportEmail();
  const [first] = useState(() => window.location.hash.slice(1));
  const [token, setToken] = useState(first);
  const [found, setFound] = useState<ParentView | 'lost' | 'offline' | null>(null);
  const [gone, setGone] = useState(false);
  const look = useCallback(() => {
    if (!first) return;
    setFound(null);
    postApi<ParentView>('/api/parent/look', { token: first }).then(setFound).catch((err) => setFound(err instanceof ApiError && err.status === 404 ? 'lost' : 'offline'));
  }, [first]);
  useEffect(look, [look]);
  // The yes used up the link of the email: another one takes its place, here and in the address bar.
  const approved = (v: ParentView) => {
    if (v.token) { window.history.replaceState(null, '', `#${v.token}`); setToken(v.token); }
    setFound(v);
  };

  let body: ReactNode;
  if (gone) body = <div className="space-y-3"><h1 className={H1}>{tx.removed}</h1><p className="text-[1.0625rem] text-muted">{tx.removedBody}</p></div>;
  else if (!first) body = <NewLink title={tx.noLink} text={tx.noLinkBody} />;
  else if (found === 'lost') body = <NewLink title={tx.lost} text={tx.lostBody} />;
  else if (found === 'offline') body = <NoConnection onRetry={look} />;
  else if (!found) body = <Loading label={t.common.loading} />;
  else if (found.status === 'waiting') body = <Decide view={found} token={token} onYes={approved} onLost={() => setFound('lost')} onGone={() => setGone(true)} />;
  else body = <TheirData view={found} token={token} onGone={() => setGone(true)} />;

  return (
    <div className="min-h-dvh bg-ground pb-6 print:bg-white print:pb-0">
      <header>
        <div className="mx-auto flex h-16 max-w-2xl items-center px-4">
          <Link to="/" aria-label="BrainWave"><Logo /></Link>
          <div className="ms-auto"><LanguageToggle /></div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-2xl rounded-[1.75rem] bg-surface p-5 sm:p-9 max-sm:mx-3">
        {body}
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t-[1.5px] border-line pt-5 text-muted">
          <Link to="/privacy" className="font-medium text-link underline underline-offset-4">{tx.privacy}</Link>
          {support && <span>{tx.contact(`\u2066${support}\u2069`)}</span>}
        </p>
      </main>
    </div>
  );
}

const useDay = () => {
  const { locale } = useI18n();
  return (iso: string) => new Intl.DateTimeFormat(dateLocale(locale), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)).replace(/\sг\.$/, '');
};
const Account = ({ view }: { view: ParentView }) => {
  const tx = PARENT_TEXTS[useI18n().locale];
  return <p className="mt-2 text-[1.0625rem] text-muted">{tx.account}: <bdi dir="ltr" className="font-semibold text-fg">{view.account}</bdi>{view.name && <> · <bdi>{view.name}</bdi></>}</p>;
};

const Decide = ({ view, token, onYes, onLost, onGone }: { view: ParentView; token: string; onYes: (v: ParentView) => void; onLost: () => void; onGone: () => void }) => {
  const { locale } = useI18n();
  const tx = PARENT_TEXTS[locale], day = useDay();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const yes = async () => {
    setBusy(true); setFailed(false);
    try { onYes(await postApi<ParentView>('/api/parent/approve', { token, locale })); window.scrollTo({ top: 0 }); } catch (err) {
      if (err instanceof ApiError && err.status === 404) onLost(); // used or too old by now
      else { setFailed(true); setBusy(false); }
    }
  };
  return (
    <div className="space-y-6">
      <div><h1 className={H1}>{tx.askTitle}</h1><Account view={view} /></div>
      <ul className="divide-y-[1.5px] divide-line border-y-[1.5px] border-line">{tx.what.map((line) => <li key={line} className="py-3 leading-relaxed">{line}</li>)}</ul>
      {failed && <Alert tone="error">{tx.failed}</Alert>}
      <Button size="lg" loading={busy} onClick={() => void yes()}>{tx.yes}</Button>
      {view.until && <p className="text-muted">{tx.until(day(view.until))}</p>}
      <Remove label={tx.no} token={token} onGone={onGone} />
    </div>
  );
};

const TheirData = ({ view, token, onGone }: { view: ParentView; token: string; onGone: () => void }) => {
  const { t, locale } = useI18n();
  const tx = PARENT_TEXTS[locale], day = useDay();
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const [data, setData] = useState<MyData | null>(null);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [saved, setSaved] = useState(false);
  /** The yes was just given on this page. */
  const fresh = view.approvedAt && Date.now() - Date.parse(view.approvedAt) < 60_000;

  const show = async () => {
    setState('busy');
    try {
      const { collectFor } = await import('@/features/settings/myData');
      const [all, sound] = await Promise.all([
        collectFor((table, from) => postApi('/api/parent/data', { token, table, from })),
        postApi<{ recordings: Recording[] }>('/api/parent/recordings', { token }),
      ]);
      setData(all); setRecordings(sound.recordings); setState('idle');
    } catch (err) { console.error('Could not collect the data', err); setState('failed'); }
  };
  const download = async () => {
    const { filesOf, zipOf } = await import('@/features/settings/myData');
    await saveFile(`BrainWave ${new Date().toLocaleDateString('sv')}.zip`, zipOf(filesOf(data!, { t: MY_DATA_TEXTS[locale], untitled: t.lectures.untitled, transcript: t.lectures.tabsView.transcript, locale })));
    setSaved(true);
  };
  const rows = (table: string) => (data?.data[table] as Record<string, unknown>[] | undefined) ?? [];
  const grade = rows('profiles')[0]?.grade as Grade | undefined;
  const title = (id: string) => data?.lectures.find((l) => l.id === id)?.title || tx.recording;

  return (
    <div className="space-y-6">
      <div><h1 className={H1}>{tx.openTitle}</h1><Account view={view} /></div>
      {fresh ? <Alert tone="success">{tx.thanks}{view.mailed && ` ${tx.mailed}`}</Alert> : view.approvedAt && <p className="text-muted">{tx.saidYes(day(view.approvedAt))}</p>}
      {state === 'failed' && <Alert tone="error">{tx.failed}</Alert>}
      {!data && <Button size="lg" loading={state === 'busy'} onClick={() => void show()}>{state === 'busy' ? tx.loading : tx.show}</Button>}
      {data && (
        <>
          <dl className="divide-y-[1.5px] divide-line border-y-[1.5px] border-line">
            <Line label={tx.name} value={<bdi>{String(rows('profiles')[0]?.display_name || '–')}</bdi>} />
            <Line label={tx.grade} value={grade && (GRADES as readonly string[]).includes(grade) ? t.grades[grade] : '–'} />
            {COUNTED.map((k) => <Line key={k} label={tx.counts[k]} value={rows(k).length || tx.none} />)}
          </dl>
          {data.lectures.length > 0 && (
            <section>
              <h2 className="text-xl font-extrabold tracking-tight">{tx.counts.lectures}</h2>
              <ul className="mt-2 divide-y-[1.5px] divide-line">{data.lectures.map((l) => <li key={l.id} className="flex flex-wrap justify-between gap-x-4 py-2.5"><bdi className="min-w-0 break-words font-semibold">{l.title || t.lectures.untitled}</bdi><span className="text-muted">{day(l.created_at)}</span></li>)}</ul>
            </section>
          )}
          {recordings.length > 0 && (
            <section>
              <h2 className="text-xl font-extrabold tracking-tight">{tx.recordings}</h2>
              <p className="text-muted">{tx.recordingsBody}</p>
              <ul className="mt-2 divide-y-[1.5px] divide-line">{recordings.map((r) => <li key={r.url} className="py-2.5"><a href={r.url} target="_blank" rel="noreferrer" className="font-medium text-link underline underline-offset-4"><bdi>{title(r.lecture)}</bdi></a></li>)}</ul>
            </section>
          )}
          <div className="space-y-2">
            <p className="text-muted">{tx.downloadBody}</p>
            <Button variant="secondary" icon={<Download className="size-4" />} onClick={() => void download().catch(() => setState('failed'))}>{tx.download}</Button>
            <p role="status">{saved && tx.done}</p>
          </div>
        </>
      )}
      <Remove label={tx.remove} token={token} onGone={onGone} />
    </div>
  );
};
const Line = ({ label, value }: { label: string; value: ReactNode }) => <div className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{label}</dt><dd className="min-w-0 break-words text-end font-semibold">{value}</dd></div>;

/** Two steps, because nobody can bring it back. */
const Remove = ({ label, token, onGone }: { label: string; token: string; onGone: () => void }) => {
  const { t, locale } = useI18n();
  const tx = PARENT_TEXTS[locale];
  const [step, setStep] = useState<'closed' | 'asking' | 'busy' | 'failed'>('closed');
  const remove = async () => {
    setStep('busy');
    try { await postApi('/api/parent/delete', { token, confirm: 'DELETE' }); onGone(); window.scrollTo({ top: 0 }); } catch { setStep('failed'); }
  };
  if (step === 'closed') return <div><Button variant="secondary" onClick={() => setStep('asking')}>{label}</Button></div>;
  return (
    <section className="space-y-3 border-t-[1.5px] border-line pt-5">
      <h2 className="text-xl font-extrabold tracking-tight">{tx.remove}</h2>
      <p>{tx.removeBody}</p>
      {step === 'failed' && <Alert tone="error">{tx.failed}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button variant="danger" loading={step === 'busy'} onClick={() => void remove()}>{tx.sure}</Button>
        <Button variant="secondary" onClick={() => setStep('closed')}>{t.common.cancel}</Button>
      </div>
    </section>
  );
};

const NewLink = ({ title, text }: { title: string; text: string }) => {
  const { locale } = useI18n();
  const tx = PARENT_TEXTS[locale];
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'wrong' | 'busy' | 'sent' | 'failed'>('idle');
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) { setState('wrong'); return; }
    setState('busy');
    try { await postApi('/api/parent/link', { email: email.trim(), locale }); setState('sent'); } catch { setState('failed'); }
  };
  return (
    <form onSubmit={send} noValidate className="space-y-5">
      <div><h1 className={H1}>{title}</h1><p className="mt-2 text-[1.0625rem] text-muted">{text}</p></div>
      {state === 'sent' ? <Alert tone="success">{tx.linkSent}</Alert> : (
        <>
          {state === 'failed' && <Alert tone="error">{tx.failed}</Alert>}
          <Field label={tx.email} error={state === 'wrong' ? tx.check : undefined}>
            {(id, by) => <Input id={id} aria-describedby={by} aria-invalid={state === 'wrong'} type="email" autoComplete="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} />}
          </Field>
          <Button type="submit" size="lg" loading={state === 'busy'}>{tx.sendLink}</Button>
        </>
      )}
    </form>
  );
};
