import { useState } from 'react';
import type { Texts } from './texts';

export interface Card { front: string; back: string; from: string }
/** The pile of cards. Turn one, say if you knew it, and the next one comes up. */
export const Cards = ({ x, cards, onNext }: { x: Texts; cards: Card[]; onNext?: (left: number) => void }) => {
  const [at, setAt] = useState(0), [turned, setTurned] = useState(false), left = cards.length - at, card = cards[at];
  const next = () => { setTurned(false); setAt(at + 1); onNext?.(cards.length - at - 1); };
  if (!card) return <div className="cards over"><p><b>{x.cardsDone}</b>{x.cardsDoneB}</p><button type="button" className="btn soft" onClick={() => { setAt(0); onNext?.(cards.length); }}>{x.once}</button></div>;
  return (
    <div className="cards" data-left={Math.min(left, 3)}>
      <div className="pile"><div className="card" key={at}>
        <p className="top"><span>{card.from}</span><span>{x.minutes}</span></p>
        <p className="front">{card.front}</p>
        {turned && <p className="back">{card.back}</p>}
        <div className="do">{turned ? <><button type="button" className="btn ghost" onClick={next}>{x.again}</button><button type="button" className="btn white" autoFocus onClick={next}>{x.knew}</button></> : <button type="button" className="btn white" onClick={() => setTurned(true)}>{x.turn}</button>}</div>
      </div></div>
    </div>
  );
};
