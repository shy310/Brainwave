import { Link } from 'react-router';
import { useT } from '@/i18n';
import type { FreeGame } from '../shelf';
import { Scene } from './Scenes';

/** A few games as their drawings, with their names. */
export default function Four({ games }: { games: FreeGame[] }) {
  const t = useT();
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {games.map((g) => (
        <li key={g}>
          <Link to={`/play/${g}`} className="group block">
            <span className="block aspect-[4/3] overflow-hidden rounded-xl"><Scene game={g} /></span>
            <span className="mt-1.5 block font-bold leading-snug group-hover:text-link">{t.game[g].name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
