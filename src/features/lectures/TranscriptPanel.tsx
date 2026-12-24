import { Fragment, memo, useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { Copy, Download, Pencil, Play, Search, Star, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { saveFile } from '@/lib/share';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Input, Textarea } from '@/ui/Field';
import { Rich } from '@/ui/Rich';
import type { Segment } from '@shared/lectures';
import { formatTime } from './audio';

/** Case-insensitive matches of `query` in `text`, as [start, end) ranges. */
export const findMatches = (text: string, query: string): [number, number][] => {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [];
  const hay = text.toLocaleLowerCase();
  const out: [number, number][] = [];
  for (let i = hay.indexOf(q); i !== -1; i = hay.indexOf(q, i + q.length)) out.push([i, i + q.length]);
  return out;
};

/** Plain-text transcript for copying; with [m:ss] times for recordings when exporting. */
export const transcriptText = (segments: Segment[], withTimes: boolean) =>
  segments.filter((s) => s.text.trim())
    .map((s) => (withTimes ? `[${formatTime(s.start)}] ${s.text.trim()}` : s.text.trim()))
    .join('\n\n');

const Highlighted = ({ text, ranges, id }: { text: string; ranges: [number, number][]; id?: string }) => {
  let at = 0;
  return (
    <p className="min-w-0 flex-1 whitespace-pre-wrap" dir="auto">
      {ranges.map(([a, b], i) => {
        const before = text.slice(at, a);
        at = b;
        return <Fragment key={i}>{before}<mark id={i ? undefined : id} className="rounded bg-amber-200 px-0.5 text-inherit dark:bg-amber-700/60">{text.slice(a, b)}</mark></Fragment>;
      })}
      {text.slice(at)}
    </p>
  );
};

/** A two-hour lecture has hundreds of paragraphs: the first ones are drawn at once, the rest in the background, in pieces the page can pause. */
const FIRST = 30;
/** The browser skips the layout of paragraphs that are far off the screen. */
const SKIP_FAR = '[content-visibility:auto] [contain-intrinsic-size:auto_6rem]';

interface RowProps {
  s: Segment; timed: boolean; query: string; marked: boolean; onPlay?: (start: number) => void;
  /** The quoted words in this paragraph, if any. */ from?: number; to?: number;
}
const Row = memo(({ s, timed, query, marked, onPlay, from, to }: RowProps) => {
  const t = useT();
  const tt = t.lectures.transcriptTools;
  return (
    <div id={`seg-${s.start}`} className={cn('-mx-2 flex gap-3 rounded-xl px-2 py-1.5', SKIP_FAR, marked && 'bg-accent-300/20 ring-1 ring-inset ring-accent-400/70 dark:bg-accent-500/10')}>
      {timed && onPlay ? (
        <button type="button" onClick={() => onPlay(s.start)} aria-label={tt.playFrom(formatTime(s.start))}
          className="group -my-1 inline-flex h-7 w-16 shrink-0 items-center gap-1 rounded-lg px-1.5 text-xs tabular-nums text-brand-700 hover:bg-brand-500/10 dark:text-brand-300">
          <Play className="size-3 shrink-0" weight="fill" />{formatTime(s.start)}
        </button>
      ) : timed && <span className="w-12 shrink-0 pt-0.5 text-xs tabular-nums text-muted">{formatTime(s.start)}</span>}
      {query ? <Highlighted text={s.text} ranges={findMatches(s.text, query)} />
        : from !== undefined && to !== undefined ? <Highlighted text={s.text} ranges={[[from, to]]} id="said" /> : <Rich text={s.text} className="min-w-0 flex-1" />}
      {marked && <Star className="mt-1 size-4 shrink-0 text-accent-500" weight="fill" role="img" aria-hidden={false} aria-label={t.lectures.marks.badge} />}
    </div>
  );
});
Row.displayName = 'Row';

const EditRow = memo(({ index, start, timed, value, onChange }: { index: number; start: number; timed: boolean; value: string; onChange: (index: number, text: string) => void }) => {
  const tt = useT().lectures.transcriptTools;
  return (
    <div className={cn('-m-1 flex gap-3 p-1', SKIP_FAR)}>
      {timed && <span className="w-12 shrink-0 pt-3 text-xs tabular-nums text-muted">{formatTime(start)}</span>}
      <Textarea aria-label={tt.part(formatTime(start))} dir="auto" rows={Math.min(12, Math.max(3, Math.ceil(value.length / 70)))}
        value={value} onChange={(e) => onChange(index, e.target.value)} />
    </div>
  );
});
EditRow.displayName = 'EditRow';

interface Props {
  segments: Segment[];
  /** Recordings show times; pasted text doesn't. */
  timed: boolean;
  fileName: string;
  onSave: (segments: Segment[]) => Promise<void>;
  /** Play the kept recording from this time; when set, each time is a play button. */
  onPlay?: (start: number) => void;
  /** Which segments were marked as important while recording. */
  marked?: boolean[];
  /** Words a video or podcast quoted, to show in place (`#said`). */
  said?: { start: number; from: number; to: number } | null;
}

/** The transcript with search, copy, export and editing. */
export const TranscriptPanel = ({ segments, timed, fileName, onSave, onPlay, marked, said }: Props) => {
  const t = useT();
  const tt = t.lectures.transcriptTools;
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);

  const visible = useMemo(() => segments.filter((s) => s.text.trim()), [segments]);
  // The box shows each letter at once; the paragraphs follow when there is time.
  const wanted = useDeferredValue(query).trim();
  const matching = useMemo(() => (wanted ? visible.filter((s) => findMatches(s.text, wanted).length) : visible), [visible, wanted]);
  const count = useMemo(() => visible.reduce((n, s) => n + findMatches(s.text, wanted).length, 0), [visible, wanted]);
  const markedStarts = useMemo(() => new Set(segments.filter((_, i) => marked?.[i]).map((s) => s.start)), [segments, marked]);
  const length = useDeferredValue(Infinity, FIRST);
  const editLength = useDeferredValue(draft ? Infinity : FIRST);
  const edit = useCallback((index: number, text: string) => setDraft((d) => d!.map((x, j) => (j === index ? text : x))), []);
  // The page makes a new function each time it draws; the paragraphs don't need to be drawn again for that.
  const latestPlay = useRef(onPlay);
  latestPlay.current = onPlay;
  const play = useCallback((start: number) => latestPlay.current?.(start), []);

  const copy = async () => {
    await navigator.clipboard.writeText(transcriptText(visible, false)).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => void saveFile(`${fileName}.txt`, new Blob([transcriptText(visible, timed)], { type: 'text/plain;charset=utf-8' }));

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await onSave(visible.map((s, i) => ({ start: s.start, text: draft[i].trim() })).filter((s) => s.text));
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  if (draft) {
    return (
      <Card className="space-y-4 p-6">
        <p className="text-sm text-muted">{tt.editHint}</p>
        {visible.slice(0, editLength).map((s, i) => <EditRow key={i} index={i} start={s.start} timed={timed} value={draft[i]} onChange={edit} />)}
        <div className="flex flex-wrap gap-2">
          <Button loading={saving} onClick={() => void save()}>{tt.saveEdits}</Button>
          <Button variant="secondary" onClick={() => setDraft(null)} disabled={saving}>{tt.cancel}</Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="space-y-4 p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <Input type="search" aria-label={tt.search} placeholder={tt.search} value={query} onChange={(e) => setQuery(e.target.value)} className="text-ellipsis ps-9 pe-10 [&::-webkit-search-cancel-button]:appearance-none" dir="auto" />
          {query && (
            <button type="button" aria-label={tt.clear} onClick={() => setQuery('')}
              className="absolute end-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-surface-2">
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon={<Copy className="size-4" />} onClick={() => void copy()}>{copied ? t.lectures.copied : t.lectures.copy}</Button>
          <Button variant="secondary" size="sm" icon={<Download className="size-4" />} onClick={download}>{t.lectures.download}</Button>
          <Button variant="secondary" size="sm" icon={<Pencil className="size-4" />} onClick={() => setDraft(visible.map((s) => s.text))}>{tt.edit}</Button>
        </div>
      </div>
      {wanted && <p className="text-sm text-muted" aria-live="polite">{count ? tt.matches(count) : tt.noMatches}</p>}
      {onPlay && <p className="text-xs text-muted">{tt.tapToPlay}</p>}
      <div className="space-y-2">
        {matching.slice(0, length).map((s) => (
          <Row key={s.start} s={s} timed={timed} query={wanted} marked={markedStarts.has(s.start)} onPlay={onPlay ? play : undefined}
            from={said?.start === s.start ? said.from : undefined} to={said?.start === s.start ? said.to : undefined} />
        ))}
      </div>
    </Card>
  );
};
