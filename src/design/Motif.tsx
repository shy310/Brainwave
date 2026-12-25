import type { ReactNode } from 'react';
import type { FreeGame } from '@/features/game/shelf';

/**
 * What each game's own board looks like, in a few plain shapes. `a` is the main colour, `b` the second one, `c` the one
 * thing to look at, and `l` a line: each design gives them its own colours in its stylesheet.
 */
const dots = (list: [number, number][], r: number, cls: string) => list.map(([x, y], i) => <circle key={i} className={cls} cx={x} cy={y} r={r} />);
const word = (x: number, y: number, size: number, text: string, cls = 'a') => <text className={cls} x={x} y={y} fontSize={size} textAnchor="middle" fontWeight="700">{text}</text>;

const ART: Record<FreeGame, ReactNode> = {
  where: <><circle className="a" cx="50" cy="54" r="38" /><path className="b" d="M22 34c10-4 20 2 24 10s-6 12-4 22-10 14-16 6-14-28-4-38zM60 22c12 2 24 14 27 26-8 6-14-2-20 2s-14-4-12-12 0-14 5-16zM62 66c8-4 16 0 18 4-4 8-12 14-18 16-6-4-6-16 0-20z" /><path className="c" d="M58 6a15 15 0 0 1 15 15c0 11-15 27-15 27S43 32 43 21A15 15 0 0 1 58 6z" /><circle className="b" cx="58" cy="21" r="5.5" /></>,
  numbers: <><rect className="b" x="6" y="8" width="40" height="40" rx="3" /><rect className="b" x="54" y="8" width="40" height="40" rx="3" /><rect className="c" x="6" y="56" width="88" height="38" rx="3" />{word(26, 37, 26, '3')}{word(74, 37, 26, '8')}{word(50, 84, 27, '24')}</>,
  line: <><path className="l" d="M2 62h96M10 50v24M50 50v24M90 50v24M30 56v12M70 56v12" />{word(10, 94, 14, '0')}{word(50, 94, 14, '½')}{word(90, 94, 14, '1')}<path className="c" d="M70 52 56 26h28z" /></>,
  luck: <><rect className="a" x="14" y="14" width="72" height="72" rx="10" />{dots([[34, 34], [66, 34], [34, 66], [66, 66]], 7, 'b')}<circle className="c" cx="50" cy="50" r="8" /></>,
  story: <><rect className="a" x="4" y="22" width="92" height="22" /><rect className="b" x="4" y="50" width="56" height="22" /><rect className="c" x="62" y="50" width="34" height="22" />{word(79, 67, 16, '?')}</>,
  columns: <><path className="l thin" d="M10 4v92M34 4v92M58 4v92M82 4v92M4 10h92M4 34h92M4 58h92M4 82h92" />{word(46, 30, 24, '4')}{word(70, 30, 24, '7')}{word(22, 54, 24, '+')}{word(46, 54, 24, '3')}{word(70, 54, 24, '6')}<rect className="c" x="34" y="59" width="48" height="23" />{word(46, 78, 24, '8')}{word(70, 78, 24, '3')}</>,
  clock: <><circle className="a" cx="50" cy="50" r="42" /><path className="l inv" d="M50 14v7M50 79v7M14 50h7M79 50h7" /><path className="l inv thick" d="M50 50 34 34" /><path className="l hot thick" d="M50 50V24" /><circle className="b" cx="50" cy="50" r="5" /></>,
  coins: <><circle className="b" cx="34" cy="60" r="32" /><circle className="a" cx="70" cy="42" r="22" /><circle className="c" cx="74" cy="80" r="14" />{word(30, 71, 30, '5')}<text className="b" x="70" y="50" fontSize="21" textAnchor="middle" fontWeight="700">2</text>{word(74, 86, 16, '1')}</>,
  ten: <>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <circle key={i} className={i < 7 ? 'a' : i === 7 ? 'c' : 'b'} cx={12 + (i % 5) * 19} cy={i < 5 ? 38 : 60} r="8.2" />)}</>,
  lights: <><path className="l" d="M34 84H12V34h22M66 34h22v50H46M34 74v20M46 78v12" /><circle className="c" cx="50" cy="32" r="22" /><path className="l" d="M42 50V36l8 7 8-7v14" /></>,
  moon: <><circle className="b" cx="50" cy="50" r="42" /><path className="a" d="M50 8a42 42 0 0 0 0 84C24 78 24 22 50 8z" /><circle className="c" cx="90" cy="14" r="8" /></>,
  push: <><rect className="a" x="34" y="34" width="34" height="34" /><path className="c" d="M2 44h16V34l15 17-15 17V58H2z" /><path className="b" d="M98 47h-14v-7L70 51l14 11v-7h14z" /><path className="l" d="M2 72h96" /></>,
  voice: <><path className="l thick" d="M2 50q8-44 16 0t16 0 16 0" /><path className="l thick hot" d="M50 50q4-34 8 0t8 0 8 0 8 0 8 0 8 0" /></>,
  trip: <><path className="l" d="M10 6v84h86" /><path className="l thick hot" d="M10 88 34 44h24l14 20 20-54" /></>,
  peas: <><path className="b" d="M4 4h45v45H4zM51 4h45v45H51zM4 51h45v45H4z" /><path className="c" d="M51 51h45v45H51z" />{dots([[26, 26], [74, 26], [26, 74]], 14, 'a')}<path className="a" d="M74 58c10 0 16 8 14 16s-6 14-14 14-15-5-14-14 5-16 14-16z" opacity=".55" /></>,
  moths: <><path className="b" d="M0 6h100v14H0zM0 34h100v10H0zM0 60h100v16H0zM0 88h100v8H0z" /><path className="a" d="M48 34 12 62l28 8 8-10zM52 34l36 28-28 8-8-10z" /><path className="c" d="M46 28h8v44h-8z" /></>,
  parts: <><ellipse className="b" cx="46" cy="54" rx="44" ry="38" /><circle className="a" cx="40" cy="56" r="17" /><path className="l" d="M40 56 78 14h18" /><circle className="c" cx="40" cy="56" r="6" /><ellipse className="a" cx="70" cy="66" rx="9" ry="5" transform="rotate(-30 70 66)" /></>,
  sides: <><path className="l" d="M8 60 92 48M50 54v36M32 92h36" /><circle className="a" cx="22" cy="42" r="14" /><circle className="b" cx="38" cy="32" r="8" /><circle className="b" cx="8" cy="30" r="8" /><circle className="c" cx="70" cy="37" r="12" /><circle className="c" cx="86.5" cy="31" r="12" /></>,
  lines: <><rect className="a" x="4" y="10" width="62" height="14" /><rect className="b" x="20" y="32" width="66" height="14" /><rect className="c" x="30" y="54" width="60" height="14" transform="rotate(-7 60 61)" /><rect className="a" x="4" y="78" width="44" height="14" /></>,
  when: <><path className="b" d="M4 66 28 26l24 40z" /><path className="a" d="m28 26 24 40H34z" /><circle className="c" cx="80" cy="34" r="15" /><path className="l" d="M2 80h96M28 72v16M80 72v16" /></>,
  price: <><path className="l thick" d="M10 88 90 14" /><path className="l thick inv2" d="M10 14l80 74" /><circle className="c" cx="50" cy="51" r="12" /></>,
  fingers: <><rect className="a" x="20" y="52" width="58" height="42" rx="14" /><rect className="a" x="22" y="10" width="15" height="56" rx="7.5" /><rect className="c" x="41" y="2" width="15" height="62" rx="7.5" /><rect className="a" x="60" y="12" width="15" height="54" rx="7.5" /><rect className="b" x="68" y="54" width="24" height="15" rx="7.5" /></>,
};
export const Motif = ({ game, className = '' }: { game: FreeGame; className?: string }) =>
  <svg className={`motif ${className}`} viewBox="0 0 100 100" aria-hidden="true"><g direction="ltr">{ART[game]}</g></svg>;
