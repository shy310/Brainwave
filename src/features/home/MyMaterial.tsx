import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import type { LectureSummary } from '@/features/lectures/repo';
import { folderRepo, type Folder } from '@/features/lectures/folders';
import { folderTone } from '@/features/lectures/LectureThumb';
import { LectureRow, useKnown } from '@/features/lectures/LectureRow';

const MOST = 6, EACH = 3;

/** What the student has, by subject (their folders), the newest first. */
export const MyMaterial = ({ lectures }: { lectures: LectureSummary[] }) => {
  const { t } = useI18n(), tl = t.lectures.library, known = useKnown();
  const [folders, setFolders] = useState<Folder[]>([]);
  useEffect(() => { folderRepo.list().then(setFolders).catch(() => {}); }, []);
  const groups = useMemo(() => {
    const out: { id: string | null; name: string; items: LectureSummary[] }[] = [];
    let n = 0;
    for (const l of lectures) {
      if (n >= MOST) break;
      const f = folders.find((x) => x.id === l.folder_id), id = f?.id ?? null;
      let g = out.find((x) => x.id === id); if (!g) { g = { id, name: f?.name ?? tl.unfiled, items: [] }; out.push(g); }
      if (folders.length && g.items.length >= EACH) continue;
      g.items.push(l); n++;
    }
    return out;
  }, [lectures, folders, tl]);
  return (
    <section aria-labelledby="recent-title" className="min-w-0">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="recent-title" className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.home.recent}</h2>
        {lectures.length > 0 && <Link to="/lectures" className="py-1.5 text-[15px] font-semibold text-link hover:underline">{t.home.seeAll}</Link>}
      </div>
      {!lectures.length && (
        <div className="border-t-[1.5px] border-line pt-4">
          <p className="font-semibold">{t.home.noRecent}</p>
          <p className="mt-0.5 text-muted">{t.home.noRecentBody}</p>
        </div>
      )}
      <div className="space-y-4">
        {groups.map((g) => (
          <div key={g.id ?? 'none'}>
            {folders.length > 0 && <h3 className="flex items-center gap-2 pb-0.5 text-[15px] font-bold" dir="auto"><i aria-hidden="true" className="h-4 w-[5px] rounded-[3px]" style={{ background: folderTone(folders, g.id)[0] }} />{g.name}</h3>}
            <ul className="border-t-[1.5px] border-line">
              {g.items.map((l) => <li key={l.id} className="border-b-[1.5px] border-line"><LectureRow lecture={l} tone={folderTone(folders, g.id)} known={known.get(l.id)} /></li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};
