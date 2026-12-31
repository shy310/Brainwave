import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Check, Mic, RotateCcw, Square, Volume2, VolumeX, PenLine } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { callAi } from '@/lib/api';
import { ltr } from '@/ui/ltr';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { storage } from '@/lib/storage';
import { useAiError } from '@/lib/useAiError';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { askConfirm } from '@/ui/Confirm';
import { Shimmer } from '@/ui/Feedback';
import { Textarea } from '@/ui/Field';
import { useAuth } from '@/features/auth/AuthProvider';
import { primeAudio, useCloudVoices } from '@/features/media/cloudVoice';
import { LectureWords, useLectureQuotes } from '@/features/media/LectureWords';
import { mediaRepo } from '@/features/media/repo';
import { speak, useVoices, type Voice } from '@/features/media/speech';
import { useDictation } from '@/features/media/useDictation';
import { track } from '@/features/stats/activity';
import type { GuestAsk, GuestEnd } from '@shared/guest';
import { LEAST_ANSWERS, MAX_ANSWER, MOST_QUESTIONS, interviewEpisode, type GuestSaid } from '@shared/interview';
import { VOICE_PAIRS } from '@shared/tts';
import { GUEST_TEXTS } from './guestTexts';
import { HostFace } from './HostFace';
import type { GuestSource } from './useGuestSource';

interface Talk { said: GuestSaid[]; now: GuestAsk | null; draft: string; end: GuestEnd | null }
const EMPTY: Talk = { said: [], now: null, draft: '', end: null };
// "…Chat." keys go when the student signs out (chats.ts).
const KEY = 'bw.guestChat.', QUIET = 'bw.guestQuiet';
const read = (key: string): Talk => { try { return { ...EMPTY, ...(JSON.parse(storage.get(KEY + key) ?? '{}') as Partial<Talk>) }; } catch { return EMPTY; } };

