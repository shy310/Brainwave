// Wave's props: flat art made with Higgsfield in the style of public/brand/scenes (navy ink, white paper,
// a Sunshine edge), kept in public/brand/props and placed in the same coordinates as Wave's body
// (src/ui/waveBody.ts). Wave has no hands, so it holds things in front of itself, the way the scenes show it.

export const WAVE_PROPS = ['book', 'magnifier', 'headphones'] as const;
export type WaveProp = (typeof WAVE_PROPS)[number];

const art = (name: string, x: number, y: number, width: number, height: number, className?: string) => (
  <image href={`/brand/props/${name}.webp`} x={x} y={y} width={width} height={height} className={className} />
);

/** An open book held low in front; Wave's eyes run along its lines (CSS: .wave-look-read). */
const Book = () => art('book', 20, 382, 540, 261);

/** A magnifying glass that sweeps up over Wave's eye and back (CSS: .wave-glass). Its lens is see-through. */
const Magnifier = () => <g className="wave-glass">{art('magnifier', 330, 320, 240, 254)}</g>;

/** Headphones over the head, and two little notes drifting up (CSS: .wave-note). */
const Headphones = () => (
  <g>
    {art('headphones', 35, 20, 520, 461)}
    {art('note', 578, 120, 44, 62, 'wave-note')}
    {art('note', 6, 104, 36, 51, 'wave-note wave-note-2')}
  </g>
);

/** The finished page Wave holds up when it hands over what it made. */
export const WavePage = () => <g className="wave-hand">{art('page', 355, 345, 170, 216)}</g>;

export const PROP_ART: Record<WaveProp, () => React.JSX.Element> = { book: Book, magnifier: Magnifier, headphones: Headphones };
