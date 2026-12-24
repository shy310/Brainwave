import type { ReactNode } from 'react';
import { partOf, type PictureId } from '@shared/parts';

/*
 * Six pictures from biology, on a field of 50 by 50. Simplified the way schoolbooks do it: sizes aren't to scale,
 * but what lies in what, what is joined to what, and which side is which are right.
 */
const NAVY = '#0b2559', LIT = '#febf46', POOR = '#6fb0ff', RICH = '#ff8f7a';
/** How one part is drawn: `on` when it is the one being pointed at. */
type Draw = (id: string, on: (lit: boolean) => ReactNode) => ReactNode;
const edge = (lit: boolean, w = 0.45) => ({ stroke: lit ? LIT : NAVY, strokeWidth: lit ? w + 0.8 : w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

const Mito = ({ x, y, turn, lit, size = 1 }: { x: number; y: number; turn: number; lit: boolean; size?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <rect x="-5" y="-2.7" width="10" height="5.4" rx="2.7" fill={RICH} {...edge(lit)} />
    <path d="M-3.6,1.3V-0.6Q-2.8,-1.9 -2,-0.6V0.6Q-1.2,1.9 -0.4,0.6V-0.6Q0.4,-1.9 1.2,-0.6V0.6Q2,1.9 2.8,0.6V-0.9" fill="none" stroke={NAVY} strokeWidth="0.5" strokeLinecap="round" />
  </g>
);
const Nucleus = ({ x, y, r, lit }: { x: number; y: number; r: number; lit: boolean }) => (
  <g><circle cx={x} cy={y} r={r} fill="#b9a7ff" {...edge(lit)} /><circle cx={x + r * 0.3} cy={y - r * 0.25} r={r * 0.3} fill="#5b3fc4" /></g>
);
const DOTS = [[14.5, 37], [18, 38.8], [11, 33.5], [21.5, 36.5], [27, 38], [9, 28], [24, 8.8], [28.5, 10.5], [44, 22], [42, 26.5], [16.5, 34.4], [31, 40.5]];

const Animal = (d: Draw) => (
  <>
    {d('membrane', (on) => <path d="M25,4.5C36,3.5 46.5,11 47,23C47.4,36 38,45.5 26,45.6C12,45.8 3,36 3,24.5C3,12.5 13,5.3 25,4.5Z" fill="none" stroke={on ? LIT : '#fff'} strokeWidth={on ? 2.4 : 1.5} />)}
    {d('cytoplasm', (on) => <path d="M25,5.6C35.4,4.7 45.4,11.8 45.9,23C46.3,35.2 37.4,44.4 26,44.5C12.8,44.7 4.1,35.4 4.1,24.5C4.1,13.2 13.6,6.4 25,5.6Z" fill={on ? '#ffdf9e' : '#a9d2ff'} />)}
    {d('er', (on) => <g fill="none" {...edge(on, 1)}>{[0, 2.5, 5].map((x) => <path key={x} d={`M${26.3 + x},${13.5 + x * 0.4}q2.2,2.6 0.7,5.2q-1.4,2.7 0.5,5.4q1.6,2.5 -0.4,5`} stroke={on ? LIT : '#2f6fd0'} />)}</g>)}
    {d('nucleus', (on) => <Nucleus x={17} y={21} r={7.6} lit={on} />)}
    {d('mitochondrion', (on) => <><Mito x={37} y={13.5} turn={28} lit={on} size={0.95} /><Mito x={23} y={33.5} turn={-14} lit={on} size={0.78} /></>)}
    {d('golgi', (on) => <g fill="none">{[0, 1, 2, 3].map((k) => <path key={k} d={`M${31 + k * 0.5},${31.4 + k * 1.9}q5,${3 - k * 0.3} ${10 - k},-0.4`} stroke={on ? LIT : '#0f8a5f'} strokeWidth="1.15" strokeLinecap="round" />)}<circle cx="42.3" cy="33.6" r="0.9" fill={on ? LIT : '#0f8a5f'} /><circle cx="41.2" cy="36.6" r="0.7" fill={on ? LIT : '#0f8a5f'} /></g>)}
    {d('ribosome', (on) => <g fill={on ? '#fff' : NAVY} stroke={on ? NAVY : 'none'} strokeWidth="0.45">{DOTS.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={on ? 1.05 : 0.6} />)}</g>)}
  </>
);

const Chloroplast = ({ x, y, turn, lit }: { x: number; y: number; turn: number; lit: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}><ellipse rx="4.4" ry="2.7" fill="#58c46b" {...edge(lit)} />{[-2, 0, 2].map((k) => <path key={k} d={`M${k},${-1.3 + Math.abs(k) * 0.15}v${2.6 - Math.abs(k) * 0.3}`} stroke="#0c5a2a" strokeWidth="1" strokeLinecap="round" />)}</g>
);
const Plant = (d: Draw) => (
  <>
    {d('wall', (on) => <rect x="2" y="3" width="46" height="44" rx="4" fill="#2c8a45" stroke={on ? LIT : '#8fe0a0'} strokeWidth={on ? 1.6 : 0.5} />)}
    {d('cytoplasm', (on) => <rect x="5" y="6" width="40" height="38" rx="3" fill={on ? '#ffdf9e' : '#cdeccb'} />)}
    {d('membrane', (on) => <rect x="5" y="6" width="40" height="38" rx="3" fill="none" stroke={on ? LIT : '#fff'} strokeWidth={on ? 1.9 : 1} />)}
    {d('vacuole', (on) => <path d="M21,10.5C28,8.4 40,8.6 41.6,14C43,21 42.6,31 40.6,35.6C37,39 25,38.6 21.6,35.4C18.6,31.6 17.4,14 21,10.5Z" fill="#8cc2ff" {...edge(on)} />)}
    {d('nucleus', (on) => <Nucleus x={12.3} y={14} r={4.9} lit={on} />)}
    {d('mitochondrion', (on) => <Mito x={11.2} y={26} turn={-68} lit={on} size={0.72} />)}
    {d('chloroplast', (on) => <><Chloroplast x={12} y={36.5} turn={24} lit={on} /><Chloroplast x={24.5} y={40.6} turn={-3} lit={on} /><Chloroplast x={37.6} y={40.6} turn={-6} lit={on} /></>)}
  </>
);

const Flower = (d: Draw) => (
  <>
    <path d="M25,38V50" stroke="#3aa655" strokeWidth="2.6" />
    {d('petal', (on) => <g fill="#ff9fbd" {...edge(on)}><path d="M22,36C8,34 1,21 6,8C15,10 23,22 24,34Z" /><path d="M28,36C42,34 49,21 44,8C35,10 27,22 26,34Z" /></g>)}
    {d('sepal', (on) => <g fill="#58c46b" {...edge(on)}><path d="M24,41C17,41.5 12,38 10.5,32.5C16.5,32.5 21.5,35 24,39Z" /><path d="M26,41C33,41.5 38,38 39.5,32.5C33.5,32.5 28.5,35 26,39Z" /></g>)}
    {d('filament', (on) => <path d="M21.5,37Q17.5,26 18.2,15M28.5,37Q32.5,26 31.8,15" fill="none" stroke={on ? LIT : '#fff'} strokeWidth={on ? 1.9 : 1.1} strokeLinecap="round" />)}
    {d('anther', (on) => <g fill="#e08a00" {...edge(on)}><ellipse cx="18.2" cy="12.5" rx="1.9" ry="3.1" /><ellipse cx="31.8" cy="12.5" rx="1.9" ry="3.1" /></g>)}
    {d('style', (on) => <path d="M25,27V9" stroke={on ? LIT : '#a5e3ae'} strokeWidth={on ? 3 : 2.2} />)}
    {d('stigma', (on) => <ellipse cx="25" cy="8" rx="3.4" ry="1.7" fill="#7ad08a" {...edge(on)} />)}
    {d('ovary', (on) => <path d="M25,24.5C31,26.5 32,36 27.5,40H22.5C18,36 19,26.5 25,24.5Z" fill="#7ad08a" {...edge(on)} />)}
    {d('ovule', (on) => <g fill="#fff" {...edge(on)}>{[[25, 30.5], [23.1, 34.4], [26.9, 34.4]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.5" />)}</g>)}
  </>
);

/** A vessel: two lines of different width over each other, open at its ends. */
const Tube = ({ d, fill, lit, w = 5 }: { d: string; fill: string; lit: boolean; w?: number }) => (
  <g fill="none" strokeLinejoin="round"><path d={d} stroke={lit ? LIT : NAVY} strokeWidth={w + (lit ? 2.2 : 0.9)} /><path d={d} stroke={fill} strokeWidth={w} /></g>
);
const Heart = (d: Draw) => (
  <>
    {/* The muscle around it all: thicker on the left side of the body, which is on the right here. */}
    <path d="M6,17C10,12.5 18,12.5 24.5,15.5C31,12.5 40,12.5 44.5,17.5C47.5,27 43,40 27,49.2C12,43 4,30 6,17Z" fill="#c9476b" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.5" />
    {d('septum', (on) => <path d="M22.8,28.5L26.4,28.5L27.4,45.5L24.8,44.3Z" fill="#c9476b" stroke={on ? LIT : 'none'} strokeWidth="1.2" strokeLinejoin="round" />)}
    {d('pulmonary-veins', (on) => <><Tube d="M51,18.8H39" fill={RICH} lit={on} w={3} /><Tube d="M51,23.6H39" fill={RICH} lit={on} w={3} /></>)}
    {d('left-atrium', (on) => <path d="M30.8,17.6C34,15.6 40,16 42.2,19C43.4,22 42.6,25.4 40.6,27.4H31C30,24 30,20.5 30.8,17.6Z" fill={RICH} {...edge(on)} />)}
    {d('right-atrium', (on) => <path d="M7.8,18.6C10,15.4 15.6,15.4 18.6,17.6C19.4,20.5 19.4,24 18.6,27.4H8.8C7.2,24.6 7,21.4 7.8,18.6Z" fill={POOR} {...edge(on)} />)}
    {d('right-ventricle', (on) => <path d="M9.6,29.2H22.6L24.2,43.4C17,40.4 11.4,35.6 9.6,29.2Z" fill={POOR} {...edge(on)} />)}
    {d('left-ventricle', (on) => <path d="M26.8,29.2H39.4C38.4,35 34.4,40 28,44Z" fill={RICH} {...edge(on)} />)}
    {/* The arteries begin in the ventricles and pass between the atria. The one to the lungs parts; the aorta lies before its right arm. */}
    {d('pulmonary-artery', (on) => <><Tube d="M21.3,31V14Q21.3,10.6 25,10.6H51" fill={POOR} lit={on} w={3.4} /><Tube d="M21.3,31V14Q21.3,10.6 17.8,10.6H-1" fill={POOR} lit={on} w={3.4} /><path d="M21.3,30.8V13" stroke={POOR} strokeWidth="3.4" /></>)}
    {d('aorta', (on) => <><Tube d="M28.1,31V9Q28.1,4.6 32.6,4.6H51" fill={RICH} lit={on} w={4} /></>)}
    {d('vena-cava', (on) => <><Tube d="M11,-1V18.4" fill={POOR} lit={on} w={4} /><Tube d="M5.6,51V29Q5.6,25 9.4,25" fill={POOR} lit={on} w={4} /></>)}
    {d('valve', (on) => <g fill="none" stroke={on ? LIT : '#fff'} strokeWidth={on ? 1.6 : 0.9} strokeLinecap="round">
      <path d="M9.4,28.2L13,30.6M16.6,28.2L13.4,30.6" /><path d="M31.6,28.2L35,30.6M39,28.2L35.4,30.6" /><path d="M19.8,27.8L21.3,26.4L22.8,27.8M26.4,27.8L28.1,26.2L29.8,27.8" />
    </g>)}
  </>
);

const Eye = (d: Draw) => (
  <>
    {d('nerve', (on) => <Tube d="M43,30.8L52,33.6" fill="#ffd98a" lit={on} w={4} />)}
    <circle cx="26" cy="25" r="19" fill="#fff" />
    {d('vitreous', (on) => <circle cx="26" cy="25" r="16.4" fill={on ? '#ffdf9e' : '#cfe6ff'} />)}
    {d('retina', (on) => <path d="M21.5,41.5A17.1,17.1 0 1 0 21.5,8.5" fill="none" stroke={on ? LIT : '#ff8f7a'} strokeWidth={on ? 2.6 : 1.7} strokeLinecap="round" />)}
    {/* In front: the clear window, behind it a room of water, the coloured ring with its hole, and the lens. */}
    {d('cornea', (on) => <path d="M11.8,12.4C2,17 2,33 11.8,37.6" fill="#e9f4ff" stroke={on ? LIT : '#8cc2ff'} strokeWidth={on ? 2.4 : 1.5} strokeLinecap="round" />)}
    {d('pupil', (on) => <g><rect x="8.9" y="21" width="2.2" height="8" fill={NAVY} stroke={on ? LIT : 'none'} strokeWidth="1.1" /></g>)}
    {d('iris', (on) => <g fill="#0f8a5f" {...edge(on, 0.3)}><path d="M11.6,12.8L9,20.8H11.2L13.2,13.4Z" /><path d="M11.6,37.2L9,29.2H11.2L13.2,36.6Z" /></g>)}
    {d('lens', (on) => <ellipse cx="15.3" cy="25" rx="3.5" ry="7.6" fill="#ffe7b0" {...edge(on)} />)}
  </>
);

const AXON = 'M14,20.5C20,25 26,26 31,30C36,34 39,37 41.5,40';
const Neuron = (d: Draw) => (
  <>
    {d('dendrite', (on) => <path d="M9,14L4.5,9.5L1.5,9M4.5,9.5L4.8,5M11.5,13L12.5,7.5L10,3.5M12.5,7.5L16.5,4M15,15.5L20.5,12L24.5,12.5M20.5,12L22,8M7.5,19L2.5,21M9,23L6,29L2,30.5M6,29L8,34" fill="none" stroke={on ? LIT : '#8cc2ff'} strokeWidth={on ? 2.3 : 1.7} strokeLinecap="round" strokeLinejoin="round" />)}
    {d('axon', (on) => <path d={AXON} fill="none" stroke={on ? LIT : '#8cc2ff'} strokeWidth={on ? 2.8 : 1.9} strokeLinecap="round" />)}
    {d('body', (on) => <path d="M12,11.5C15,11.8 17.4,14.2 17.6,17.4C17.8,21.4 14.6,24.6 11,24.4C7.4,24.2 5.2,21.2 5.6,17.6C6,14 8.8,11.2 12,11.5Z" fill="#8cc2ff" {...edge(on)} />)}
    {d('nucleus', (on) => <Nucleus x={11.8} y={17.2} r={2.9} lit={on} />)}
    {/* Pieces along the axon, with gaps where it can be seen. */}
    {d('myelin', (on) => <g fill="none" strokeLinecap="round" strokeDasharray="3 8" strokeDashoffset="5.5"><path d={AXON} stroke={on ? LIT : NAVY} strokeWidth={on ? 6.6 : 5.2} /><path d={AXON} stroke="#ffd98a" strokeWidth="4.4" /></g>)}
    {d('terminal', (on) => <g><path d="M41.5,40L45.8,38.4M41.5,40L46.3,45.6M41.5,40L41,46.4" stroke={on ? LIT : '#8cc2ff'} strokeWidth="1.6" strokeLinecap="round" /><g fill="#8cc2ff" {...edge(on)}><circle cx="46.8" cy="38" r="1.9" /><circle cx="46.8" cy="46" r="1.9" /><circle cx="41" cy="47.2" r="1.9" /></g></g>)}
  </>
);
const DRAWN = { animal: Animal, plant: Plant, flower: Flower, heart: Heart, eye: Eye, neuron: Neuron } satisfies Record<PictureId, (d: Draw) => ReactNode>;

/** The picture. With `lit`, one part is outlined and pointed at, and the others step back. */
export const PartsDrawing = ({ picture, lit, mark }: { picture: PictureId; lit?: string | null; mark?: string }) => {
  const at = lit ? partOf(picture, lit)?.at : undefined;
  return (
    <g data-testid="parts" data-picture={picture} data-lit={lit ?? undefined}>
      {DRAWN[picture]((id, draw) => <g key={id} data-part={id} opacity={at && id !== lit ? 0.5 : 1} style={{ transition: 'opacity 200ms' }}>{draw(id === lit)}</g>)}
      {at && (
        <g transform={`translate(${at[0]} ${at[1]})`}>
          <circle r={mark ? 2.7 : 1.5} fill={LIT} stroke={NAVY} strokeWidth="0.6" />
          {mark && <text y="1.45" textAnchor="middle" fontSize="4" fontWeight={700} fill={NAVY} className="font-sans">{mark}</text>}
        </g>
      )}
    </g>
  );
};
