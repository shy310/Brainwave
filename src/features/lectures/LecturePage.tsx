import { NotThere } from '@/ui/NotThere';
import { copyText } from '@/lib/copyText';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ReportSheet } from '@/ui/ReportButton';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { AlertTriangle, AudioLines, Mic, Layers, ListChecks, NotebookText, Check, Clapperboard, Copy, Download, FileDown, Flag, Folder as FolderIcon, FolderInput, Headphones, Link2, MessageCircleQuestion, Pencil, RefreshCw, Share2, SlidersHorizontal, Sparkles, Trash2, Users, MoreHorizontal, Network, PenLine, ScrollText } from '@/ui/icons';
import { Sheet } from '@/ui/Sheet';
import { Loading } from '@/ui/Wave';
import { LiveWave } from '@/ui/LiveWave';
import { ToolArt } from '@/ui/ToolArt';
import { ListRow, ListSection } from '@/ui/List';
import { publicUrl } from '@/lib/platform';
import { useI18n, useT } from '@/i18n';
import { canShare, saveFrom, share } from '@/lib/share';
import { cn } from '@/lib/cn';
import { linkButton } from '@/ui/linkButton';
import { useAiError } from '@/lib/useAiError';
import { dismissJob, useJobs } from '@/lib/jobs';
import { lectureTranscript, startLectureJob } from './lectureJobs';
import { Alert } from '@/ui/Alert';
import { NoConnection } from '@/ui/NoConnection';
import { isConnectionError } from '@/lib/connection';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Input } from '@/ui/Field';
import { Segmented } from '@/ui/Segmented';
import { Spinner } from '@/ui/Spinner';
import { BackLink } from '@/features/learn/CoursePage';
import { QuizRunner } from '@/features/learn/QuizRunner';
import { FINGER_TEXTS } from '@/features/game/fingerTexts';
import { canPlay } from '@/features/game/fingers';
import { RETRY_TEXTS } from '@/features/learn/retryTexts';
import { SUMMARY_MODES, type Notes, type Segment, type SummaryMode } from '@shared/lectures';
import { useAuth } from '@/features/auth/AuthProvider';
import { FlashcardDeck, MasteryBar } from './Flashcards';
import { CardList } from './CardList';
import type { CardState as SrsState } from '@shared/srs';
import { InLecture } from './InLecture';
import { showPart } from './showPart';
import { TranscriptPanel } from './TranscriptPanel';
import { RecordingPlayer, recordingExtension, useRecordingUrl } from './RecordingPlayer';
import { LectureDock, type DockAction } from './LectureDock';
import { recordingRepo } from './recording';
import { useHideTabBar } from '@/app/chrome';
import { NotesView } from './NotesView';
import { ReadingTools } from '@/features/reading/ReadingTools';
import { notesParts } from '@/features/reading/parts';
import { notifyIfAway } from '@/features/schedule/notify';
import { lectureChat } from '@/features/tutor/chats';
import { AskPanel, type AskPanelHandle } from './AskPanel';
import { ShareToGroupPanel } from './ShareToGroupPanel';
import { rateFrom, unrateFrom, reviewRepo } from './reviews';
import { cardKey, masteryCounts, type CardState } from '@shared/srs';
import { folderRepo, type Folder } from './folders';
import { lastOpened } from './lastOpened';
import { lectureTitle } from './title';
import { notesMode, switchNotes } from './notesVersions';
import { isTimed, lectureRepo, type Lecture, type LecturePatch } from './repo';
import { dateLocale } from '@shared/locales';
import { GUEST_TEXTS } from '@/features/podcasts/guestTexts';
import { copyNotes as copyNotesToClipboard, notesLabels, notesLocale, notesToMarkdown } from './notesExport';
import { askConfirm } from '@/ui/Confirm';
import { Shimmer } from '@/ui/Feedback';
import { recordQuizAnswer } from '@/features/weak/mistakeRepo';
import { jotsOf, markedSegments, withJots } from '@shared/marks';
import { placeInLecture } from '@shared/quotes';
import { ImportantMoments } from './ImportantMoments';
import { youtubeId, youtubeUrl } from '@shared/youtube';
import { Highlighter } from './Highlighter';
import { HighlightsList } from './HighlightsList';
import { ExportSheet } from './ExportSheet';
import { EditWithAi, type NoteSelection, type NotesEdited } from './EditWithAi';
import { shiftBlocks } from '@shared/notesEdit';
import type { NoteHighlight } from '@shared/highlights';
import { writeIn } from '@/ui/writeIn';
import { forgetUnsaved, saveChange, UnsavedNote, withUnsaved } from './unsaved';

/** Long words get smaller letters on a phone, so "Фотосинтез" stays in one piece. */
const titleSize = (title: string) => {
  const longest = Math.max(0, ...title.split(/[\s-]+/).map((w) => w.length));
  return longest > 13 ? 'text-xl min-[400px]:text-2xl' : longest > 9 ? 'text-2xl min-[400px]:text-3xl' : 'text-3xl';
};

const TABS = ['notes', 'transcript', 'quiz', 'cards'] as const;
const TAB_ICON = { notes: NotebookText, transcript: AudioLines, quiz: ListChecks, cards: Layers } as const;
type Tab = (typeof TABS)[number];


