import { NotThere } from '@/ui/NotThere';
import { copyText } from '@/lib/copyText';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ReportSheet } from '@/ui/ReportButton';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { AlertTriangle, Check, Copy, Download, FileDown, Flag, Folder as FolderIcon, FolderInput, Headphones, Link2, Pencil, RefreshCw, Share2, SlidersHorizontal, Trash2, Users, MoreHorizontal, Network, ScrollText } from '@/ui/icons';
import { Sheet } from '@/ui/Sheet';
import { Loading } from '@/ui/WaveLoader';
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
import { Input } from '@/ui/Field';
import { Segmented } from '@/ui/Segmented';
import { BackLink } from '@/features/learn/CoursePage';
import { QuizRunner } from '@/features/learn/QuizRunner';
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
import { LectureDock, LectureTools } from './LectureTools';
import { LECTURE_TEXTS } from './lectureTexts';
import { LectureContents } from './LectureContents';
import { folderTone } from './LectureThumb';
import { Menu } from '@/ui/Menu';
import { tellWave } from '@/wave/bus';
import { recordingRepo } from './recording';
import { useFullPage, useHideTabBar, useSmallMenu } from '@/app/chrome';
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
  return longest > 15 ? 'text-2xl min-[25rem]:text-[1.7rem]' : longest > 12 ? 'text-[1.7rem] min-[25rem]:text-3xl' : 'text-[2.1rem]';
};

type Tab = 'notes' | 'transcript' | 'quiz' | 'cards';


