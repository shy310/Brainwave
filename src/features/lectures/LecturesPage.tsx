import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight, BookOpenCheck, Gamepad2, Folder as FolderIcon, FolderInput, FolderPlus, MoreHorizontal, Pencil, Star, StarOff, Check, Plus, Search, Trash2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { ExampleLectureButton } from '@/features/lectures/ExampleLecture';
import { cn } from '@/lib/cn';
import { ToolHero, heroAction } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { folderTone } from './LectureThumb';
import { LectureCard, useKnown } from './LectureRow';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Input, Select } from '@/ui/Field';
import { linkButton } from '@/ui/linkButton';
import { lectureTitle } from './title';
import { storage } from '@/lib/storage';
import { lectureRepo, type LectureSummary } from './repo';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { arrangeLectures, folderRepo, type Folder, type SortKey } from './folders';
import { useDragReorder } from './useDragReorder';
import { UpNextBanner } from '@/features/schedule/UpNext';
import { EmptyState } from '@/ui/EmptyState';
import { ContextMenu, useContextTriggers, type ContextMenuState } from '@/ui/ContextMenu';
import { Sheet } from '@/ui/Sheet';
import { ListSection } from '@/ui/List';
import { askConfirm } from '@/ui/Confirm';

const VIEW_KEY = 'bw.lectures.view';

/** A folder, as a pill in a row. The chosen one is filled. */
const chip = (active: boolean) => cn('press inline-flex min-h-11 max-w-full shrink-0 items-center gap-2 rounded-full px-3 font-semibold sm:px-4', active ? 'bg-fg text-bg' : 'bg-surface-2 hover:bg-line');
const Count = ({ n }: { n: number }) => <span className="text-sm font-medium tabular-nums">{n}</span>;

