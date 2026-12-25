import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { PageHeader } from '@/ui/PageHeader';
import { cn } from '@/lib/cn';
import { Link, useSearchParams } from 'react-router';
import { AudioLines, ChevronRight, History, Plus, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { Button } from '@/ui/Button';
import { Textarea } from '@/ui/Field';
import { Segmented } from '@/ui/Segmented';
import { findTopic } from '@shared/curriculum';
import { TUTOR_MODES, type TutorMode } from '@shared/learn';
import { useHideTabBar } from '@/app/chrome';
import { ChatPanel, type ChatPanelHandle } from './ChatPanel';
import { loadChat, newChatId, tutorChats, type SavedChat } from './chats';
import { ideasFor } from '@/features/media/ideas';
import { isYoung } from '@shared/grades';
import { ESSAY_TEXTS } from '@/features/essay/essayTexts';
import { EarlierChats } from './EarlierChats';
import { TalkMode } from './TalkMode';
import { OWN_TEXTS } from './ownTexts';
import { OWN_FROM } from '@shared/onMyOwn';
import { Loading } from '@/ui/WaveLoader';

const OnMyOwn = lazy(() => import('./OnMyOwn'));

/** The conversation this tab is in, for each topic: a refresh stays in it, a new visit starts a new one. */
const nowKey = (topicId: string) => `bw.chatNow.${topicId}`;
const chatNow = (topicId: string) => { try { return sessionStorage.getItem(nowKey(topicId)); } catch { return null; } };
const setChatNow = (topicId: string, id: string) => { try { sessionStorage.setItem(nowKey(topicId), id); } catch { /* ignore */ } };

export default function TutorPage() {
  const [params] = useSearchParams();
  const topicId = params.get('topic') ?? '';
  return <Tutor key={topicId} topicId={topicId} />;
}

const Tutor = ({ topicId }: { topicId: string }) => {
  const { t, locale } = useI18n();
  const { profile } = useAuth();
  useHideTabBar(); // the message box takes its place
  const [params, setParams] = useSearchParams();
  const topic = findTopic(topicId);
  const [chatId, setChatId] = useState(() => {
    const id = chatNow(topicId) ?? newChatId();
    setChatNow(topicId, id);
    return id;
  });
  const [mode, setMode] = useState<TutorMode>(() => loadChat(chatId)?.mode ?? 'tutor');
  const [earlier, setEarlier] = useState(tutorChats);
  const [listing, setListing] = useState(false);
  const show = (id: string, topic = topicId, nextMode?: TutorMode) => {
    setChatNow(topic, id);
    if (topic !== topicId) return setParams(topic ? { topic } : {});
    setEarlier(tutorChats());
    if (nextMode) setMode(nextMode);
    setChatId(id);
  };
  const openChat = (c: SavedChat) => { setListing(false); show(c.id, c.topicId ?? '', c.mode); };
  const others = earlier.filter((c) => c.id !== chatId);
  const [custom, setCustom] = useState(profile?.tutor_style ?? '');
  const [count, setCount] = useState(0);
  const chat = useRef<ChatPanelHandle>(null);

  // Its own place in the history, so "back" on a phone leads to the chat and not out of it.
  const own = params.has('own') && count >= OWN_FROM;
  const toOwn = useRef<HTMLButtonElement>(null);
  const wasOwn = useRef(false);
  useEffect(() => {
    if (wasOwn.current && !own) requestAnimationFrame(() => { toOwn.current?.focus({ preventScroll: true }); toOwn.current?.scrollIntoView({ block: 'center' }); });
    wasOwn.current = own;
  }, [own]);
  const place = topicId ? { topic: topicId } : undefined;
  const leaveOwn = () => setParams({ ...place }, { replace: true });

  const [talking, setTalking] = useState(false);
  const context = useCallback(() => ({
    mode,
    custom: mode === 'custom' ? custom : undefined,
    topicId: topic ? topicId : undefined,
  }), [mode, custom, topic, topicId]);

  // As tall as the screen under the top bar, so the message box stands at the bottom from the start.
  return (
    <>
    {own && (
      <Suspense fallback={<Loading label={t.common.loading} />}>
        <OnMyOwn turns={() => chat.current?.turns() ?? []} topicId={topicId || undefined} onBack={leaveOwn}
          onAsk={(text) => { leaveOwn(); requestAnimationFrame(() => chat.current?.ask(text)); }} />
      </Suspense>
    )}
    {/* The chat stays as it is meanwhile, with its files and what was typed. */}
    <div className={cn(own ? 'hidden' : 'flex', 'mx-auto min-h-[calc(100svh-7rem)] max-w-3xl flex-col gap-4 sm:min-h-[calc(100svh-8rem)] low:gap-3')}>
      <PageHeader tool="tutor" title={t.tutor.title} subtitle={t.tutor.subtitle} titleClassName="text-2xl sm:text-3xl" actions={(
        <>
          <Button variant="secondary" size="sm" icon={<AudioLines className="size-4" />} onClick={() => setTalking(true)}>{t.tutor.talk.open}</Button>
          {others.length > 0 && <Button variant="secondary" size="sm" icon={<History className="size-4" />} onClick={() => { setEarlier(tutorChats()); setListing(true); }}>{t.tutor.history}</Button>}
          {count > 0 && <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={() => show(newChatId())}>{t.tutor.newChat}</Button>}
        </>
      )} />

      <div className="space-y-3 rounded-[var(--radius-card)] border border-line bg-surface p-4 low:p-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented fill label={t.tutor.mode} value={mode} onChange={setMode} options={TUTOR_MODES.map((m) => ({ value: m, label: t.tutor.modes[m] }))} />
          <p className="text-sm text-muted low:px-1.5">{t.tutor.modeHelp[mode]}</p>
        </div>
        {mode === 'custom' && (
          <Textarea aria-label={t.tutor.customLabel} placeholder={t.tutor.customPlaceholder} rows={2} maxLength={500}
            value={custom} onChange={(e) => setCustom(e.target.value)} />
        )}
        {topic && (
          <p className="flex items-center gap-2 text-sm">
            <span className="text-muted">{t.tutor.about}:</span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-brand-50 px-2.5 py-0.5 font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
              {topic.topic.title[locale]}
              <button type="button" aria-label={t.tutor.remove} onClick={() => show(chatId, '')} className="rounded-full p-0.5 hover:bg-brand-100 dark:hover:bg-brand-800">
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </span>
          </p>
        )}
      </div>

      {/* Small on a phone, so the question comes first; gone there once you are talking. Algebra, code and essays come after grade 3. */}
      {!isYoung(profile?.grade) && <div className={cn('grid grid-cols-3 gap-2 sm:gap-3', count > 0 && 'max-sm:hidden low:hidden')}>
        {([['/tutor/math', 'x²', t.tutor.board], ['/tutor/code', '>_', t.tutor.code], ['/essays', '¶', { open: ESSAY_TEXTS[locale].title, openHint: ESSAY_TEXTS[locale].openHint }]] as const).map(([to, sign, words]) => (
          <Link key={to} to={to} className="group flex items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4 low:py-2.5 max-sm:flex-col max-sm:gap-1.5 max-sm:px-1.5 max-sm:py-3 max-sm:text-center shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-lift)]">
            <span dir="ltr" aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 font-display text-lg font-bold text-white">{sign}</span>
            <span className="min-w-0 max-w-full flex-1"><span className="block font-bold leading-tight max-sm:text-xs">{words.open}</span><span className="mt-0.5 block text-sm leading-snug text-muted max-sm:sr-only low:sr-only">{words.openHint}</span></span>
            <ChevronRight className="size-5 shrink-0 text-muted max-lg:hidden transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
          </Link>
        ))}
      </div>}

      <ChatPanel page ref={chat} sessionKey={chatId} keep={{ topicId: topicId || undefined, mode }} context={context}
        afterQuick={count >= OWN_FROM && (
          <button ref={toOwn} type="button" onClick={() => setParams({ ...place, own: '1' })}
            className="min-h-10 rounded-xl border-2 border-brand-500 bg-surface px-4 py-1.5 text-sm font-bold text-brand-700 hover:bg-surface-2 dark:text-brand-200">{OWN_TEXTS[locale].open}</button>
        )}
        quick={mode === 'tutor' ? t.tutor.quick.tutor : t.tutor.quick.explain}
        emptyTitle={t.tutor.emptyTitle} starters={!topic && ideasFor(profile?.grade, locale)?.tutor || t.tutor.starters} onMessagesChange={setCount} />
      <EarlierChats open={listing} onClose={() => { setListing(false); setEarlier(tutorChats()); }} current={chatId} onOpen={openChat} />
      <TalkMode open={talking} onClose={() => setTalking(false)} context={context} title={topic ? topic.topic.title[locale] : t.tutor.title} />
    </div>
    </>
  );
};
