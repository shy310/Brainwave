import type { GameId } from './PlayPage';
import { cn } from '@/lib/cn';

/**
 * The pictures of the three games with questions from your own lectures: Dive is the sea, Glide a paper
 * plane, Lane Rush a road. They move while the pointer is over them (motion allowed). Decorative.
 */
export const GameArt = ({ game, className }: { game: GameId | 'dive'; className?: string }) => (
  <svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" className={cn('game-art', className)} aria-hidden="true">
    {game === 'dive' ? (
      <>
        <rect width="320" height="120" fill="#0a48df" />
        <path d="M0 14 Q20 4 40 14 T80 14 T120 14 T160 14 T200 14 T240 14 T280 14 T320 14 V0 H0Z" fill="#dbeaff" />
        <path d="M70 24 C 84 56, 150 46, 176 74" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 10" />
        <g fill="#fff"><circle cx="198" cy="56" r="5" fillOpacity={0.8} /><circle cx="206" cy="46" r="3.5" fillOpacity={0.7} /><circle cx="200" cy="34" r="2.5" fillOpacity={0.6} /></g>
        <circle cx="184" cy="76" r="11" fill="#fff" /><circle cx="184" cy="76" r="5" fill="#febf46" />
        <g fill="#febf46"><circle cx="34" cy="98" r="3" /><circle cx="262" cy="84" r="3.5" /><circle cx="292" cy="106" r="2.5" /><circle cx="238" cy="108" r="2" /></g>
      </>
    ) : game === 'glide' ? (
      <>
        <rect width="320" height="120" fill="#1482ff" />
        <g fill="#fff" fillOpacity={0.3}>
          <rect x="22" y="22" width="58" height="16" rx="8" /><rect x="36" y="14" width="30" height="16" rx="8" />
          <rect x="226" y="70" width="70" height="18" rx="9" /><rect x="244" y="60" width="34" height="18" rx="9" />
        </g>
        <path d="M30 96 C 90 96, 120 56, 190 58" fill="none" stroke="#febf46" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 12" className="game-trail" />
        <g className="game-plane" transform="translate(196 34)">
          <path d="M0 22 L52 0 L36 46 L26 30 Z" fill="#fff" />
          <path d="M26 30 L52 0 L18 26 Z" fill="#dbeaff" />
        </g>
      </>
    ) : (
      <>
        <rect width="320" height="120" fill="#1482ff" />
        <path d="M110 120 L140 0 H180 L210 120 Z" fill="#0b2559" fillOpacity={0.35} />
        <g className="game-lanes" stroke="#fff" strokeOpacity={0.8} strokeWidth="3" strokeDasharray="10 12">
          <path d="M150 120 L157 0" /><path d="M170 120 L163 0" />
        </g>
        <g className="game-car" transform="translate(146 66)">
          <rect width="28" height="40" rx="8" fill="#fff" />
          <rect x="5" y="6" width="18" height="10" rx="3" fill="#003ef0" fillOpacity={0.8} />
          <rect x="-2" y="26" width="5" height="10" rx="2" fill="#0b2559" /><rect x="25" y="26" width="5" height="10" rx="2" fill="#0b2559" />
        </g>
        <g fill="#febf46"><circle cx="60" cy="40" r="9" /><circle cx="262" cy="58" r="9" /><circle cx="236" cy="22" r="6" /></g>
      </>
    )}
  </svg>
);