export default function LecturePage() {
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const toMessage = useAiError();
  const { profile, demo, child } = useAuth();
  const [sharing, setSharing] = useState(false);
  const [groupSharing, setGroupSharing] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [lecture, setLecture] = useState<Lecture | null | undefined>(undefined);
  /** No connection, and no copy of this lecture on this device. */
  const [unreachable, setUnreachable] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState<Tab>('notes');
  const audio = useRef<HTMLAudioElement>(null);
  /** The notes are being read aloud. */
  const [reading, setReading] = useState(false);
  /** The recording was started: its player stays in sight. */
  const [heard, setHeard] = useState(false);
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
  // The lecture has its own bar at the bottom of a phone (the tools), and needs the menu's room on a computer.
  useHideTabBar(); useFullPage(); useSmallMenu();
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

  // Someone who reads isn't disturbed: Wave goes.
  const readsNotes = Boolean(lecture?.notes) && tab === 'notes';
  useEffect(() => { if (readsNotes) tellWave({ is: 'reading' }); }, [readsNotes]);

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
  const copyNotes = async () => {
    if (!lecture.notes) return;
    if (!await copyNotesToClipboard(title, lecture.notes, locale)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const openAsk = (from: HTMLElement | null, words?: string) => { if (words) ask.current?.ask(words, from); else ask.current?.open(from); };
  /** Another view starts at its top; the title stays above it. */
  const show = (v: Tab) => { setTab(v); if (v !== tab) requestAnimationFrame(() => { if (window.scrollY > 200) window.scrollTo({ top: 0, behavior: 'instant' }); }); };
  const key = 'press inline-flex size-10 items-center justify-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40 pointer-coarse:size-11 [&>svg]:size-[22px]';
  const icon = <T,>(name: string, node: T) => ({ 'aria-label': name, title: name, children: node });

  return (
    <div className="lec" data-view={tab}>
      {tab === 'notes' && lecture.notes && !busy ? <LectureContents notes={lecture.notes} /> : <span className="lec-contents hidden min-[77.5rem]:block" />}
      {/* Room at the bottom so the phone's bar never covers the end of the page. */}
      <div className="lec-page mx-auto w-full max-w-[46rem] px-5 pb-10 pt-5 sm:px-8 lg:pb-20 lg:pt-8">
        <div className="flex items-center gap-1">
          <BackLink to="/lectures" label={t.lectures.title} />
          <div role="toolbar" aria-label={t.lectures.actions.toolbar} className="-me-2 ms-auto flex items-center">
            {!child && <Menu label={t.lectures.share.share} align="end" items={[
              { label: t.lectures.actions.link, icon: <Link2 />, onSelect: () => openShare('link') },
              { label: t.lectures.shareGroup.button, icon: <Users />, onSelect: () => openShare('group') },
            ]} trigger={({ ref, props }) => <button ref={ref} type="button" disabled={!lecture.notes} className={key} {...props} {...icon(t.lectures.share.share, <Share2 aria-hidden="true" />)} />} />}
            <button type="button" disabled={!lecture.notes} onClick={() => void copyNotes()} className={key} {...icon(copied ? t.lectures.actions.copied : t.lectures.actions.copy, copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />)} />
            <button type="button" onClick={() => setSheet('options')} className={key} {...icon(to.title, <MoreHorizontal aria-hidden="true" />)} />
          </div>
        </div>

        <header className="mt-3">
          {folder && (
            <button type="button" onClick={() => setSheet('move')} className="flex max-w-full items-center gap-2 py-1 font-bold hover:text-link">
              <i aria-hidden="true" className="h-4 w-[5px] shrink-0 rounded-[3px]" style={{ background: folderTone(folders, folder.id)[0] }} /><span className="truncate" dir="auto">{folder.name}</span>
            </button>
          )}
          {renaming ? (
            <form className="flex gap-2 py-2" onSubmit={(e) => { e.preventDefault(); void patch({ title: name.trim().slice(0, 200) }); setRenaming(false); }}>
              <Input data-after-sheet aria-label={t.lectures.rename} value={name} onChange={(e) => setName(e.target.value)} maxLength={200} autoFocus dir="auto" />
              <Button type="submit">{t.lectures.save}</Button>
            </form>
          ) : <h1 className={cn('mt-0.5 leading-[1.05] [overflow-wrap:anywhere] ', tab === 'quiz' || tab === 'cards' ? 'text-2xl' : cn('sm:text-[2.7rem]', titleSize(title)))} dir="auto">{title}</h1>}
          <p className="mt-2.5 text-muted">
            {t.lectures.sources[lecture.source]}
            {lecture.duration_sec > 0 && <> · {t.lectures.minutes(Math.max(1, Math.round(lecture.duration_sec / 60)))}</>}
            {' · '}{new Date(lecture.created_at).toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'short', year: 'numeric' })}
            {videoId && <> · <a href={youtubeUrl(videoId)} target="_blank" rel="noopener noreferrer" className="font-semibold text-link underline underline-offset-4">{t.lectures.yt.watch}</a></>}
          </p>
        </header>

        {/* The recording: under the title, and once it was started it stays in reach while you read. */}
        {lecture.audio_path && <div hidden={reading} className={cn('mt-3', heard && 'sticky top-[calc(3.5rem+var(--jobs,0px))] z-20 -mx-3 border-b-[1.5px] border-line bg-bg px-3 lg:top-0')}>
          <RecordingPlayer url={recordingUrl} audioRef={audio} fallbackDuration={lecture.duration_sec} onStart={() => setHeard(true)} />
        </div>}

        <div className="mt-4 space-y-5">
      {recordingProblem && <Alert tone="error">{t.lectures.keepRecording.problems[recordingProblem]}</Alert>}

      {lecture.status === 'transcribing' && (
        <Alert>
          <p className="flex items-center gap-2"><AlertTriangle className="size-4" aria-hidden="true" />{t.lectures.interrupted}</p>
          <Button size="sm" className="mt-2" onClick={() => patch({ status: 'ready' })}>{t.lectures.useWhatWeHave}</Button>
        </Alert>
      )}

      {!transcript && lecture.status === 'ready' ? <Alert>{t.lectures.emptyTranscript}</Alert> : (
        <>
          <div role="radiogroup" aria-label={title} className="flex gap-7 border-b-[1.5px] border-line big:gap-5 print:hidden">
            {(['notes', 'transcript'] as const).map((v) => (
              <button key={v} type="button" role="radio" aria-checked={tab === v} onClick={() => show(v)}
                className={cn('relative min-h-12 text-[1.0625rem] font-bold big:text-[min(1.0625rem,6vw)]', tab === v ? 'text-fg after:absolute after:inset-x-0 after:bottom-0 after:h-[5px] after:rounded-t-[3px] after:bg-brand-600 dark:after:bg-brand-400' : 'text-muted hover:text-fg')}>{t.lectures.tabsView[v]}</button>
            ))}
          </div>
          <UnsavedNote id={id} />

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
            busy === 'notes' ? <Working text={t.lectures.writingNotes} />
            : lecture.notes ? (
              <article className="space-y-6">
                {/* The notes' style is a setting of the notes: a chip that opens Customize, not a second row of tabs. */}
                <ReadingTools key={id} id={id} parts={parts} onReading={(on) => { setReading(on); if (on) audio.current?.pause(); }}
                  after={(
                    <button type="button" onClick={() => openCustomize()} aria-label={`${to.customize}: ${t.lectures.summaryModes[notesMode(lecture.notes)]}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 font-semibold text-link hover:bg-surface-2">
                      <SlidersHorizontal className="size-5" aria-hidden="true" />
                      {t.lectures.summaryModes[notesMode(lecture.notes)]}
                    </button>
                  )}>
                  <Highlighter highlights={lecture.highlights ?? []} onChange={(highlights) => void patch({ highlights })}
                    onAsk={(q) => ask.current?.explain(q)} onEdit={setEditing}>
                    <NotesView notes={lecture.notes} />
                  </Highlighter>
                  <ImportantMoments marks={lecture.marks ?? []} segments={lecture.segments} onPlay={lecture.audio_path ? playFrom : openVideoAt}
                    onShow={(start) => { setTab('transcript'); showPart(start); }}
                    onJots={(jots) => void patch({ segments: withJots(lecture.segments, jots) })} />
                </ReadingTools>
                <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t-[1.5px] border-line pt-5 print:hidden">
                  <p className="min-w-0 flex-1 basis-56 text-xl font-extrabold leading-snug tracking-tight">{LECTURE_TEXTS[locale].end}</p>
                  <Button size="lg" onClick={() => show('quiz')}>{LECTURE_TEXTS[locale].test}</Button>
                </div>
                <HighlightsList highlights={lecture.highlights ?? []} onChange={(highlights) => void patch({ highlights })} />
                <EditWithAi selection={editing} notes={lecture.notes} title={lecture.title} onClose={() => setEditing(null)}
                  onDone={(edit) => editing && onEdited(editing, edit)} />
                {written && (
                  <div role="status" className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 print:hidden">
                    <div className="flex items-center gap-3 rounded-xl bg-fg py-1.5 pe-1.5 ps-4 text-sm text-bg animate-pop-in">
                      <span>{t.lectures.edit.done}</span>
                      <button type="button" onClick={() => { void patch(written.undo); setWritten(null); }}
                        className="min-h-10 rounded-[9px] bg-white/15 px-3 font-semibold hover:bg-white/25 dark:bg-brand-900/15 dark:hover:bg-brand-900/25">{t.lectures.edit.undo}</button>
                    </div>
                  </div>
                )}
                {groupSharing && <ShareToGroupPanel lecture={lecture} />}
                {sharing && <SharePanel lectureId={id} token={lecture.share_token ?? null} demo={demo} note={shareNote}
                  onChange={(token, note) => { setLecture((l) => (l ? { ...l, share_token: token } : l)); setShareNote(note); }} />}
              </article>
            ) : (
              <Make what={error ? t.common.tryAgain : t.lectures.regenerate} onClick={() => void generate('notes')} />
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
            busy === 'quiz' ? <Working text={t.lectures.makingQuiz} />
            : lecture.quiz ? (
              <QuizRunner key={quizRound} inPage onLeave={() => show('notes')} questions={lecture.quiz.questions} context={transcript}
                source={(q) => <InLecture question={q} lecture={lecture} onPlay={lecture.audio_path ? playFrom : openVideoAt} />}
                onQuestion={(q, ok, given) => void recordQuizAnswer(q, id, ok, given)}
                resultActions={(missed, left) => <>
                  <Button variant="secondary" onClick={() => setQuizRound((r) => r + 1)}>{RETRY_TEXTS[locale].all}</Button>
                  <Button variant={left ? 'secondary' : 'primary'} onClick={() => generate('quiz')}>{t.lectures.newQuiz}</Button>
                  {missed > 0 && <Link to={`/podcasts?lecture=${id}&focus=wrong`} className={cn(linkButton, 'bg-surface-2 text-fg hover:bg-line')}><Headphones className="size-4" aria-hidden="true" />{t.mediaFocus.hear}</Link>}
                </>} />
            ) : (
              <Make what={t.lectures.makeQuiz} onClick={() => void generate('quiz')} />
            )
          )}

          {tab === 'cards' && (
            busy === 'cards' ? <Working text={t.lectures.makingCards} />
            : lecture.flashcards?.cards.length || cardView === 'list' ? (
              <div className="space-y-5">
                <Segmented fill label={t.lectures.tabsView.cards} value={cardView} onChange={setCardView}
                  options={[{ value: 'study', label: t.lectures.cardEdit.study }, { value: 'list', label: t.lectures.cardEdit.all(lecture.flashcards?.cards.length ?? 0) }]} />
                {cardView === 'list' ? (
                  <CardList deck={lecture.flashcards ?? null} states={cardStates} keyOf={(front) => cardKey(id, front)}
                    onChange={(flashcards) => void patch({ flashcards })} onRenamed={(from, to) => void moveProgress(from, to)} />
                ) : lecture.flashcards?.cards.length ? (
                  <FlashcardDeck deck={lecture.flashcards} onAnswer={onCardAnswer} onUndo={onCardUndo} />
                ) : <p className="py-6 text-center text-muted">{t.lectures.cardEdit.empty}</p>}
                {mastery && <MasteryBar counts={mastery} />}
                {!lecture.flashcards?.words && <div className="flex justify-center pt-1">
                  <Button variant="ghost" size="sm" icon={<RefreshCw className="size-4" />} onClick={async () => {
                    // A new set replaces this one and its progress, so ask first.
                    const n = lecture.flashcards?.cards.length ?? 0;
                    if (!n || await askConfirm({ message: t.lectures.confirmNewCards(n), action: 'replace' })) void generate('cards');
                  }}>{t.lectures.newCards}</Button>
                </div>}
              </div>
            ) : (
              <Make what={t.lectures.makeCards} onClick={() => void generate('cards')}><Button variant="ghost" onClick={() => setCardView('list')}>{t.lectures.cardEdit.own}</Button></Make>
            )
          )}

        </>
      )}

        </div>
      </div>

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
                className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl bg-surface-2 px-2 text-center text-sm font-medium hover:bg-line disabled:opacity-40">
                <a.icon className="size-5 text-link" aria-hidden="true" />{a.label}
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
                className={cn('flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-start transition-colors',
                  on ? 'border-brand-600 bg-surface-2' : 'border-line hover:bg-surface-2')}>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{t.lectures.summaryModes[m]}</span>
                  <span className="block text-sm text-muted">{to.styleHelp[m]}</span>
                </span>
                {on && <Check className="size-5 shrink-0 text-link" aria-hidden="true" />}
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
                {(lecture.folder_id ?? '') === f.id && <Check className="size-5 shrink-0 text-link" aria-hidden="true" />}
              </button>
            ))}
          </ListSection>
        </div>
      </Sheet>

      <LectureTools lecture={lecture} view={tab} onView={show} onAsk={openAsk} />
      <LectureDock lecture={lecture} view={tab} onView={show} onAsk={openAsk} />
    </div>
  );
}


/** The AI is making something from the lecture; Wave works on it. */
const Working = ({ text }: { text: string }) => (
  <div className="relative flex min-h-56 flex-col items-center justify-end gap-4 rounded-[var(--radius-card)] bg-surface-2 p-6"><i data-wave="work" aria-hidden="true" className="h-5 w-40" /><p className="text-lg font-semibold"><Shimmer text={text} /></p></div>
);

/** Nothing was made yet: one button. */
const Make = ({ what, onClick, children }: { what: string; onClick: () => void; children?: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-3 py-8"><Button size="lg" onClick={onClick}>{what}</Button>{children}</div>
);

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
    <section className="space-y-3">
      <h2 className="text-xl font-extrabold tracking-tight">{ts.title}</h2>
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
    </section>
  );
};