/** The interview itself: five questions, then what came across. Kept on the device after every word, so a reload loses nothing. */
export const Interview = ({ from }: { from: GuestSource }) => {
  const { t, locale } = useI18n();
  const tx = GUEST_TEXTS[locale];
  const navigate = useNavigate();
  const toMessage = useAiError();
  const { profile } = useAuth();
  const key = `${from.key}.${locale}`;
  const [talk, setTalk] = useState<Talk>(() => read(key));
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState<'ask' | 'end' | null>(null);
  const [error, setError] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [quiet, setQuiet] = useState(() => storage.get(QUIET) === '1');
  const [saving, setSaving] = useState<'saving' | 'failed' | null>(null);
  useHideTabBar(on || talk.end !== null);

  const mic = useDictation(locale, { long: true });
  const cloud = useCloudVoices(), voices = useVoices(locale);
  const voice: Voice = cloud ? { cloud: VOICE_PAIRS[locale][0] } : voices[0] ?? null;
  const hush = useRef<(() => void) | null>(null);
  const abort = useRef<AbortController | null>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => () => { hush.current?.(); abort.current?.abort(); }, []);

  const guest = profile?.display_name?.split(' ')[0].slice(0, 40) || undefined;
  const host = guest === tx.host ? tx.otherHost : tx.host;
  const keep = (next: Talk) => { setTalk(next); storage.set(KEY + key, JSON.stringify(next)); };
  const stopVoice = () => { hush.current?.(); hush.current = null; setSpeaking(false); };
  const say = (text: string, tone?: GuestAsk['tone']) => {
    stopVoice();
    if (!voice) return;
    setSpeaking(true);
    hush.current = speak(text, { voice, rate: 1, tone }, () => { hush.current = null; setSpeaking(false); });
  };
  const lineOf = (a: { react: string; ask: string }) => [a.react, a.ask].filter(Boolean).join(' ');

  const call = async <T,>(op: 'guestAsk' | 'guestEnd', said: GuestSaid[]): Promise<T | null> => {
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setBusy(op === 'guestAsk' ? 'ask' : 'end');
    setError('');
    try {
      return await callAi<T>(op, {
        source: from.source, title: from.title.slice(0, 200), host, guest,
        turns: said.map((s) => ({ ask: lineOf(s).slice(0, 800), answer: s.answer })),
      }, ctrl.signal);
    } catch (err) {
      if (!ctrl.signal.aborted) setError(toMessage(err) || t.auth.errors.generic);
      return null;
    } finally { if (abort.current === ctrl) setBusy(null); }
  };
  const askNext = async (said: GuestSaid[]) => {
    const now = await call<GuestAsk>('guestAsk', said);
    if (!now) return;
    keep({ said, now, draft: '', end: null });
    if (!quiet) say(lineOf(now), now.tone);
    field.current?.focus({ preventScroll: true });
  };
  const finish = async (said: GuestSaid[]) => {
    const end = await call<GuestEnd>('guestEnd', said);
    if (!end) return;
    keep({ said, now: null, draft: '', end });
    track({ quizzes: 1 });
    play('done');
    if (!quiet) say(end.goodbye);
    requestAnimationFrame(() => { top.current?.focus(); window.scrollTo({ top: 0 }); });
  };
  const goOn = (said: GuestSaid[]) => (said.length >= MOST_QUESTIONS ? finish(said) : askNext(said));

  const begin = () => {
    primeAudio();
    setOn(true);
    if (talk.now) { if (!quiet) say(lineOf(talk.now), talk.now.tone); } else void goOn(talk.said);
  };
  const answer = (text: string) => {
    if (!talk.now || busy) return;
    primeAudio();
    mic.stop();
    stopVoice();
    // Kept before the next question is asked for: a lost connection must not lose the answer.
    const said = [...talk.said, { ask: talk.now.ask, react: talk.now.react, tone: talk.now.tone, answer: text.trim().slice(0, MAX_ANSWER) }];
    keep({ said, now: null, draft: '', end: null });
    void goOn(said);
  };
  const talkOrStop = () => {
    if (mic.listening) { mic.stop(); return; }
    stopVoice();
    const before = talk.draft.trim();
    mic.start((words) => setTalk((x) => { const next = { ...x, draft: [before, words].filter(Boolean).join(' ').slice(0, MAX_ANSWER) }; storage.set(KEY + key, JSON.stringify(next)); return next; }));
  };
  const again = async (ask: boolean) => {
    if (ask && !(await askConfirm({ message: tx.restart + '?', action: 'replace' }))) return;
    abort.current?.abort();
    stopVoice();
    mic.stop();
    storage.remove(KEY + key);
    setTalk(EMPTY); setOn(false); setBusy(null); setError(''); setSaving(null);
  };
  const toggleVoice = () => { const q = !quiet; setQuiet(q); if (q) { storage.set(QUIET, '1'); stopVoice(); } else { storage.remove(QUIET); primeAudio(); if (talk.now) say(lineOf(talk.now), talk.now.tone); } };
  const save = async () => {
    if (!talk.end) return;
    setSaving('saving');
    const script = interviewEpisode(talk.said, talk.end, [host, guest ?? tx.you], { interview: tx.interview, after: tx.closing, host: tx.role, guest: tx.yourRole, pass: tx.passLine, mend: tx.mendLine, missing: tx.missingLine });
    try {
      const made = await mediaRepo.create({ kind: 'podcast', title: script.title, origin: { ...from.origin, label: tx.label(from.title) }, locale, script });
      storage.remove(KEY + key);
      void navigate(`/podcasts/${made.id}`);
    } catch { setSaving('failed'); }
  };

  const given = talk.said.filter((s) => s.answer).length;
  const quotes = useLectureQuotes(from.origin, useMemo(() => talk.end?.missing.map((m) => m.from) ?? [], [talk.end]));
  const heading = <h1 ref={top} tabIndex={-1} className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem] outline-none">{talk.end ? tx.after : tx.title}</h1>;

  if (talk.end) {
    const { end } = talk;
    return (
      <>
        {heading}
        <div className="flex items-end gap-3">
          <HostFace host={0} tone="excited" talks speaking={speaking} className="size-20 shrink-0" />
          <p dir="auto" className="min-w-0 flex-1 rounded-xl rounded-es-sm bg-brand-600 px-4 py-3 text-lg font-semibold leading-snug text-white">{end.goodbye}</p>
        </div>
        {end.mend.length > 0 && (
          <section className="space-y-4 border-t-[1.5px] border-line pt-5">
            <h2 className="flex items-center gap-3 text-[1.6rem] font-extrabold leading-tight tracking-tight"><Mark className="bg-accent-400 text-brand-950"><PenLine className="size-4" aria-hidden="true" /></Mark>{tx.mend}</h2>
            <ul className="space-y-4">{end.mend.map((m, i) => (
              <li key={i} className="space-y-1.5"><p className="text-muted">{tx.said}: <q dir="auto">{m.said}</q></p><p><strong>{tx.right}:</strong> <bdi>{m.right}</bdi></p></li>
            ))}</ul>
          </section>
        )}
        {end.clear.length > 0 && (
          <section className="space-y-4 border-t-[1.5px] border-line pt-5">
            <h2 className="flex items-center gap-3 text-[1.6rem] font-extrabold leading-tight tracking-tight"><Mark className="bg-emerald-600 text-white"><Check className="size-4" weight="bold" aria-hidden="true" /></Mark>{tx.clear}</h2>
            <ul className="space-y-4">{end.clear.map((c, i) => (
              <li key={i} className="space-y-1"><p className="font-semibold"><q dir="auto">{ltr(c.said)}</q></p><p className="text-muted" dir="auto">{ltr(c.why)}</p></li>
            ))}</ul>
          </section>
        )}
        {end.missing.length > 0 && (
          <section className="space-y-4 border-t-[1.5px] border-line pt-5">
            <h2 className="flex items-center gap-3 text-[1.6rem] font-extrabold leading-tight tracking-tight"><Mark className="border-2 border-dashed border-muted" />{tx.missing}</h2>
            <ul className="space-y-4">{end.missing.map((m, i) => (
              <li key={i} className="space-y-2"><p dir="auto">{ltr(m.point)}</p>{quotes[i] && <LectureWords quote={quotes[i]} />}</li>
            ))}</ul>
          </section>
        )}
        {saving === 'failed' && <Alert tone="error">{tx.keepFailed}</Alert>}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button size="lg" loading={saving === 'saving'} onClick={() => void save()}>{tx.keep}</Button>
            <Button size="lg" variant="ghost" icon={<RotateCcw className="size-4" />} onClick={() => void again(true)}>{tx.once}</Button>
          </div>
          <p className="text-sm text-muted">{tx.keepBody}</p>
        </div>
      </>
    );
  }

  if (!on) return (
    <>
      {heading}
      <section className="space-y-5 border-t-[1.5px] border-line pt-5">
        <div className="flex items-start gap-4">
          <HostFace host={0} talks speaking={false} className="size-20 shrink-0 sm:size-24" />
          <div className="min-w-0 space-y-1"><p className="text-sm text-muted">{tx.about}</p><h2 className="text-xl font-extrabold tracking-tight leading-tight [overflow-wrap:anywhere]" dir="auto">{from.title}</h2></div>
        </div>
        <div className="space-y-1"><p>{tx.body(host)}</p><p className="text-muted">{mic.supported ? tx.mic : tx.noMic}</p></div>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={begin}>{talk.now || talk.said.length ? tx.goOn : tx.begin}</Button>
          {(talk.now || talk.said.length > 0) && <Button size="lg" variant="ghost" onClick={() => void again(true)}>{tx.restart}</Button>}
        </div>
      </section>
    </>
  );

  const n = Math.min(MOST_QUESTIONS, talk.said.length + 1);
  const draft = mic.listening ? [talk.draft.trim(), mic.text].filter(Boolean).join(' ') : talk.draft;
  return (
    <>
      <h1 ref={top} tabIndex={-1} className="sr-only">{tx.title}</h1>
      <section aria-label={tx.interview} className="space-y-4 rounded-[var(--radius-card)] bg-navy p-4 text-white sm:p-6">
        <div className="flex items-center gap-3">
          <p className="shrink-0 text-sm font-semibold">{tx.question(n, MOST_QUESTIONS)}</p>
          <div className="flex flex-1 gap-1" aria-hidden="true">{Array.from({ length: MOST_QUESTIONS }, (_, i) => <span key={i} className={cn('h-2.5 flex-1 rounded', i < talk.said.length ? 'bg-accent-400' : i === talk.said.length ? 'bg-brand-400' : 'bg-white/25')} />)}</div>
          <button type="button" aria-pressed={quiet} aria-label={quiet ? tx.voiceOn : tx.voiceOff} title={quiet ? tx.voiceOn : tx.voiceOff} onClick={toggleVoice} className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25">
            {quiet ? <VolumeX className="size-5" aria-hidden="true" /> : <Volume2 className="size-5" aria-hidden="true" />}
          </button>
        </div>
        <div className="flex items-end justify-between px-1 sm:px-4">
          {([0, 1] as const).map((h) => {
            const talks = h ? mic.listening : !mic.listening;
            return (
              <span key={h} className="flex min-w-0 flex-col items-center gap-1">
                <HostFace host={h} tone={h ? '' : talk.now?.tone} talks={talks} speaking={h ? mic.listening : speaking} className={cn('size-[4.75rem] origin-bottom transition-transform duration-300 ease-[var(--ease-out)]', !talks && 'scale-[0.78]')} />
                <bdi className={cn('max-w-32 truncate text-sm', talks ? 'font-semibold' : 'text-white/80')}>{h ? guest ?? tx.you : host}</bdi>
              </span>
            );
          })}
        </div>
        <div aria-live="polite" className="min-h-24 rounded-xl bg-white/12 px-4 py-3 text-lg font-semibold leading-snug sm:text-xl">
          {busy ? <Shimmer text={busy === 'end' ? tx.ending : tx.thinking(host)} />
            : talk.now && <p key={talk.now.ask} className="animate-fade-in" dir="auto">{talk.now.react && <span className="block font-normal">{talk.now.react}</span>}{talk.now.ask}</p>}
        </div>
        {talk.now && !busy && voice && !quiet && (
          <button type="button" onClick={() => { primeAudio(); say(lineOf(talk.now!), talk.now!.tone); }} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold hover:bg-white/25"><Volume2 className="size-4" aria-hidden="true" />{tx.again}</button>
        )}
      </section>

      {error && <Alert tone="error"><span className="flex flex-wrap items-center gap-3"><span>{error}</span>{!talk.now && <Button size="sm" variant="secondary" onClick={() => void goOn(talk.said)}>{tx.retry}</Button>}</span></Alert>}

      {talk.now && (
        <div className="space-y-3">
          <label htmlFor="guest-answer" className="block font-semibold">{tx.answer}</label>
          <Textarea ref={field} id="guest-answer" rows={5} dir="auto" maxLength={MAX_ANSWER} readOnly={mic.listening} value={draft} placeholder={mic.listening ? tx.listening : undefined}
            onChange={(e) => keep({ ...talk, draft: e.target.value })} />
          {mic.denied && <p role="status" className="text-sm">{tx.denied}</p>}
          <div className="flex flex-wrap items-center gap-2">
            {mic.supported && (
              <Button size="lg" variant={mic.listening ? 'danger' : draft.trim() ? 'secondary' : 'primary'} icon={mic.listening ? <Square className="size-4" weight="fill" /> : <Mic className="size-5" />} onClick={talkOrStop}>{mic.listening ? tx.stop : tx.speak}</Button>
            )}
            {!mic.listening && (draft.trim() || !mic.supported) && <Button size="lg" disabled={!draft.trim() || busy !== null} onClick={() => answer(draft)}>{tx.send}</Button>}
            {!mic.listening && !draft.trim() && <Button size="lg" variant="ghost" disabled={busy !== null} onClick={() => answer('')}>{tx.pass}</Button>}
          </div>
        </div>
      )}

      {talk.said.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold tracking-tight">{tx.so}</h2>
            {given >= LEAST_ANSWERS && talk.now && !busy && <Button size="sm" variant="ghost" onClick={() => { mic.stop(); stopVoice(); void finish(talk.draft.trim() ? [...talk.said, { ...talk.now!, answer: talk.draft.trim() }] : talk.said); }}>{tx.finish}</Button>}
          </div>
          <ol className="space-y-3">{talk.said.map((s, i) => (
            <li key={i} className="space-y-1.5">
              <p className="w-fit max-w-[90%] rounded-xl bg-surface-2 px-3.5 py-2" dir="auto">{ltr(s.ask)}</p>
              <p className={cn('ms-auto w-fit max-w-[90%] whitespace-pre-wrap rounded-xl px-3.5 py-2 [overflow-wrap:anywhere]', s.answer ? 'bg-brand-600 text-white' : 'text-muted ring-1 ring-inset ring-line')} dir="auto">{ltr(s.answer || tx.passed)}</p>
            </li>
          ))}</ol>
        </section>
      )}
    </>
  );
};

const Mark = ({ className, children }: { className: string; children?: React.ReactNode }) => <span aria-hidden="true" className={cn('flex size-7 shrink-0 items-center justify-center rounded-full', className)}>{children}</span>;
