import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import '@fontsource-variable/frank-ruhl-libre';
import '@fontsource-variable/assistant';
import { RichInline } from '@/ui/Rich';
import type { DesignProps } from './DesignPage';
import { DAILY, SHELVES, percents } from './content';
import { Motif } from './Motif';
import { NewWave } from './NewWave';
import './one.css';

/**
 * Design 1, "clean and calm": the app as a well-set book. No boxes and no icons, only words, a wide margin, and one
 * yellow marker that shows what matters now.
 */
const Mark = ({ children }: { children: ReactNode }) => <mark>{children}</mark>;

/** Two ways to study, five minutes and a week later: the lines cross, and that is the lesson. */
const Slope = ({ rows }: { rows: string[][] }) => {
  const p = percents(rows);
  if (!p) return null;
  const all = p.body.flatMap((r) => r.values), min = Math.min(...all), max = Math.max(...all);
  const y = (v: number) => 190 - ((v - min) / (max - min || 1)) * 180;
  return (
    <div className="slope">
      <div className="heads"><span>{p.heads[0]}</span><span>{p.heads[1]}</span></div>
      <div className="plot">
        <svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
          {p.body.map((r, i) => <path key={i} className={i ? 'up' : 'down'} pathLength={1} vectorEffect="non-scaling-stroke" d={`M0 ${y(r.values[0])}L400 ${y(r.values[1])}`} />)}
        </svg>
        {p.body.map((r, i) => r.values.map((v, j) => <b key={`${i}${j}`} className={`${j ? 'to' : 'from'} ${i ? 'up' : 'down'}`} style={{ top: `${y(v) / 2}%` }}>{v}%</b>))}
      </div>
      <ul>{p.body.map((r, i) => <li key={i} className={i ? 'up' : 'down'}>{r.name}</li>)}</ul>
    </div>
  );
};

const Home = ({ w, doc, names, to }: DesignProps) => (
  <>
    <header className="say">
      <h1>{w.hi} <Mark>{w.s1}</Mark>{w.s2}{w.s3}{w.s4}</h1>
      <p><Link className="act" to={to('home')}>{w.start}</Link> <span className="note">{w.about}</span></p>
    </header>
    <section className="rows">
      <h2>{w.left}</h2>
      <ul>
        <li><Link to={to('lecture')}><strong>{doc.title}</strong><span>{w.at} “{doc.notes.sections[2].heading}”</span></Link></li>
        {w.others.map((o, i) => <li key={o}><Link to={to('lecture')}><strong>{o}</strong><span>{w.folders[i + 1]}</span></Link></li>)}
      </ul>
    </section>
    <section className="rows small">
      <h2>{w.today}</h2>
      <ul>{DAILY.map((g, i) => <li key={g}><Link to={to('games')}><strong>{names.game(g).name}</strong><span>{[w.cities, w.puzzles, w.molecules][i]}</span></Link></li>)}</ul>
    </section>
    <footer className="fin"><NewWave eyes="proud" /><p>{w.done}</p></footer>
  </>
);

const Lecture = ({ w, doc, names }: DesignProps) => {
  const { t } = names;
  const { notes } = doc;
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const seen = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('seen'); setAt(Number((e.target as HTMLElement).dataset.i));
    }), { rootMargin: '-15% 0px -55% 0px' });
    root.current?.querySelectorAll('section[data-i]').forEach((s) => seen.observe(s));
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={root} className="doc">
      <header className="top">
        <p className="note">{w.folders[0]} · {w.talk}</p>
        <h1>{doc.title}</h1>
        <nav className="views"><a aria-current="page" href="#notes">{t.lectures.tabsView.notes}</a><a href="#notes">{w.transcript}</a><a href="#test">{t.lectures.tabsView.quiz}</a><a href="#test">{w.cards}</a></nav>
      </header>
      <nav className="toc" aria-label={w.sections}>
        <div>{notes.sections.map((s, i) => <a key={i} href={`#s${i}`} aria-current={i === at ? 'location' : undefined}>{s.heading}</a>)}</div>
      </nav>
      <p className="lead" id="notes"><RichInline text={notes.summary} /></p>
      {notes.sections.map((s, i) => (
        <section key={i} id={`s${i}`} data-i={i}>
          <div className="text">
            <h2>{s.heading}</h2>
            {s.points.map((p, j) => <p key={j}><RichInline text={p} /></p>)}
            {s.visual?.kind === 'flow' && <ol className="steps">{s.visual.items.map((x) => <li key={x}>{x}</li>)}</ol>}
            {s.visual?.kind === 'table' && <figure><figcaption>{s.visual.title}</figcaption><Slope rows={s.visual.rows} /></figure>}
          </div>
          {notes.keyTerms[i] && <aside><Mark>{notes.keyTerms[i].term}</Mark> {notes.keyTerms[i].definition}</aside>}
        </section>
      ))}
      <section className="close" id="test"><h2>{w.closeBook}</h2><p><a className="act" href="#test">{w.four}</a></p></section>
    </div>
  );
};

const Games = ({ w, names, to }: DesignProps) => (
  <>
    <header className="top"><h1>{w.games}</h1><p className="lead">{w.gamesLead}</p></header>
    <section className="daily">
      {DAILY.map((g, i) => <Link key={g} to={to('games')}><Motif game={g} /><strong>{names.game(g).name}</strong><span>{[w.cities, w.puzzles, w.molecules][i]}</span></Link>)}
    </section>
    {SHELVES.map(({ shelf, games }) => (
      <section key={shelf} className="index">
        <h2>{names.shelf[shelf]}</h2>
        <ul>{games.filter((g) => !DAILY.includes(g)).map((g) => <li key={g}><Link to={to('games')}><strong>{names.game(g).name}</strong><span>{names.game(g).body}</span></Link></li>)}</ul>
      </section>
    ))}
  </>
);

const One = (p: DesignProps) => {
  const { page, w, names: { t }, to } = p;
  const items = [[t.nav.home, 'home'], [t.nav.learn, ''], [t.nav.lectures, 'lecture'], [w.games, 'games'], [w.more, '']] as const;
  return (
    <div className={`d1 is-${page}`}>
      <div className="brand"><Link to={to('home')}>BrainWave</Link><Link className="new" to={to('home')}>{w.add}</Link></div>
      <nav className="menu" aria-label={t.nav.main}>{items.map(([name, p2]) => <Link key={name} to={p2 ? to(p2) : to(page)} aria-current={p2 === page ? 'page' : undefined}>{name}</Link>)}</nav>
      <main key={page}>{page === 'home' ? <Home {...p} /> : page === 'lecture' ? <Lecture {...p} /> : <Games {...p} />}</main>
    </div>
  );
};
export default One;
