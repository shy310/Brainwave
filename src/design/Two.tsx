import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import '@fontsource/karantina/400.css';
import '@fontsource/karantina/700.css';
import '@fontsource-variable/assistant';
import { RichInline } from '@/ui/Rich';
import type { FreeGame } from '@/features/game/shelf';
import type { DesignProps } from './DesignPage';
import { DAILY, SHELVES, forgetting, percents } from './content';
import { Motif } from './Motif';
import { NewWave } from './NewWave';
import './two.css';

/**
 * Design 2, "bold and playful": a wall of posters. Blocks of strong colour that touch each other and the edge of the
 * screen, and letters so large that they are the picture. Every colour is a place: pink is today, red is lectures,
 * green is learning, yellow is games.
 */
const CURVE = forgetting(400, 200);
const Curve = () => <svg className="curve" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d={`${CURVE}V200H0z`} /></svg>;

const Home = ({ w, doc, names, to }: DesignProps) => (
  <div className="wall">
    <Link className="b due pink" to={to('home')}>
      <span className="huge">7</span>
      <span className="what">{w.bring}</span>
      <NewWave />
      <span className="go">{w.go}</span>
    </Link>
    <Link className="b read red" to={to('lecture')}>
      <Curve />
      <h2>{doc.title}</h2>
      <span className="line"><i><b /><b /><b /><b /></i>{w.goOn}</span>
    </Link>
    <Link className="b exam violet" to={to('home')}>
      <span className="huge">5</span><span className="what">{w.until}</span>
    </Link>
    <Link className="b game yellow" to={to('games')}>
      <Motif game="where" /><h2>{names.game('where').name}</h2><span className="what">{w.cities}</span>
    </Link>
    <Link className="b rec ink" to={to('home')}><i aria-hidden="true" /><h2>{w.rec}</h2></Link>
  </div>
);

/** How far down the notes the reader is, 0 to 1. */
const useRead = () => {
  const [read, setRead] = useState(0);
  useEffect(() => {
    const on = () => { const d = document.documentElement; setRead(Math.min(1, window.scrollY / Math.max(1, d.scrollHeight - d.clientHeight))); };
    window.addEventListener('scroll', on, { passive: true }); on();
    return () => window.removeEventListener('scroll', on);
  }, []);
  return read;
};

const Lecture = ({ w, doc, names }: DesignProps) => {
  const { t } = names, { notes } = doc, read = useRead();
  return (
    <article className="doc">
      <header className="red"><Curve /><h1>{doc.title}</h1></header>
      <div className="track" aria-hidden="true">{notes.sections.map((_, i) => <i key={i} style={{ '--p': Math.max(0, Math.min(1, read * notes.sections.length - i)) } as CSSProperties} />)}</div>
      <nav className="tabs"><a aria-current="page" href="#notes">{t.lectures.tabsView.notes}</a><a href="#notes">{w.transcript}</a><a href="#test">{t.lectures.tabsView.quiz} <b>4</b></a><a href="#test">{w.cards} <b>7</b></a></nav>
      <p className="lead" id="notes">{notes.summary}</p>
      {notes.sections.map((s, i) => {
        const p = s.visual?.kind === 'table' ? percents(s.visual.rows) : null;
        return (
          <section key={i}>
            <h2>{s.heading}</h2>
            <div className="text">{s.points.map((x, j) => <p key={j}><RichInline text={x} /></p>)}</div>
            {notes.keyTerms[i] && <aside className={['yellow', 'green', 'pink', 'violet'][i % 4]}><strong>{notes.keyTerms[i].term}</strong><span>{notes.keyTerms[i].definition}</span></aside>}
            {s.visual?.kind === 'flow' && <ol className="grow">{s.visual.items.map((x, j) => <li key={x} style={{ '--i': j } as CSSProperties}>{x}</li>)}</ol>}
            {p && (
              <figure className="bars">
                {p.heads.map((h, j) => (
                  <div key={h}>
                    <h3>{h}</h3>
                    {p.body.map((r, k) => <p key={r.name} className={k ? 'green' : 'grey'} style={{ '--v': `${r.values[j]}%` } as CSSProperties}><b>{r.values[j]}%</b><span>{r.name}</span></p>)}
                  </div>
                ))}
              </figure>
            )}
          </section>
        );
      })}
      <a className="b close violet" id="test" href="#test"><h2>{w.noPeek}</h2><span className="go">{w.ready}</span></a>
    </article>
  );
};

/** The size of a poster on the wall: a few are large, so that the wall has a rhythm. */
const BIG: Partial<Record<FreeGame, string>> = { clock: 'large', line: 'wide', luck: 'tall', lights: 'large', voice: 'wide', moths: 'tall', trip: 'wide', peas: 'tall', when: 'wide' };
const HUE: Partial<Record<FreeGame, string>> = { clock: 'red', line: 'blue', luck: 'pink', story: 'yellow', columns: 'violet', coins: 'green', ten: 'blue', lights: 'violet', voice: 'pink', moon: 'yellow', push: 'green', moths: 'blue', trip: 'red', peas: 'pink', parts: 'yellow', lines: 'green', when: 'pink', price: 'green', fingers: 'blue' };
const Poster = ({ g, size, hue, names, to, note }: Pick<DesignProps, 'names' | 'to'> & { g: FreeGame; size?: string; hue: string; note?: string }) => (
  <li className={size}><Link className={`b poster ${hue}`} to={to('games')}><Motif game={g} /><h3>{names.game(g).name}</h3><span className="what">{note ?? names.game(g).body}</span></Link></li>
);
const Games = ({ w, names, to }: DesignProps) => (
    <div className="games">
      <h1>{w.games}</h1>
      <ul className="posters first">{DAILY.map((g, i) => <Poster key={g} {...{ g, names, to }} size={i ? 'side' : 'large'} hue={['yellow', 'violet', 'red'][i]} note={[w.cities, w.puzzles, w.molecules][i]} />)}</ul>
      {SHELVES.map(({ shelf, games }) => (
        <section key={shelf}>
          <h2>{names.shelf[shelf]}</h2>
          <ul className="posters">{games.filter((g) => !DAILY.includes(g)).map((g) => <Poster key={g} {...{ g, names, to }} size={BIG[g]} hue={HUE[g] ?? 'blue'} />)}</ul>
        </section>
      ))}
    </div>
);

const Two = (p: DesignProps) => {
  const { page, w, names: { t }, to } = p;
  const items = [[t.nav.home, 'home', 'pink'], [t.nav.learn, '', 'green'], [t.nav.lectures, 'lecture', 'red'], [w.games, 'games', 'yellow'], [w.more, '', 'ink']] as const;
  return (
    <div className={`d2 is-${page}`}>
      <nav className="menu" aria-label={t.nav.main}>{items.map(([name, p2, hue]) => <Link key={name} className={hue} to={p2 ? to(p2) : to(page)} aria-current={p2 === page ? 'page' : undefined}>{name}</Link>)}</nav>
      <main key={page}>{page === 'home' ? <Home {...p} /> : page === 'lecture' ? <Lecture {...p} /> : <Games {...p} />}</main>
    </div>
  );
};
export default Two;