export default function LecturePage() {
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const toMessage = useAiError();
  const { profile, demo } = useAuth();
  const [sharing, setSharing] = useState(false);
  const [groupSharing, setGroupSharing] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [lecture, setLecture] = useState<Lecture | null | undefined>(undefined);
  /** No connection, and no copy of this lecture on this device. */
  const [unreachable, setUnreachable] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState<Tab>('notes');
  const audio = useRef<HTMLAudioElement>(null);
  /** The notes are being read aloud: the reading player takes the dock's place. */
  const [reading, setReading] = useState(false);
  const parts = useMemo(() => (lecture?.notes ? notesParts(lecture.notes, locale) : []), [lecture?.notes, locale]);
  // Opened from search at a moment (?t=seconds): show it in the transcript, and cue the recording there.
  const [params] = useSearchParams();
  const jumpTo = params.get('t');
  const quoted = params.get('say') ?? '';
  const said = useMemo(() => (lecture && quoted ? placeInLecture(lecture.segments, quoted) : null), [lecture, quoted]);
  /** The visit (a link or a quote that was tapped) whose moment is already shown. */
  const visit = useLocation().key;
  const [jumped, setJumped] = useState('');
  const ask = useRef<AskPanelHandle>(null);
  // The lecture has its own bar at the bottom (actions and player) instead of the app's tabs.
  useHideTabBar();
  const recordingUrl = useRecordingUrl({ id, audio_path: lecture?.audio_path });
  /** Set by the new-lecture page when the kept recording couldn't be saved. */
  const recordingProblem = (useLocation().state as { recordingProblem?: 'too-big' | 'limit' } | null)?.recordingProblem;
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [renaming, setRenaming] = useState(false);
  /** Which sheet is open: lecture options, customize the notes, or move to a folder. */
  const [sheet, setSheet] = useState<'' | 'options' | 'customize' | 'move' | 'export' | 'report'>('');
  /** The style picked in Customize, applied only on Apply (a new style costs an AI rewrite). */
  const [choice, setChoice] = useState<SummaryMode>('detailed');
  const [name, setName] = useState('');
  const [quizRound, setQuizRound] = useState(0);
  /** Cards tab: study them, or see and edit the whole list. */
  const [cardView, setCardView] = useState<'study' | 'list'>('study');
  const autoNotes = useRef(false);
  /** Notes and transcript: text here can be selected and asked about. */
  const content = useRef<HTMLDivElement>(null);
  /** The transcript was edited after notes, a quiz or flashcards were made. */
  const [stale, setStale] = useState(false);
  const [updating, setUpdating] = useState(false);
  /** New notes from the AI write themselves in (counts each time). */
  const [wrote, setWrote] = useState(0);
  /** Edit with AI: the part of the notes being edited, and the last edit (shown being written, with Undo). */
  const [editing, setEditing] = useState<NoteSelection | null>(null);
  const [written, setWritten] = useState<{ n: number; changed: string[]; from?: string; undo: { notes: Notes; highlights: NoteHighlight[] } } | null>(null);

  const [folders, setFolders] = useState<Folder[]>([]);
  const reviewStates = useRef<Promise<Map<string, CardState>> | null>(null);
  /** Practising here also updates the spaced-repetition schedule. */
  // Review state of this lecture's cards, for the progress bar (new / learning / almost / mastered).
  const [cardStates, setCardStates] = useState<Map<string, CardState> | null>(null);
  const hasCards = Boolean(lecture?.flashcards?.cards.length);
  useEffect(() => {
    if (tab !== 'cards' || !hasCards) return;
    reviewStates.current ??= reviewRepo.list();
    void reviewStates.current.then((st) => setCardStates(new Map(st))).catch(() => { reviewStates.current = null; });
  }, [tab, hasCards]);
  const mastery = useMemo(() => lecture?.flashcards && cardStates
    ? masteryCounts(lecture.flashcards.cards.map((c) => cardStates.get(cardKey(id, c.front)))) : null, [lecture?.flashcards, cardStates, id]);

  /** A card's front was edited: its review progress moves to the new key. */
  const moveProgress = async (from: string, to: string) => {
    reviewStates.current ??= reviewRepo.list();
    const st = await reviewStates.current;
    const old = st.get(cardKey(id, from));
    if (!old) return;
    const moved: SrsState = { ...old, key: cardKey(id, to) };
    st.set(moved.key, moved);
    setCardStates(new Map(st));
    await reviewRepo.save(moved);
  };

  const onCardAnswer = (i: number, knew: boolean) => {
    const card = lecture?.flashcards?.cards[i];
    if (!card) return;
    void rateFrom(reviewStates, { key: cardKey(id, card.front), lectureId: id }, knew ? 'good' : 'again')
      .then((st) => { if (st) setCardStates(new Map(st)); });
  };
  const onCardUndo = (i: number) => {
    const card = lecture?.flashcards?.cards[i];
    if (card) void unrateFrom(reviewStates, { key: cardKey(id, card.front), lectureId: id }).then((st) => { if (st) setCardStates(new Map(st)); });
  };

  useEffect(() => {
    setUnreachable(false);
    lectureRepo.get(id).then((l) => { setLecture(withUnsaved(l)); if (l) lastOpened.set(id); }).catch((err) => { if (isConnectionError(err)) setUnreachable(true); else setLecture(null); });
    folderRepo.list().then(setFolders).catch(() => setFolders([]));
  }, [id, attempt]);

  const patch = useCallback(async (p: LecturePatch) => {
    setLecture((l) => (l ? { ...l, ...p } : l));
    await saveChange(id, p);
  }, [id]);

  const onEdited = (sel: NoteSelection, edit: NotesEdited) => {
    if (!lecture?.notes) return;
    const before = { notes: lecture.notes, highlights: lecture.highlights ?? [] };
    const section = /^s(\d+)\./.exec(sel.block)?.[1];
    const highlights = shiftBlocks(before.highlights, sel.block, edit.place, edit.added, section ? lecture.notes.sections[Number(section)]?.points.length ?? 0 : 0);
    void patch({ notes: edit.notes, highlights });
    setEditing(null);
    setWritten({ n: (written?.n ?? 0) + 1, changed: edit.changed, from: edit.from, undo: before });
  };

  // Freshly written notes appear word by word, top to bottom.
  useEffect(() => {
    if (!wrote || !content.current) return;
    return writeIn([...content.current.querySelectorAll('.notes-doc [data-block], .notes-doc h2:not(.sr-only)')], { msPerWord: 14, maxMs: 2600 });
  }, [wrote]);

  // The new text writes itself in, and the Undo bar goes away after a while.
  useEffect(() => {
    if (!written) return;
    const els = written.changed.map((b) => content.current?.querySelector(`[data-block="${CSS.escape(b)}"]`)).filter((e): e is Element => !!e);
    els[0]?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    for (const el of els) {
      el.classList.remove('animate-flash');
      void (el as HTMLElement).offsetWidth;
      el.classList.add('animate-flash');
      el.addEventListener('animationend', () => el.classList.remove('animate-flash'), { once: true });
    }
    const stop = writeIn(els, { from: written.from });
    const hide = setTimeout(() => setWritten((w) => (w?.n === written.n ? null : w)), 10_000);
    return () => { stop(); clearTimeout(hide); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [written?.n]);

  const playFrom = useCallback((start: number) => {
    const a = audio.current;
    if (!a) return;
    a.currentTime = start;
    void a.play().catch(() => {});
  }, []);
  // Marked moments go to the AI with a ⭐ in front, so the notes, quiz and cards give them extra weight.
  const transcript = useMemo(() => (lecture ? lectureTranscript(lecture) : ''), [lecture]);

  /**
   * Make notes, a quiz or flashcards. For notes, `mode` picks the style (else
   * the one shown, else the student's default); `fresh` means the transcript
   * changed, so notes saved in other styles are dropped.
   */
  const generate = useCallback(async (kind: 'notes' | 'quiz' | 'cards', mode?: SummaryMode, fresh = false) => {
    if (!lecture || transcript.length < 20) return;
    setError('');
    try {
      // A job: it keeps going (and saves) if the student leaves this page; the side panel shows it.
      const p = await startLectureJob(lecture, kind, { mode: mode ?? lecture.notes?.mode ?? profile?.summary_mode ?? undefined, fresh, untitled: t.lectures.untitled });
      setLecture((l) => (l ? { ...l, ...p } : l));
      if (kind === 'notes') {
        setWrote((n) => n + 1);
        void notifyIfAway(t.notify.notesReady, p.title || lecture?.title || '', `/lectures/${id}`, (path) => navigate(path));
      } else if (kind === 'quiz') setQuizRound((r) => r + 1);
    } catch (err) {
      setError(toMessage(err));
    }
  }, [lecture, transcript, profile?.summary_mode, toMessage, t, id, navigate]);

  // Work started here (maybe before the student left and came back): show it running, and the result once it's in.
  const lectureJobs = useJobs().filter((j) => j.key.startsWith(`${id}:`));
  const busy = (['notes', 'quiz', 'cards'] as const).find((k) => lectureJobs.some((j) => j.key === `${id}:${k}` && j.state === 'running')) ?? '';
  const finished = lectureJobs.filter((j) => j.state !== 'running').map((j) => `${j.key}@${j.startedAt}`).join();
  useEffect(() => {
    if (!finished) return;
    lectureRepo.get(id).then((l) => { if (l) setLecture(withUnsaved(l)); }).catch(() => {});
    // Seen here, so the side panel can let them go.
    finished.split(',').forEach((k) => dismissJob(k.slice(0, k.lastIndexOf('@'))));
  }, [finished, id]);

  /** Make again whatever was made from the old transcript. */
  const updateFromEdits = async () => {
    if (!lecture) return;
    const had = { notes: Boolean(lecture.notes), quiz: Boolean(lecture.quiz), cards: Boolean(lecture.flashcards?.cards.length && !lecture.flashcards.words) };
    setUpdating(true);
    if (had.notes) await generate('notes', undefined, true);
    if (had.quiz) await generate('quiz');
    if (had.cards) await generate('cards');
    setUpdating(false);
    setStale(false);
  };

  // Write notes automatically the first time a finished lecture is opened.
  useEffect(() => {
    if (lecture && lecture.status === 'ready' && !lecture.notes && transcript.length >= 20 && !autoNotes.current) {
      autoNotes.current = true;
      void generate('notes');
    }
  }, [lecture, transcript, generate]);

  const chatContext = useCallback(() => ({
    mode: 'explain' as const,
    lecture: { title: lecture?.title || t.lectures.untitled, text: [transcript, lecture?.slides_text].filter(Boolean).join('\n\n').slice(0, 200_000) },
  }), [lecture, transcript, t]);

  useEffect(() => {
    if (!lecture || jumped === visit || jumpTo === null) return;
    const at = Number(jumpTo);
    if (!Number.isFinite(at)) return;
    setJumped(visit);
    setTab('transcript');
    // Quoted words are looked up again: the transcript may have been edited since.
    const seg = said ? lecture.segments.find((s) => s.start === said.start) : [...lecture.segments].reverse().find((s) => s.start <= at) ?? lecture.segments[0];
    if (seg) showPart(seg.start, Boolean(said));
    requestAnimationFrame(() => requestAnimationFrame(() => { if (audio.current) audio.current.currentTime = seg?.start ?? at; }));
  }, [lecture, jumpTo, jumped, said, visit]);

  // A lecture made from a YouTube video: times open the video there.
  const videoId = lecture?.source === 'youtube' && lecture.source_url ? youtubeId(lecture.source_url) : null;
  const openVideoAt = videoId ? (start: number) => { window.open(youtubeUrl(videoId, start), '_blank', 'noopener'); } : undefined;

  if (unreachable) return <NoConnection hint={t.errors.lectureNotHere} onRetry={() => setAttempt((n) => n + 1)} />;
  if (lecture === undefined) return <Loading label={t.common.loading} />;
  if (lecture === null) return <NotThere message={t.lectures.notFound} to="/lectures" label={t.lectures.title} />;

  const title = lectureTitle(lecture, t.lectures.untitled, locale);

  const remove = async () => {
    if (!(await askConfirm({ message: t.lectures.confirmDelete, action: 'delete' }))) return;
    await lectureRepo.remove(id);
    forgetUnsaved(id);
    navigate('/lectures', { replace: true });
  };

  const removeRecording = async () => {
    if (!(await askConfirm({ message: t.lectures.keepRecording.confirmDelete, action: 'delete' }))) return;
    audio.current?.pause();
    try {
      await recordingRepo.remove(lecture);
      setLecture((l) => (l ? { ...l, audio_path: null, audio_type: null, audio_bytes: null } : l));
    } catch (err) {
      setError(toMessage(err) || t.auth.errors.generic);
    }
  };

  const openShare = (kind: 'link' | 'group') => {
    setTab('notes');
    setSharing(kind === 'link');
    setGroupSharing(kind === 'group');
    if (kind === 'link') setShareNote('');
  };

  const tk = t.lectures.keepRecording;
  const to = t.lectures.options;
  const folder = folders.find((f) => f.id === lecture.folder_id);
  const close = () => setSheet('');
  const openCustomize = () => { setChoice(lecture.notes ? notesMode(lecture.notes) : profile?.summary_mode ?? 'detailed'); setSheet('customize'); };
  /** Run a sheet action after the sheet has closed. */
  const then = (fn: () => void) => () => { close(); fn(); };
  const pickStyle = (m: SummaryMode) => {
    close();
    if (!lecture.notes || m === notesMode(lecture.notes)) return;
    // A style written before is shown again as it was; only a new style asks the AI.
    const saved = switchNotes(lecture.notes, m);
    if (saved) void patch({ notes: saved }); else void generate('notes', m);
  };
  const dockActions: DockAction[] = [
    { key: 'share', label: t.lectures.share.share, icon: <Share2 weight="duotone" />, tone: 'bg-accent-400 text-brand-950 [--icon-duo:white]', disabled: !lecture.notes, items: [
      { label: t.lectures.actions.link, icon: <Link2 />, onSelect: () => openShare('link') },
      { label: t.lectures.shareGroup.button, icon: <Users />, onSelect: () => openShare('group') },
    ] },
    { key: 'ask', label: t.lectures.askPanel.open, icon: <MessageCircleQuestion weight="duotone" />, tone: 'bg-brand-600 text-white', onSelect: (el) => ask.current?.open(el) },
    { key: 'customize', label: to.customize, icon: <SlidersHorizontal weight="duotone" />, tone: 'bg-brand-500/12 text-brand-700 dark:bg-brand-400/18 dark:text-brand-300', disabled: !lecture.notes, onSelect: () => openCustomize() },
    { key: 'copy', label: copied ? t.lectures.actions.copied : t.lectures.actions.copy, icon: <Copy weight="duotone" />, tone: 'bg-brand-500/12 text-brand-700 dark:bg-brand-400/18 dark:text-brand-300', disabled: !lecture.notes, onSelect: () => void copyNotes() },
    { key: 'more', label: t.lectures.actions.more, name: to.title, icon: <MoreHorizontal weight="duotone" />, tone: 'bg-surface-2 text-fg ring-1 ring-line', onSelect: () => setSheet('options') },
  ];

  const copyNotes = async () => {
    if (!lecture.notes) return;
    if (!await copyNotesToClipboard(title, lecture.notes, locale)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    // Room at the bottom so the dock never covers the end of the page.
    <div className={cn('mx-auto max-w-3xl space-y-6', lecture.audio_path ? 'pb-64' : 'pb-32')}>
      <BackLink to="/lectures" label={t.lectures.title} />

      {/* The lecture's cover: one blue bubble with the title, its details as chips and Wave reading along. */}
      <header className="relative overflow-hidden rounded-[var(--radius-field)] bg-brand-600 p-5 text-white shadow-[var(--shadow-lift)] sm:p-7">
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 -end-8 size-36 rounded-full bg-white/15 sm:size-44" />
        <LiveWave expression="neutral" look="down" doing={busy ? 'book' : undefined} follow interactive size={72}
          className="mascot-live absolute bottom-2 end-3 sm:end-6 sm:size-24" />
        {renaming ? (
          <form className="relative flex gap-2 pe-20 sm:pe-28" onSubmit={(e) => { e.preventDefault(); void patch({ title: name.trim().slice(0, 200) }); setRenaming(false); }}>
            <Input data-after-sheet aria-label={t.lectures.rename} value={name} onChange={(e) => setName(e.target.value)} maxLength={200} autoFocus dir="auto" />
            <Button type="submit" variant="sun">{t.lectures.save}</Button>
          </form>
        ) : (
          <div className="relative min-w-0 space-y-3 pe-20 sm:pe-32">
            <h1 className={cn('font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-4xl', titleSize(title))} dir="auto">{title}</h1>
            {/* Where it came from, how long, when, and its folder: small chips under the title. */}
            <p className="flex flex-wrap items-center gap-1.5 text-sm">
              {videoId ? (
                <a href={youtubeUrl(videoId)} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center rounded-full bg-white px-3 font-bold text-coral-700 hover:underline">{t.lectures.yt.watch}</a>
              ) : <span className="inline-flex h-7 items-center rounded-full bg-brand-800 px-3 font-semibold">{t.lectures.sources[lecture.source]}</span>}
              {lecture.duration_sec > 0 && <span className="inline-flex h-7 items-center rounded-full bg-brand-800 px-3 tabular-nums">{t.lectures.minutes(Math.max(1, Math.round(lecture.duration_sec / 60)))}</span>}
              <span className="inline-flex h-7 items-center rounded-full bg-brand-800 px-3 tabular-nums">{new Date(lecture.created_at).toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              {folder && (
                <button type="button" onClick={() => setSheet('move')} className="inline-flex h-7 max-w-[12rem] items-center gap-1 rounded-full bg-accent-400 px-3 font-bold text-brand-950 hover:bg-accent-300">
                  <FolderIcon className="size-3.5 shrink-0" weight="fill" aria-hidden="true" /><span className="truncate">{folder.name}</span>
                </button>
              )}
            </p>
          </div>
        )}
      </header>

      {recordingProblem && <Alert tone="error">{t.lectures.keepRecording.problems[recordingProblem]}</Alert>}

      {lecture.status === 'transcribing' && (
        <Alert>
          <p className="flex items-center gap-2"><AlertTriangle className="size-4" aria-hidden="true" />{t.lectures.interrupted}</p>
          <Button size="sm" className="mt-2" onClick={() => patch({ status: 'ready' })}>{t.lectures.useWhatWeHave}</Button>
        </Alert>
      )}

      {!transcript && lecture.status === 'ready' ? <Alert>{t.lectures.emptyTranscript}</Alert> : (
        <>
          {/* The tabs stay in reach while you read: they stick under the top bar. */}
          <div className="sticky top-16 z-20 -mx-4 bg-bg/95 px-4 py-2 sm:-mx-6 sm:px-6 print:hidden">
            <Segmented fill label={title} value={tab} onChange={setTab}
              options={TABS.map((v) => ({ value: v, label: t.lectures.tabsView[v], icon: TAB_ICON[v] }))} />
            <UnsavedNote id={id} className="mt-2" />
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          <AskPanel lecture={lecture} sessionKey={lectureChat(id)} context={chatContext} within={content} handle={ask} />

          {stale && (
            <Alert>
              <p>{t.lectures.transcriptTools.stale}</p>
              <Button size="sm" className="mt-2" icon={<RefreshCw className="size-4" />} loading={updating} onClick={() => void updateFromEdits()}>
                {updating ? t.lectures.transcriptTools.updating : t.lectures.transcriptTools.updateAll}
              </Button>
            </Alert>
          )}

          {/* Keyed by tab, so each tab's content settles in when you switch. */}
          <div ref={content} key={tab} className="space-y-6 page-in">
          {tab === 'notes' && (
            busy === 'notes' ? <Card className="flex items-center gap-3 p-6 text-muted"><Spinner className="size-5" /><Shimmer text={t.lectures.writingNotes} /></Card>
            : lecture.notes ? (
              <article className="space-y-4">
                {/* The notes' style is a setting of the notes: a chip that opens Customize, not a second row of tabs. */}
                <ReadingTools key={id} id={id} parts={parts} onReading={(on) => { setReading(on); if (on) audio.current?.pause(); }}
                  before={(
                    <Link to={lecture.flashcards?.words ? `/words/${id}` : `/lectures/${id}/recall`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-accent-400 px-3.5 text-sm font-bold text-brand-950 shadow-[var(--shadow-soft)] transition-transform duration-150 active:scale-95">
                      <PenLine className="size-4" aria-hidden="true" />{lecture.flashcards?.words ? t.lectures.tools.practiseWords : t.lectures.recall.open}
                    </Link>
                  )}
                  after={(
                    <button type="button" onClick={() => openCustomize()} aria-label={`${to.customize}: ${t.lectures.summaryModes[notesMode(lecture.notes)]}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 text-sm font-bold shadow-[var(--shadow-soft)] ring-1 ring-line/70 hover:bg-surface-2">
                      <SlidersHorizontal className="size-4 text-brand-700 dark:text-brand-300" aria-hidden="true" />
                      {t.lectures.summaryModes[notesMode(lecture.notes)]}
                    </button>
                  )}>
                  <ImportantMoments marks={lecture.marks ?? []} segments={lecture.segments} onPlay={lecture.audio_path ? playFrom : openVideoAt}
                    onShow={(start) => { setTab('transcript'); showPart(start); }}
                    onJots={(jots) => void patch({ segments: withJots(lecture.segments, jots) })} />
                  <Highlighter highlights={lecture.highlights ?? []} onChange={(highlights) => void patch({ highlights })}
                    onAsk={(q) => ask.current?.explain(q)} onEdit={setEditing}>
                    <NotesView notes={lecture.notes} />
                  </Highlighter>
                </ReadingTools>
                <HighlightsList highlights={lecture.highlights ?? []} onChange={(highlights) => void patch({ highlights })} />
                <EditWithAi selection={editing} notes={lecture.notes} title={lecture.title} onClose={() => setEditing(null)}
                  onDone={(edit) => editing && onEdited(editing, edit)} />
                {written && (
                  <div role="status" className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 print:hidden">
                    <div className="flex items-center gap-3 rounded-full bg-fg py-1.5 pe-1.5 ps-4 text-sm text-bg shadow-[var(--shadow-lift)] animate-pop-in">
                      <span>{t.lectures.edit.done}</span>
                      <button type="button" onClick={() => { void patch(written.undo); setWritten(null); }}
                        className="rounded-full bg-white/15 px-3 py-1 font-medium hover:bg-white/25 dark:bg-brand-900/15 dark:hover:bg-brand-900/25">{t.lectures.edit.undo}</button>
                    </div>
                  </div>
                )}
                {groupSharing && <ShareToGroupPanel lecture={lecture} />}
                {sharing && <SharePanel lectureId={id} token={lecture.share_token ?? null} demo={demo} note={shareNote}
                  onChange={(token, note) => { setLecture((l) => (l ? { ...l, share_token: token } : l)); setShareNote(note); }} />}
                <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius-card)] bg-surface-2/70 p-3 text-sm text-muted">
                  <span>{t.lectures.turnInto}:</span>
                  <Link to={`/videos?lecture=${id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 font-bold text-fg shadow-[var(--shadow-soft)] transition-transform duration-150 active:scale-95">
                    <Clapperboard className="size-4 text-brand-600 dark:text-brand-300" weight="duotone" aria-hidden="true" />{t.lectures.video}
                  </Link>
                  <Link to={`/podcasts?lecture=${id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 font-bold text-fg shadow-[var(--shadow-soft)] transition-transform duration-150 active:scale-95">
                    <Headphones className="size-4 text-brand-600 dark:text-brand-300" weight="duotone" aria-hidden="true" />{t.lectures.podcast}
                  </Link>
                  <Link to={`/podcasts/guest?lecture=${id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 font-bold text-fg shadow-[var(--shadow-soft)] transition-transform duration-150 active:scale-95">
                    <Mic className="size-4 text-brand-600 dark:text-brand-300" weight="duotone" aria-hidden="true" />{GUEST_TEXTS[locale].open}
                  </Link>
                  <Link to={`/lectures/${id}/cheatsheet`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-3.5 font-bold text-fg shadow-[var(--shadow-soft)] transition-transform duration-150 active:scale-95">
                    <ScrollText className="size-4 text-brand-600 dark:text-brand-300" weight="duotone" aria-hidden="true" />{t.lectures.cheat.short}
                  </Link>
                </div>
              </article>
            ) : (
              <Card className="flex flex-col items-center gap-3 p-8">
                <Button icon={<Sparkles className="size-4" />} onClick={() => generate('notes')}>{error ? t.common.tryAgain : t.lectures.regenerate}</Button>
              </Card>
            )
          )}

          {tab === 'transcript' && (
            <TranscriptPanel segments={lecture.segments} timed={isTimed(lecture)} fileName={title} said={said}
              marked={markedSegments(lecture.segments, [...(lecture.marks ?? []), ...jotsOf(lecture.segments).map((j) => j.at)])}
              onPlay={lecture.audio_path ? playFrom : openVideoAt}
              onSave={async (segments: Segment[]) => {
                await patch({ segments: withJots(segments, jotsOf(lecture.segments)) });
                if (lecture.notes || lecture.quiz || lecture.flashcards) setStale(true);
              }} />
          )}

          </div>

          {tab === 'quiz' && (
            busy === 'quiz' ? <Card className="flex items-center gap-3 p-6 text-muted"><Spinner className="size-5" /><Shimmer text={t.lectures.makingQuiz} /></Card>
            : lecture.quiz ? (
              <QuizRunner key={quizRound} questions={lecture.quiz.questions} context={transcript}
                source={(q) => <InLecture question={q} lecture={lecture} onPlay={lecture.audio_path ? playFrom : openVideoAt} />}
                onQuestion={(q, ok, given) => void recordQuizAnswer(q, id, ok, given)}
                resultActions={(missed, left) => <>
                  <Button variant="secondary" onClick={() => setQuizRound((r) => r + 1)}>{RETRY_TEXTS[locale].all}</Button>
                  <Button variant={left ? 'secondary' : 'primary'} icon={<Sparkles className="size-4" />} onClick={() => generate('quiz')}>{t.lectures.newQuiz}</Button>
                  {missed > 0 && <Link to={`/podcasts?lecture=${id}&focus=wrong`} className={cn(linkButton, 'bg-surface text-fg ring-1 ring-inset ring-line hover:bg-surface-2')}><Headphones className="size-4" aria-hidden="true" />{t.mediaFocus.hear}</Link>}
                </>} />
            ) : (
              <Card className="flex flex-col items-center gap-4 p-8">
                <ToolArt tool="exams" size={96} />
                <Button size="lg" icon={<Sparkles className="size-5" />} onClick={() => generate('quiz')}>{t.lectures.makeQuiz}</Button>
              </Card>
            )
          )}

          {tab === 'quiz' && busy !== 'quiz' && canPlay(lecture.quiz?.questions) && <Link to={`/play/fingers?lecture=${id}`} className={cn(linkButton, 'mx-auto flex w-fit bg-surface text-fg ring-1 ring-inset ring-line hover:bg-surface-2')}><Users className="size-4" aria-hidden="true" />{FINGER_TEXTS[locale].link}</Link>}

          {tab === 'cards' && (
            busy === 'cards' ? <Card className="flex items-center gap-3 p-6 text-muted"><Spinner className="size-5" /><Shimmer text={t.lectures.makingCards} /></Card>
            : lecture.flashcards?.cards.length || cardView === 'list' ? (
              <Card className="space-y-5 p-5 sm:p-6">
                {mastery && <MasteryBar counts={mastery} />}
                <Segmented fill label={t.lectures.tabsView.cards} value={cardView} onChange={setCardView}
                  options={[{ value: 'study', label: t.lectures.cardEdit.study }, { value: 'list', label: t.lectures.cardEdit.all(lecture.flashcards?.cards.length ?? 0) }]} />
                {cardView === 'list' ? (
                  <CardList deck={lecture.flashcards ?? null} states={cardStates} keyOf={(front) => cardKey(id, front)}
                    onChange={(flashcards) => void patch({ flashcards })} onRenamed={(from, to) => void moveProgress(from, to)} />
                ) : lecture.flashcards?.cards.length ? (
                  <FlashcardDeck deck={lecture.flashcards} onAnswer={onCardAnswer} onUndo={onCardUndo} />
                ) : <p className="py-6 text-center text-muted">{t.lectures.cardEdit.empty}</p>}
                {!lecture.flashcards?.words && <div className="flex justify-center pt-1">
                  <Button variant="ghost" size="sm" icon={<RefreshCw className="size-4" />} onClick={async () => {
                    // A new set replaces this one and its progress, so ask first.
                    const n = lecture.flashcards?.cards.length ?? 0;
                    if (!n || await askConfirm({ message: t.lectures.confirmNewCards(n), action: 'replace' })) void generate('cards');
                  }}>{t.lectures.newCards}</Button>
                </div>}
              </Card>
            ) : (
              <Card className="flex flex-col items-center gap-4 p-8">
                <ToolArt tool="review" size={96} />
                <Button size="lg" icon={<Sparkles className="size-5" />} onClick={() => generate('cards')}>{t.lectures.makeCards}</Button>
                <Button variant="ghost" size="sm" onClick={() => setCardView('list')}>{t.lectures.cardEdit.own}</Button>
              </Card>
            )
          )}

        </>
      )}

      <Sheet open={sheet === 'options'} onClose={close} title={to.title}>
        <div className="space-y-4">
          {/* The three things people do most, as big shortcuts; everything else is a list; delete is last. */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: t.lectures.rename, icon: Pencil, onClick: then(() => { setName(lecture.title); setRenaming(true); }) },
              { label: to.customize, icon: SlidersHorizontal, onClick: () => openCustomize(), disabled: !lecture.notes },
              { label: to.move, icon: FolderInput, onClick: () => setSheet('move') },
            ].map((a) => (
              <button key={a.label} type="button" onClick={a.onClick} disabled={a.disabled}
                className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl bg-surface-2 px-2 text-center text-sm font-medium hover:bg-line disabled:opacity-40">
                <a.icon className="size-5 text-brand-700 dark:text-brand-300" aria-hidden="true" />{a.label}
              </button>
            ))}
          </div>
          <ListSection>
            <ListRow icon={Network} label={t.lectures.map.open} onClick={then(() => navigate(`/lectures/${id}/map`))} />
            <ListRow icon={ScrollText} label={t.lectures.cheat.title} onClick={then(() => navigate(`/lectures/${id}/cheatsheet`))} />
            {lecture.notes && <ListRow icon={FileDown} label={t.lectures.share.savePdf} onClick={then(() => navigate(`/lectures/${id}/print`))} chevron={false} />}
            {(lecture.notes || lecture.flashcards) && <ListRow icon={Download} label={t.lectures.export.open} onClick={() => setSheet('export')} />}
            {lecture.notes && <ListRow icon={RefreshCw} label={t.lectures.regenerate} onClick={then(() => void generate('notes'))} chevron={false} />}
            {lecture.notes && <ListRow icon={Flag} label={t.report.open} onClick={() => setSheet('report')} chevron={false} />}
            {lecture.audio_path && recordingUrl && (
              <ListRow icon={Download} label={tk.download} chevron={false} onClick={then(() => {
                void saveFrom(`${title}.${recordingExtension(lecture.audio_type)}`, recordingUrl).catch(() => setError(t.auth.errors.generic));
              })} />
            )}
          </ListSection>
          <ListSection>
            {lecture.audio_path && <ListRow icon={Trash2} danger label={tk.deleteRecording} onClick={then(() => void removeRecording())} chevron={false} />}
            <ListRow icon={Trash2} danger label={t.lectures.delete} onClick={then(() => void remove())} chevron={false} />
          </ListSection>
        </div>
      </Sheet>

      <Sheet open={sheet === 'customize'} onClose={close} title={to.customizeTitle}
        footer={<Button block size="lg" onClick={() => pickStyle(choice)}>{to.apply}</Button>}>
        <div role="radiogroup" aria-label={t.lectures.notesStyle} className="space-y-2">
          {SUMMARY_MODES.map((m) => {
            const on = choice === m;
            return (
              <button key={m} type="button" role="radio" aria-checked={on} onClick={() => setChoice(m)}
                className={cn('flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-start transition-colors',
                  on ? 'border-brand-600 bg-brand-500/10' : 'border-line hover:bg-surface-2')}>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{t.lectures.summaryModes[m]}</span>
                  <span className="block text-sm text-muted">{to.styleHelp[m]}</span>
                </span>
                {on && <Check className="size-5 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />}
              </button>
            );
          })}
          <p className="pt-1 text-sm text-muted">{t.lectures.notesStyleHint}</p>
        </div>
      </Sheet>

      <ReportSheet kind="notes" open={sheet === 'report'} onClose={close} text={() => (lecture.notes ? notesToMarkdown(title, lecture.notes, notesLabels(notesLocale(lecture.notes, locale))) : title)} />

      <ExportSheet open={sheet === 'export'} onClose={close} lecture={lecture} title={title} />

      <Sheet open={sheet === 'move'} onClose={close} title={to.move}>
        <div role="radiogroup" aria-label={to.move}>
          <ListSection>
            {[{ id: '', name: t.lectures.library.noFolder }, ...folders].map((f) => (
              <button key={f.id || 'none'} type="button" role="radio" aria-checked={(lecture.folder_id ?? '') === f.id}
                onClick={then(() => void patch({ folder_id: f.id || null }))}
                className="flex min-h-14 w-full items-center gap-3 px-4 text-start hover:bg-surface-2">
                <FolderIcon className="size-[18px] shrink-0 text-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-medium" dir="auto">{f.name}</span>
                {(lecture.folder_id ?? '') === f.id && <Check className="size-5 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />}
              </button>
            ))}
          </ListSection>
        </div>
      </Sheet>

      <div hidden={reading}>
        <LectureDock actions={dockActions}
          player={lecture.audio_path ? <RecordingPlayer url={recordingUrl} audioRef={audio} fallbackDuration={lecture.duration_sec} /> : undefined} />
      </div>
    </div>
  );
}


/** Turn a share link on or off, and copy or send it. */
const SharePanel = ({ lectureId, token, demo, note, onChange }: {
  lectureId: string; token: string | null; demo: boolean; note: string; onChange: (token: string | null, note: string) => void;
}) => {
  const t = useT();
  const ts = t.lectures.share;
  const [busy, setBusy] = useState(false);
  const url = token ? publicUrl(`/s/${token}`) : '';

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); } catch { onChange(token, ts.failed); } finally { setBusy(false); }
  };

  return (
    <Card className="space-y-3 p-5">
      <h3 className="font-semibold">{ts.title}</h3>
      {demo ? <p className="text-sm text-muted">{ts.needsAccount}</p> : (
        <>
          <p className="text-sm text-muted">{ts.body}</p>
          {token ? (
            <>
              <Input readOnly aria-label={ts.link} value={url} dir="ltr" onFocus={(e) => e.target.select()} />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" icon={<Link2 className="size-4" />} onClick={() => void copyText(url).then((ok) => { if (ok) onChange(token, ts.copied); })}>{ts.copyLink}</Button>
                {canShare() && (
                  <Button size="sm" variant="secondary" icon={<Share2 className="size-4" />} onClick={() => void share({ url })}>{ts.send}</Button>
                )}
                <Button size="sm" variant="ghost" loading={busy} onClick={() => void run(async () => { await lectureRepo.unshare(lectureId); onChange(null, ts.stopped); })}>{ts.stop}</Button>
              </div>
            </>
          ) : (
            <Button size="sm" loading={busy} icon={<Link2 className="size-4" />} onClick={() => void run(async () => onChange(await lectureRepo.share(lectureId), ''))}>{ts.makeLink}</Button>
          )}
        </>
      )}
      {note && <p className="text-sm" role="status">{note}</p>}
    </Card>
  );
};