export default function LecturesPage() {
  const { t, locale } = useI18n();
  const tl = t.lectures.library;
  const [items, setItems] = useState<LectureSummary[] | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const saved = (() => { try { return JSON.parse(storage.get(VIEW_KEY) ?? '{}') as { sort?: SortKey; folder?: string }; } catch { return {}; } })();
  const [sort, setSort] = useState<SortKey>(saved.sort ?? 'newest');
  const [folder, setFolder] = useState<string>(saved.folder ?? 'all');
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState('');
  const navigate = useNavigate();
  const [menu, setMenu] = useState<ContextMenuState | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const triggers = useContextTriggers();
  // The lecture being renamed or moved from the menu.
  const [editing, setEditing] = useState<{ lecture: LectureSummary; mode: 'rename' | 'move' } | null>(null);
  const [lectureName, setLectureName] = useState('');

  const { failed, fail, attempt, retry } = useFailed({ fresh: true });
  useEffect(() => {
    Promise.all([lectureRepo.list(), folderRepo.list()])
      .then(([l, f]) => { setItems(l); setFolders(f); })
      .catch(fail);
  }, [attempt, fail]);

  const known = useKnown();

  useEffect(() => { storage.set(VIEW_KEY, JSON.stringify({ sort, folder })); }, [sort, folder]);
  // A remembered folder that no longer exists falls back to All.
  const current = folders.find((f) => f.id === folder);
  const hasFavorites = Boolean(items?.some((l) => l.favorite));
  const activeFolder = folder === 'all' || folder === 'none' || current || (folder === 'favorites' && hasFavorites) ? folder : 'all';

  const untitled = (l: LectureSummary) => lectureTitle(l, t.lectures.untitled, locale);
  const shown = useMemo(() => (items ? arrangeLectures(items, { query, folder: activeFolder, sort, untitled, locale }) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, query, activeFolder, sort, locale]);
  const count = (id: string | 'none') => items?.filter((l) => (id === 'none' ? !l.folder_id : l.folder_id === id)).length ?? 0;

  const createFolder = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const f = await folderRepo.create(name, folders.length);
      setFolders((all) => [...all, f]);
      setFolder(f.id);
      setCreating(false);
      setName('');
    } catch (err) { console.error(err); setError(true); }
  };

  const renameFolder = async (e: FormEvent) => {
    e.preventDefault();
    if (!current || !name.trim()) return;
    await folderRepo.rename(current.id, name).catch(() => setError(true));
    setFolders((all) => all.map((f) => (f.id === current.id ? { ...f, name: name.trim() } : f)));
    setRenaming(false);
  };

  const move = async (delta: -1 | 1) => {
    if (!current) return;
    const i = folders.indexOf(current), j = i + delta;
    if (j < 0 || j >= folders.length) return;
    const next = [...folders];
    [next[i], next[j]] = [next[j], next[i]];
    setFolders(next.map((f, position) => ({ ...f, position })));
    await folderRepo.reorder(next.map((f) => f.id)).catch(() => setError(true));
  };

  const removeFolder = async () => {
    if (!current || !(await askConfirm({ message: tl.confirmRemove(current.name), action: 'delete' }))) return;
    await folderRepo.remove(current.id).catch(() => setError(true));
    setFolders((all) => all.filter((f) => f.id !== current.id));
    setItems((all) => all?.map((l) => (l.folder_id === current.id ? { ...l, folder_id: null } : l)) ?? null);
    setFolder('all');
  };

  // Drag folders to reorder them (mouse, or long-press on touch); the arrow buttons do the same from the keyboard.
  const drag = useDragReorder(folders.map((f) => f.id), (ids) => {
    const next = ids.map((id, position) => ({ ...folders.find((f) => f.id === id)!, position }));
    setFolders(next);
    void folderRepo.reorder(ids).catch(() => setError(true));
  });
  const shownFolders = drag.order.map((id) => folders.find((f) => f.id === id)).filter((f): f is Folder => !!f);

  const hasAny = Boolean(items?.length);

  const patchLecture = async (id: string, patch: Partial<LectureSummary>) => {
    setItems((all) => all?.map((l) => (l.id === id ? { ...l, ...patch } : l)) ?? null);
    await lectureRepo.update(id, patch).catch((err) => { console.error(err); setError(true); });
  };
  const deleteLecture = async (l: LectureSummary) => {
    if (!(await askConfirm({ message: t.lectures.confirmDelete, action: 'delete' }))) return;
    setItems((all) => all?.filter((x) => x.id !== l.id) ?? null);
    await lectureRepo.remove(l.id).catch((err) => { console.error(err); setError(true); });
  };
  const saveLectureName = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !lectureName.trim()) return;
    await patchLecture(editing.lecture.id, { title: lectureName.trim() });
    setEditing(null);
  };
  const openMenu = (l: LectureSummary) => (x: number, y: number, above?: number) => setMenu({
    x, y, above, label: tl.options(untitled(l)),
    items: [
      { label: tl.open, icon: <ArrowRight className="rtl:rotate-180" />, onSelect: () => navigate(`/lectures/${l.id}`) },
      { label: tl.renameLecture, icon: <Pencil />, onSelect: () => { setLectureName(l.title); setEditing({ lecture: l, mode: 'rename' }); } },
      l.favorite
        ? { label: tl.unfavorite, icon: <StarOff />, onSelect: () => void patchLecture(l.id, { favorite: false }) }
        : { label: tl.favorite, icon: <Star />, onSelect: () => void patchLecture(l.id, { favorite: true }) },
      ...(folders.length ? [{ label: tl.moveLecture, icon: <FolderInput />, onSelect: () => setEditing({ lecture: l, mode: 'move' }) }] : []),
      { label: tl.deleteLecture, icon: <Trash2 />, danger: true, onSelect: () => void deleteLecture(l) },
    ],
  });

  return (
    <div className="space-y-6">
      <ToolHero tool="lectures" title={t.lectures.title} subtitle={t.lectures.subtitle} actions={(
        <>
          {/* Without lectures the same button is in the empty state below. */}
          {items?.length !== 0 && <Link to="/lectures/new" className={heroAction('lectures')}>
            <Plus className="size-4" aria-hidden="true" />{t.lectures.newLecture}
          </Link>}
          <Link to="/search" aria-label={t.search.open} title={t.search.open} className={heroAction('lectures', 'pale')}>
            <Search className="size-4" aria-hidden="true" /><span className="max-sm:sr-only">{t.home.quick.search}</span>
          </Link>
        </>
      )} />

      <UpNextBanner />

      {error && <Alert tone="error">{t.auth.errors.generic}</Alert>}
      {!items && (failed ? <NoConnection onRetry={retry} /> : <Loading label={t.common.loading} />)}

      {items?.length === 0 && (
        <EmptyState title={t.lectures.empty} body={<>{t.lectures.emptyBody} {t.lectures.example.body}</>} action={(
          <div className="flex flex-wrap gap-3">
            <Link to="/lectures/new" className={cn(linkButton, 'bg-brand-600 text-white hover:bg-brand-700')}><Plus className="size-5" aria-hidden="true" />{t.lectures.newLecture}</Link>
            <ExampleLectureButton />
          </div>
        )} />
      )}

      {hasAny && (
        <div className="space-y-6">
          <nav aria-label={tl.folders} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <button type="button" className={chip(activeFolder === 'all')} aria-pressed={activeFolder === 'all'} onClick={() => setFolder('all')}>{tl.all}<Count n={items!.length} /></button>
            {hasFavorites && (
              <button type="button" className={chip(activeFolder === 'favorites')} aria-pressed={activeFolder === 'favorites'} onClick={() => setFolder('favorites')}>
                <Star className="size-4 shrink-0" aria-hidden="true" />{tl.favorites}<Count n={items!.filter((l) => l.favorite).length} />
              </button>
            )}
            {shownFolders.map((f) => (
              <button key={f.id} type="button" {...drag.itemProps(f.id)}
                className={cn(chip(activeFolder === f.id), 'touch-pan-x select-none', drag.dragging === f.id && 'cursor-grabbing ring-2 ring-brand-400')}
                aria-pressed={activeFolder === f.id} onClick={() => { setFolder(f.id); setRenaming(false); }}>
                <i aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: folderTone(folders, f.id)[0] }} /><span className="max-w-[12rem] line-clamp-2 [overflow-wrap:anywhere]" dir="auto" title={f.name}>{f.name}</span><Count n={count(f.id)} />
              </button>
            ))}
            {folders.length > 0 && count('none') > 0 && (
              <button type="button" className={chip(activeFolder === 'none')} aria-pressed={activeFolder === 'none'} onClick={() => setFolder('none')}>{tl.unfiled}<Count n={count('none')} /></button>
            )}
            {!creating && (
              <button type="button" className={cn(chip(false), 'text-link')} onClick={() => { setCreating(true); setName(''); }}><FolderPlus className="size-5" aria-hidden="true" />{tl.newFolder}</button>
            )}
          </nav>

          <div className="min-w-0 space-y-4">
          <div className="flex gap-2 big:flex-col">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-muted big:start-2 big:size-4" aria-hidden="true" />
              <Input type="search" aria-label={tl.search} placeholder={t.search.title} value={query} onChange={(e) => setQuery(e.target.value)} className="ps-8 big:ps-6 big:pe-2" dir="auto" />
            </div>
            <Select aria-label={tl.sort} value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="max-w-[10.25rem] shrink-0 max-[22.4375rem]:max-w-36 big:max-w-none! sm:max-w-48">
              {(['newest', 'oldest', 'title'] as const).map((s) => <option key={s} value={s}>{tl.sorts[s]}</option>)}
            </Select>
          </div>

          {creating && (
            <form onSubmit={createFolder} className="flex gap-2 big:flex-wrap">
              <Input aria-label={tl.folderName} placeholder={tl.folderName} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} autoFocus dir="auto" />
              <Button type="submit">{tl.create}</Button>
              <Button variant="secondary" onClick={() => setCreating(false)}>{t.common.cancel}</Button>
            </form>
          )}

          {current && !creating && (
            renaming ? (
              <form onSubmit={renameFolder} className="flex gap-2">
                <Input aria-label={tl.folderName} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} autoFocus dir="auto" />
                <Button type="submit">{t.common.save}</Button>
                <Button variant="secondary" onClick={() => setRenaming(false)}>{t.common.cancel}</Button>
              </form>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" icon={<Pencil className="size-4" />} onClick={() => { setName(current.name); setRenaming(true); }}>{tl.rename}</Button>
                <Button variant="ghost" size="sm" aria-label={tl.moveEarlier} disabled={folders.indexOf(current) === 0} onClick={() => void move(-1)}>
                  <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
                <Button variant="ghost" size="sm" aria-label={tl.moveLater} disabled={folders.indexOf(current) === folders.length - 1} onClick={() => void move(1)}>
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
                <Button variant="ghost" size="sm" icon={<Trash2 className="size-4" />} onClick={() => void removeFolder()}>{tl.remove}</Button>
              </div>
            )
          )}

          {activeFolder !== 'none' && activeFolder !== 'favorites' && (activeFolder === 'all' ? items!.length : count(activeFolder)) > 0 && (
            <div className="flex flex-wrap gap-2">
              <Link to={`/lectures/study?folder=${activeFolder}`} className={cn(linkButton, 'flex-auto bg-surface-2 hover:bg-line max-sm:px-3 max-sm:text-[0.9375rem] sm:flex-none')}>
                <BookOpenCheck className="size-5 shrink-0" aria-hidden="true" />{activeFolder === 'all' ? t.lectures.study.studyAll : t.lectures.study.studyFolder}
              </Link>
              <Link to={`/play?folder=${activeFolder}`} className={cn(linkButton, 'flex-auto bg-surface-2 hover:bg-line max-sm:px-3 max-sm:text-[0.9375rem] sm:flex-none')}>
                <Gamepad2 className="size-5 shrink-0" aria-hidden="true" />{t.game.play}
              </Link>
            </div>
          )}

          {shown.length === 0 && (
            <EmptyState body={query.trim() ? tl.noResults(query.trim()) : tl.emptyFolder}
              action={query.trim() ? <Link to={`/search?q=${encodeURIComponent(query.trim())}`} className="inline-flex min-h-10 items-center gap-2 font-semibold text-link hover:underline"><Search className="size-5" aria-hidden="true" />{t.search.open}</Link> : undefined} />
          )}

          {shown.length > 0 && (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-6 max-[21.1875rem]:grid-cols-1 sm:grid-cols-3 sm:gap-x-4 xl:grid-cols-4">
              {shown.map((l) => (
                // Right-click, long-press or the ⋯ button for Rename, Favorite, Move and Delete.
                <li key={l.id} className="relative min-w-0 select-none [-webkit-touch-callout:none]" {...triggers(openMenu(l))}>
                  <LectureCard lecture={l} tone={folderTone(folders, l.folder_id)} known={known.get(l.id)} folder={activeFolder === 'all' ? folders.find((f) => f.id === l.folder_id)?.name : undefined} />
                  <button type="button" aria-label={tl.options(untitled(l))} aria-haspopup="menu"
                    onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); openMenu(l)(document.documentElement.dir === 'rtl' ? r.right : r.left, r.bottom + 4, r.top - 4); }}
                    className="absolute end-2 top-2 flex size-11 items-center justify-center rounded-full bg-white text-brand-950 hover:bg-brand-100">
                    <MoreHorizontal className="size-6" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          </div>

          <ContextMenu menu={menu} onClose={closeMenu} />

          <Sheet open={editing?.mode === 'rename'} onClose={() => setEditing(null)} title={tl.renameLecture}
            footer={<Button block size="lg" onClick={(e) => void saveLectureName(e)} disabled={!lectureName.trim()}>{t.common.save}</Button>}>
            <form onSubmit={saveLectureName}>
              <Input aria-label={tl.renameLecture} value={lectureName} maxLength={200} onChange={(e) => setLectureName(e.target.value)} autoFocus dir="auto" />
            </form>
          </Sheet>

          <Sheet open={editing?.mode === 'move'} onClose={() => setEditing(null)} title={tl.moveLecture}>
            <div role="radiogroup" aria-label={tl.moveLecture}>
              <ListSection>
                {[{ id: '', name: tl.noFolder }, ...folders].map((f) => {
                  const on = (editing?.lecture.folder_id ?? '') === f.id;
                  return (
                    <button key={f.id || 'none'} type="button" role="radio" aria-checked={on}
                      onClick={() => { if (editing) void patchLecture(editing.lecture.id, { folder_id: f.id || null }); setEditing(null); }}
                      className="flex min-h-14 w-full items-center gap-3 text-start hover:text-link">
                      <FolderIcon className="size-5 shrink-0 text-muted" aria-hidden="true" />
                      <span className="min-w-0 flex-1 line-clamp-2 [overflow-wrap:anywhere] font-medium" dir="auto">{f.name}</span>
                      {on && <Check className="size-5 shrink-0 text-link" aria-hidden="true" />}
                    </button>
                  );
                })}
              </ListSection>
            </div>
          </Sheet>
        </div>
      )}
    </div>
  );
}
