import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import type { LectureSummary } from '@/features/lectures/repo';
import { folderRepo, type Folder } from '@/features/lectures/folders';
import { folderTone } from '@/features/lectures/LectureThumb';
import { LectureCard, useKnown } from '@/features/lectures/LectureRow';

const MOST = 4;

/** What the student has, the newest first, as covers in the colour of their subject. */
export const MyMaterial = ({ lectures }: { lectures: LectureSummary[] }) => {
  const { t } = useI18n(), known = useKnown();
  const [folders, setFolders] = useState<Folder[]>([]);
  useEffect(() => { folderRepo.list().then(setFolders).catch(() => {}); }, []);
  return (
    <section aria-labelledby="recent-title" className="min-w-0">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="recent-title" className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.home.recent}</h2>
        {lectures.length > 0 && <Link to="/lectures" className="py-1.5 text-[0.9375rem] font-semibold text-link hover:underline">{t.home.seeAll}</Link>}
      </div>
      {!lectures.length && (
        <div className="rounded-[1.25rem] bg-surface-2 p-5">
          <p className="font-semibold">{t.home.noRecent}</p>
          <p className="mt-0.5 text-fg/80">{t.home.noRecentBody}</p>
        </div>
      )}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 max-[21.1875rem]:grid-cols-1 sm:gap-x-5 lg:grid-cols-4">
        {lectures.slice(0, MOST).map((l) => <li key={l.id} className="min-w-0"><LectureCard lecture={l} tone={folderTone(folders, l.folder_id)} known={known.get(l.id)} folder={folders.find((f) => f.id === l.folder_id)?.name} /></li>)}
      </ul>
    </section>
  );
};
