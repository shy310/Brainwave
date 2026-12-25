import { Link } from 'react-router';
import type { Lang } from './content';

const TEXT = {
  en: { title: 'The designs', five: ['The study app in Wave’s colours', 'Material goes in, notes, cards and quizzes come out. Wave is the only character, and he lives here.'], list: [['Clean and calm', 'The app as a well-set book.'], ['Bold and playful', 'A wall of posters.'], ['Smooth, like an Apple app', 'A shelf of books and a pile of cards.']] },
  he: { title: 'העיצובים', five: ['אפליקציית הלמידה בצבעים של Wave', 'חומר נכנס, ויוצאים סיכומים, כרטיסיות ובחנים. Wave הוא הדמות היחידה, והוא חי כאן.'], list: [['נקי ורגוע', 'האפליקציה כמו ספר ערוך היטב.'], ['נועז ושובב', 'קיר של פוסטרים.'], ['חלק, כמו אפליקציה של Apple', 'מדף של ספרים וערימה של כרטיסיות.']] },
};
/** The way in: the newest design first. */
const Start = ({ lang }: { lang: Lang }) => {
  const t = TEXT[lang];
  return <main className="design-start"><h1>{t.title}</h1><ol>{[[5, ...t.five] as const, ...t.list.map(([name, body], i) => [i + 1, name, body] as const)].map(([n, name, body]) => <li key={n}><Link to={`/design/${n}/home`}><b>{n}</b><span><strong>{name}</strong>{body}</span></Link></li>)}</ol></main>;
};
export default Start;
