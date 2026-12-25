import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { MessageCircle, Trash2, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { useFailed } from '@/lib/useFailed';
import { ChatPanel } from '@/features/tutor/ChatPanel';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { askConfirm } from '@/ui/Confirm';
import { NoConnection } from '@/ui/NoConnection';
import { NotThere } from '@/ui/NotThere';
import { BackLink } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import type { Essay } from '@shared/essay';
import { ESSAY_TEXTS } from './essayTexts';
import { PlanView } from './PlanView';
import { WriteView } from './WriteView';
import { essays } from './plans';

/** Written down on this device while the student types, and sent when they pause. */
const KEEP_MS = 250, SEND_MS = 2_500;

/** One essay: its plan, and the text (`?write=1`, so "back" leads to the plan). */
export default function EssayPage() {
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const tx = ESSAY_TEXTS[locale];
  useHideTabBar(); // room for the keyboard
  const { failed, fail, attempt, retry } = useFailed();
  const [essay, setEssay] = useState<Essay | null | undefined>(() => essays.here().find((e) => e.id === id));
  const [full, setFull] = useState(false);
  const newest = useRef(essay), unsaved = useRef(false);

  // The newest version, unless the student has already started typing in this one.
  useEffect(() => {
    let gone = false;
    essays.list().then((all) => {
      const e = all.find((x) => x.id === id) ?? null;
      if (gone || unsaved.current || (e && newest.current && e.at <= newest.current.at)) return;
      newest.current = e;
      setEssay(e);
    }).catch(fail);
    return () => { gone = true; };
  }, [id, attempt, fail]);

  const change = useCallback((patch: (e: Essay) => Partial<Essay>) => {
    const e = newest.current;
    if (!e) return;
    newest.current = { ...e, ...patch(e), at: Math.max(Date.now(), e.at + 1) };
    unsaved.current = true;
    setEssay(newest.current);
  }, []);
  const keep = useCallback(() => {
    if (!unsaved.current || !newest.current) return;
    unsaved.current = false;
    setFull(!essays.save(newest.current));
  }, []);
  useEffect(() => {
    if (!unsaved.current) return;
    const a = setTimeout(keep, KEEP_MS), b = setTimeout(() => void essays.send(id), SEND_MS);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [essay, id, keep]);
  useEffect(() => {
    const leave = () => { keep(); void essays.send(id); };
    window.addEventListener('pagehide', leave);
    return () => { window.removeEventListener('pagehide', leave); leave(); };
  }, [id, keep]);

  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const writing = params.get('write') === '1';
  const heading = useRef<HTMLHeadingElement>(null), seen = useRef(writing);
  useEffect(() => { if (seen.current !== writing) { seen.current = writing; window.scrollTo({ top: 0 }); heading.current?.focus({ preventScroll: true }); } }, [writing]);

  const [chat, setChat] = useState(false);
  const chatBox = useRef<HTMLElement>(null);
  const context = useCallback(() => {
    const e = newest.current;
    return { mode: 'tutor' as const, ...(e && { essay: { question: e.question, answer: e.answer, points: e.points.map(({ text, evidence, why }) => ({ text, evidence, why })), other: e.other, reply: e.reply } }) };
  }, []);

  if (failed && !essay) return <NoConnection onRetry={retry} />;
  if (essay === undefined) return <Loading label={t.common.loading} />;
  if (!essay) return <NotThere message={tx.notFound} to="/essays" label={tx.back} />;

  const wave = <Button variant="secondary" icon={<MessageCircle className="size-4" />} onClick={() => { setChat(true); requestAnimationFrame(() => chatBox.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); }}>{tx.tutor}</Button>;
  return (
    <div className="@container"><div className={cn('mx-auto grid grid-cols-1 gap-5', chat ? '@5xl:grid-cols-[minmax(0,1fr)_20rem]' : writing ? 'max-w-3xl' : 'max-w-5xl')}>
      <div className="min-w-0 space-y-4">
        <BackLink to={writing ? `/essays/${id}` : '/essays'} label={writing ? tx.toPlan : tx.back} />
        <h1 ref={heading} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{writing ? tx.writeTitle : tx.title}</h1>
        {full && <Alert tone="error">{tx.notSaved}</Alert>}
        {writing ? <WriteView tx={tx} essay={essay} change={change} keep={keep} wave={wave} />
          : <PlanView tx={tx} essay={essay} change={change} beside={!chat} wave={wave} onWrite={() => setParams({ write: '1' })} />}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
          <Button variant="ghost" size="sm" icon={<Trash2 className="size-4" />} onClick={async () => {
            if (!await askConfirm({ message: tx.confirmDelete, action: 'delete' })) return;
            unsaved.current = false;
            newest.current = null;
            await essays.remove(id);
            void navigate('/essays', { replace: true });
          }}>{t.common.delete}</Button>
          {essays.onDevice() && <p className="text-sm text-muted">{tx.onDevice}</p>}
        </div>
      </div>
      {chat && (
        <aside ref={chatBox} aria-label={tx.chatTitle} className="min-w-0 self-start rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] @5xl:sticky @5xl:top-24 @5xl:mt-13 @5xl:max-h-[calc(100dvh-8rem)] @5xl:overflow-y-auto">
          <div className="mb-2 flex items-center justify-between"><h2 className="font-display text-lg font-bold">{tx.chatTitle}</h2>
            <Button variant="ghost" size="icon" aria-label={tx.close} onClick={() => setChat(false)}><X className="size-4" aria-hidden="true" /></Button></div>
          <ChatPanel inPanel inline sessionKey={`bw.essayChat.${id}`} context={context} emptyTitle={tx.chatEmpty} starters={tx.starters} />
        </aside>
      )}
    </div></div>
  );
}
