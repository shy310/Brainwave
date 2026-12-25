import type { Tone } from '@shared/tone';
import { cn } from '@/lib/cn';

/** How tall each of the five lines of a voice is: a laugh jumps, a sigh falls away, a question goes up at the end. */
const VOICES: Record<Tone | 'listen', number[]> = {
  '': [10, 18, 24, 16, 9], listen: [3, 3, 3, 3, 3], laugh: [22, 9, 24, 9, 22], doubt: [18, 12, 8, 12, 20], surprise: [5, 9, 28, 9, 5],
  unsure: [9, 14, 8, 13, 7], tease: [8, 12, 9, 22, 14], excited: [18, 26, 20, 28, 22], sigh: [22, 16, 11, 7, 4],
};

/**
 * One of the two voices: a round bubble and a square one, so nobody has to guess from colour alone who is speaking.
 * The lines inside show how it is said and move with the voice. The one who listens is quiet.
 */
export const HostFace = ({ host, tone = '', talks, speaking, className }: {
  host: 0 | 1; tone?: Tone; /** It's this host's line. */ talks: boolean; /** The voice is on. */ speaking: boolean; className?: string;
}) => (
  <svg viewBox="0 0 64 64" aria-hidden="true" data-look={talks ? tone || 'plain' : 'listens'} className={cn('host-face overflow-visible', talks && speaking && 'is-talking', className)}>
    {host
      ? <path fill="#9fc5ff" d="M18 7h28a13 13 0 0 1 13 13v22a13 13 0 0 1-13 13H26l-13 7V53.900A13 13 0 0 1 5 42V20A13 13 0 0 1 18 7Z" transform="matrix(-1 0 0 1 64 0)" />
      : <path fill="#0064e6" d="M32 5a26 26 0 0 1 0 52c-3.600 0-7-.7-10.100-2L9 60l2.300-12.400A26 26 0 0 1 32 5Z" />}
    <g stroke={host ? '#0b2559' : '#fff'} strokeWidth="4" strokeLinecap="round">
      {VOICES[talks ? tone : 'listen'].map((h, i) => <path key={i} className="host-line" style={{ animationDelay: `${(i * 137) % 400}ms` }} d={`M${16 + i * 8} ${31 - h / 2}v${h}`} />)}
    </g>
  </svg>
);
