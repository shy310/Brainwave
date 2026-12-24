import type { Tone } from '@shared/tone';
import { cn } from '@/lib/cn';

/** Brows as [height, slant] for the left and the right one, in the drawing's own units. */
interface Look { brows: [[number, number], [number, number]]; eyes: 'open' | 'happy' | 'wide' | 'half'; mouth: string }

const SMILE = 'M25 42q7 6 14 0';
const LOOKS: Record<Tone | 'listen', Look> = {
  '': { brows: [[0, 0], [0, 0]], eyes: 'open', mouth: SMILE },
  listen: { brows: [[0, 0], [0, 0]], eyes: 'open', mouth: 'M27 43q5 2.5 10 0' },
  laugh: { brows: [[-2, 0], [-2, 0]], eyes: 'happy', mouth: 'M23 40.5h18q-1 9.5-9 9.5t-9-9.5z' },
  doubt: { brows: [[2, 1.5], [-3.5, 1]], eyes: 'half', mouth: 'M26 44l11-1.6' },
  surprise: { brows: [[-4.5, -1], [-4.5, 1]], eyes: 'wide', mouth: 'M32 40a4 4.8 0 1 0 .01 0z' },
  unsure: { brows: [[-2, -2.5], [-2, 2.5]], eyes: 'open', mouth: 'M25 44q3.5-3 7 0t7 0' },
  tease: { brows: [[0, 0], [-3.5, -.5]], eyes: 'half', mouth: 'M26 43.5q8 3 12-3' },
  excited: { brows: [[-3.5, 0], [-3.5, 0]], eyes: 'wide', mouth: 'M24 41h16q-1 7.5-8 7.5t-8-7.5z' },
  sigh: { brows: [[-.5, -3], [-.5, 3]], eyes: 'half', mouth: 'M26 45q6-4 12 0' },
};
/** What the other one's face does meanwhile. */
const REACTS: Partial<Record<Tone, Tone>> = { laugh: 'laugh', tease: 'laugh', surprise: 'surprise', excited: '' };

/**
 * One of the two hosts, with headphones on: a round one and a square one, so nobody has to guess
 * from colour alone who is speaking. The face shows how the line is said, and the mouth moves with
 * the voice. The one who listens looks across the table and reacts.
 */
export const HostFace = ({ host, tone = '', talks, speaking, className }: {
  host: 0 | 1; tone?: Tone; /** It's this host's line. */ talks: boolean; /** The voice is on. */ speaking: boolean; className?: string;
}) => {
  const react = REACTS[tone];
  const look = LOOKS[talks ? tone : react === undefined ? 'listen' : react];
  const eye = (x: number) => look.eyes === 'happy'
    ? <path key={x} d={`M${x - 3.6} 33q3.6-5 7.2 0`} fill="none" stroke="#0b2559" strokeWidth="2.4" strokeLinecap="round" />
    : <g key={x}><ellipse cx={x} cy="32" rx="3.1" ry={look.eyes === 'wide' ? 4.8 : look.eyes === 'half' ? 2.7 : 4} fill="#0b2559" /><circle cx={x + 1} cy={look.eyes === 'half' ? 31.2 : 30.3} r="1" fill="#fff" /></g>;
  const filled = look.mouth.endsWith('z');
  const [cup, skin, cheek] = host ? ['#0b2559', '#7ee0b5', '#4cc493'] : ['#0b2559', '#ffd67a', '#ffb04d'];
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" data-look={talks ? tone || 'plain' : 'listens'} className={cn('host-face overflow-visible', talks && speaking && 'is-talking', className)}>
      <path d="M8.5 34C8.5 4 55.5 4 55.5 34" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      {host ? <rect x="11" y="12" width="42" height="43" rx="14" fill={skin} /> : <circle cx="32" cy="34" r="22.5" fill={skin} />}
      <ellipse cx="19" cy="40" rx="3.6" ry="2.4" fill={cheek} /><ellipse cx="45" cy="40" rx="3.6" ry="2.4" fill={cheek} />
      <g className={cn('host-gaze', !talks && (host ? 'looks-back' : 'looks-on'))}>
        <g className="host-blink">{eye(24.5)}{eye(39.5)}</g>
        {look.brows.map(([up, slant], i) => (
          <path key={i} d={`M${i ? 36.2 : 20.8} ${24.5 + up + slant / 2 * (i ? -1 : -1)}l7 ${slant}`} stroke="#0b2559" strokeWidth="2.2" strokeLinecap="round" />
        ))}
        <path className="host-mouth" d={look.mouth} fill={filled ? '#0b2559' : 'none'} stroke="#0b2559" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {talks && speaking && !filled && <ellipse className="host-talk" cx="32" cy="43.5" rx="5" ry="4" fill="#0b2559" />}
      </g>
      <rect x="3.5" y="28" width="9" height="16" rx="4.5" fill={cup} stroke="#fff" strokeWidth="2" /><rect x="51.5" y="28" width="9" height="16" rx="4.5" fill={cup} stroke="#fff" strokeWidth="2" />
    </svg>
  );
};
