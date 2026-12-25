import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { CalendarDays, Gamepad2, House, Library, Target } from '@/ui/icons';
import type { DesignProps } from '../DesignPage';
import { TEXTS, type Texts } from './texts';
import { WaveMenu } from './WaveMenu';
import Home from './Home';
import Lecture from './Lecture';
import Quiz from './Quiz';
import WaveTest from './WaveTest';
import './five.css';

// The page comes first; Wave comes after it, as his own small download.
const WaveLayer = lazy(() => import('@/wave/WaveLayer'));
export interface Page { x: Texts; doc: DesignProps['doc']; lang: DesignProps['lang']; names: DesignProps['names'] }
/** A study app in Wave's colours, with one living Wave over every page (`src/wave`). */
const Five = ({ lang, doc, names }: DesignProps) => {
  const { page = 'home' } = useParams(), x = TEXTS[lang], [small, setSmall] = useState(() => matchMedia('(max-width: 700px)').matches), [slow, setSlow] = useState(false);
  useEffect(() => { const m = matchMedia('(max-width: 700px)'), f = () => setSmall(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  const props: Page = { x, doc, lang, names }, at = (['home', 'lecture', 'quiz', 'wave'] as const).find((p) => p === page) ?? 'home';
  const icons = [House, Library, Target, CalendarDays, Gamepad2];
  return (
    <div className={`five at-${at}`}>
      {at !== 'quiz' && (
        <nav className="rail" aria-label={x.nav[0]}>
          <Link to="/design/5/home" className="name"><svg viewBox="-58 -128 122 136" aria-hidden="true"><path fill="#003ef0" d="M0 0C-28 0-50-22-50-50-50-82-17-106 13-113.500 23-116 30-119 35-118.400 38.500-117.600 38-113.500 35-110.500 28-104 25-98 30.500-93 39-86 50-73 50-49 50-21 27 0 0 0Z" /><path fill="#007efd" d="M-49-38C-34-10 30-14 49-62 47-78 38-86 30.500-93 25-98 28-104 35-110.500 38-113.500 38.500-117.600 35-118.400 30-119 23-116 13-113.500-17-106-50-82-50-50-50-46-50-42-49-38Z" /><path fill="#febf46" d="M50-113 62-101 50-89 38-101Z" stroke="#febf46" strokeWidth="5" strokeLinejoin="round" /></svg><b>BrainWave</b></Link>
          <ul>{x.nav.map((name, i) => { const Icon = icons[i], on = i === 0 && at === 'home' || i === 1 && at === 'lecture'; return <li key={name}><Link to={i === 1 ? '/design/5/lecture' : i === 2 ? '/design/5/quiz' : '/design/5/home'} aria-current={on ? 'page' : undefined}><Icon weight={on ? 'fill' : 'bold'} aria-hidden="true" /><span>{name}</span></Link></li>; })}</ul>
          <WaveMenu x={x} />
        </nav>
      )}
      {at === 'home' ? <Home {...props} /> : at === 'lecture' ? <Lecture {...props} /> : at === 'quiz' ? <Quiz {...props} /> : <WaveTest {...props} slow={slow} setSlow={setSlow} />}
      <Suspense fallback={null}><WaveLayer key={at === 'quiz' ? 'q' : 'p'} size={small ? 0.66 : at === 'wave' ? 1.05 : 0.8} speed={slow ? 0.25 : 1} /></Suspense>
    </div>
  );
};
export default Five;
