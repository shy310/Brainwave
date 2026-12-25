import type { GameId } from './PlayPage';
import { cn } from '@/lib/cn';
import { WAVY } from '@/features/videos/stage/wavy';

/**
 * Each game's cartridge art: Glide is a paper plane on a blue sky with its
 * dashed flight path; Lane Rush is a three-lane road with a car and coins;
 * Dive is the sea getting darker; Make the number is tiles that add up;
 * Where is it? is a globe with a pin on it; Light it up is a circuit with one
 * bulb shining and one dark; Push and pull is a box with two forces on it;
 * Which came first? is a timeline with a card about to land in a gap.
 * They come alive when the card is hovered (fine pointers, motion allowed).
 * Decorative.
 */
export const GameArt = ({ game, className }: { game: GameId | 'dive' | 'numbers' | 'where' | 'sides' | 'lights' | 'luck' | 'parts' | 'push' | 'ten' | 'moon' | 'line' | 'peas' | 'trip' | 'when' | 'voice' | 'price' | 'fingers' | 'moths' | 'clock' | 'coins' | 'columns' | 'story' | 'lines'; className?: string }) => (
  <svg viewBox="0 0 320 120" preserveAspectRatio={game === 'numbers' || game === 'where' || game === 'sides' || game === 'lights' || game === 'luck' || game === 'parts' || game === 'push' || game === 'ten' || game === 'moon' || game === 'line' || game === 'peas' || game === 'trip' || game === 'when' || game === 'voice' || game === 'price' || game === 'fingers' || game === 'moths' || game === 'clock' || game === 'coins' || game === 'columns' || game === 'story' || game === 'lines' ? 'xMidYMid meet' : 'xMidYMid slice'} className={cn('game-art block', className)} aria-hidden="true">
    {game === 'dive' ? (
      <>
        <defs><linearGradient id="g-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3d98ff" /><stop offset=".45" stopColor="#0064e6" /><stop offset="1" stopColor="#0b2559" /></linearGradient></defs>
        <rect width="320" height="120" fill="url(#g-sea)" />
        <path d="M0 14 Q20 4 40 14 T80 14 T120 14 T160 14 T200 14 T240 14 T280 14 T320 14 V0 H0Z" fill="#dbeaff" />
        <path d="M70 24 C 84 56, 150 46, 176 74" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 10" />
        <g fill="#fff"><circle cx="198" cy="56" r="5" fillOpacity={0.8} /><circle cx="206" cy="46" r="3.5" fillOpacity={0.7} /><circle cx="200" cy="34" r="2.5" fillOpacity={0.6} /></g>
        <circle cx="184" cy="76" r="11" fill="#fff" /><circle cx="184" cy="76" r="5" fill="#febf46" />
        <g fill="#febf46"><circle cx="34" cy="98" r="3" /><circle cx="262" cy="84" r="3.5" /><circle cx="292" cy="106" r="2.5" /><circle cx="238" cy="108" r="2" /></g>
      </>
    ) : game === 'numbers' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <g fontFamily="Rubik Variable, sans-serif" fontSize="30" fontWeight="700" textAnchor="middle">
          <rect x="30" y="34" width="52" height="52" rx="15" fill="#0064e6" /><text x="56" y="71" fill="#fff">6</text>
          <text x="104" y="70" fill="#febf46">×</text>
          <rect x="126" y="34" width="52" height="52" rx="15" fill="#0064e6" /><text x="152" y="71" fill="#fff">4</text>
          <text x="201" y="70" fill="#febf46">=</text>
          <rect x="224" y="28" width="68" height="64" rx="18" fill="#febf46" /><text x="258" y="71" fill="#0b2559">24</text>
        </g>
      </>
    ) : game === 'lights' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <g fill="none" stroke="#dbeaff" strokeWidth="3" strokeLinejoin="round"><path d="M150 100H70V46H250V100H164" /><path d="M150 86V114" strokeLinecap="round" /><path d="M164 93V107" strokeWidth="6" strokeLinecap="round" /></g>
        <path d="M146 100H70V46H250V100H170" fill="none" stroke="#febf46" strokeWidth="5" strokeLinecap="round" strokeDasharray="0 13" />
        <g fill="#febf46"><circle cx="160" cy="46" r="40" fillOpacity={0.14} /><circle cx="160" cy="46" r="30" fillOpacity={0.22} /></g>
        <circle cx="160" cy="46" r="20" fill="#febf46" stroke="#fff" strokeWidth="3.5" /><path d="M146 32L174 60M174 32L146 60" stroke="#0b2559" strokeWidth="3" strokeLinecap="round" />
      </>
    ) : game === 'when' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <path d="M24 92H296" stroke="#dbeaff" strokeWidth="3" strokeLinecap="round" />
        <g fill="#0064e6"><rect x="36" y="34" width="56" height="40" rx="10" /><rect x="228" y="34" width="56" height="40" rx="10" /></g>
        <path d="M64 58L64 58M50 64L64 44L78 64Z" fill="#fff" /><path d="M250 66L256 42L262 66M247 58H265" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <g fill="#dbeaff"><circle cx="64" cy="92" r="7" /><circle cx="256" cy="92" r="7" /></g>
        <g transform="rotate(-7 160 36)"><rect x="128" y="12" width="64" height="46" rx="12" fill="#febf46" /><path d="M150 27a10 10 0 1 1 13 9q-3 1-3 5M160 48v.5" fill="none" stroke="#0b2559" strokeWidth="4.5" strokeLinecap="round" /></g>
        <path d="M160 66V78M154 73L160 79L166 73" fill="none" stroke="#febf46" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><circle cx="160" cy="92" r="7" fill="#0b2559" stroke="#febf46" strokeWidth="3" strokeDasharray="4 3" />
      </>
    ) : game === 'luck' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <g stroke="#dbeaff" strokeOpacity={0.35} strokeWidth="2.5" strokeLinecap="round"><path d="M30 30H200M30 60H200M30 90H200" /></g>
        <path d="M204 16V104" stroke="#fff" strokeWidth="3" strokeDasharray="6 5" />
        <circle cx="96" cy="30" r="13" fill="#3d98ff" /><circle cx="180" cy="60" r="13" fill="#febf46" /><circle cx="70" cy="90" r="13" fill="#3d98ff" />
        <g fontFamily="Rubik Variable, sans-serif" fontSize="15" fontWeight="700" textAnchor="middle" fill="#0b2559"><text x="96" y="35">4</text><text x="180" y="65">7</text><text x="70" y="95">2</text></g>
        <g transform="rotate(-9 246 46)"><rect x="226" y="26" width="40" height="40" rx="9" fill="#fff" /><g fill="#0b2559"><circle cx="237" cy="37" r="4" /><circle cx="255" cy="55" r="4" /><circle cx="246" cy="46" r="4" /></g></g>
        <g transform="rotate(8 272 82)"><rect x="252" y="62" width="40" height="40" rx="9" fill="#fff" /><g fill="#0b2559"><circle cx="263" cy="73" r="4" /><circle cx="281" cy="73" r="4" /><circle cx="263" cy="91" r="4" /><circle cx="281" cy="91" r="4" /></g></g>
      </>
    ) : game === 'fingers' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <path d="M118 22h84a12 12 0 0 1 12 12v18a12 12 0 0 1-12 12h-30l-12 13l-12-13h-30a12 12 0 0 1-12-12v-18a12 12 0 0 1 12-12z" fill="#80b8ff" />
        <g fill="#0b2559"><circle cx="142" cy="43" r="5" /><circle cx="160" cy="43" r="5" /><circle cx="178" cy="43" r="5" /></g>
        <g transform="translate(66 86)"><g fill="none" stroke="#febf46" strokeWidth="9" strokeLinecap="round"><path d="M-12 2V-26" /><path d="M-1 2V-32" /><path d="M9 2V-3" /><path d="M19 2V-3" /></g><path d="M-17 -2h41v12a14 14 0 0 1-14 14h-13a14 14 0 0 1-14-14z" fill="#febf46" /></g><g transform="translate(248 86)"><g fill="none" stroke="#febf46" strokeWidth="9" strokeLinecap="round"><path d="M-12 2V-26" /><path d="M-1 2V-32" /><path d="M9 2V-28" /><path d="M19 2V-3" /></g><path d="M-17 -2h41v12a14 14 0 0 1-14 14h-13a14 14 0 0 1-14-14z" fill="#febf46" /></g>
      </>
    ) : game === 'lines' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <rect x="58" y="14" width="128" height="20" rx="6" fill="#0064e6" /><rect x="84" y="40" width="150" height="20" rx="6" fill="#8cc4ff" /><rect x="58" y="92" width="112" height="20" rx="6" fill="#0064e6" />
        <rect x="85" y="67" width="134" height="18" rx="6" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="6 5" />
        <g transform="rotate(-7 200 78)"><rect x="118" y="66" width="134" height="21" rx="6" fill="#febf46" /><path d="M128 76.5h34M170 76.5h16M194 76.5h30" stroke="#0b2559" strokeWidth="5" strokeLinecap="round" /></g>
        <path d="M68 24h22M98 24h48M154 24h16M94 50h44M146 50h22M176 50h40M68 102h40M116 102h38" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </>
    ) : game === 'story' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <rect x="62" y="24" width="196" height="30" rx="8" fill="#febf46" /><rect x="62" y="64" width="112" height="30" rx="8" fill="#8cc4ff" />
        <path d="M180 79H258M258 62V96" stroke="#fff" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
        <circle cx="216" cy="79" r="15" fill="#fff" /><text x="216" y="87" textAnchor="middle" fontSize="22" fontWeight="800" className="font-display" fill="#0064e6">?</text>
        <g fill="#0b2559"><circle cx="150" cy="39" r="4" /><circle cx="166" cy="39" r="4" /><circle cx="112" cy="79" r="4" /><circle cx="128" cy="79" r="4" /></g>
        <path d="M152 45q6 5 12 0M114 85q6 5 12 0" fill="none" stroke="#0b2559" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ) : game === 'columns' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" /><rect x="106" y="8" width="108" height="104" rx="8" fill="#fff" />
        <path d="M106 34H214M106 60H214M106 86H214M133 8V112M160 8V112M187 8V112" stroke="#0064e6" strokeOpacity="0.2" />
        <g textAnchor="middle" fontWeight="800" className="font-display" fill="#0b2559">
          <text x="173" y="27" fontSize="15" fill="#0064e6">1</text><text x="173" y="55" fontSize="22">4</text><text x="200" y="55" fontSize="22">7</text>
          <text x="119" y="81" fontSize="22">+</text><text x="173" y="81" fontSize="22">3</text><text x="200" y="81" fontSize="22">6</text><text x="200" y="107" fontSize="22" fill="#0064e6">3</text>
        </g>
        <path d="M108 86H212" stroke="#0b2559" strokeWidth="2.5" strokeLinecap="round" /><rect x="162" y="89" width="23" height="20" rx="4" fill="#febf46" />
        <path d="M200 16q-8-10-19 2M181 18l1-8M181 18l8-1" fill="none" stroke="#febf46" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : game === 'coins' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <path d="M84 20h152v16a12 12 0 0 1-25.3 0a12 12 0 0 1-25.3 0a12 12 0 0 1-25.4 0a12 12 0 0 1-25.3 0a12 12 0 0 1-25.3 0a12 12 0 0 1-25.4 0z" fill="#fff" />
        <path d="M84 20h25.3v16a12 12 0 0 1-25.3 0zM134.7 20H160v16a12 12 0 0 1-25.3 0zM185.4 20h25.3v16a12 12 0 0 1-25.3 0z" fill="#0064e6" />
        <path d="M92 50V104M228 50V104" stroke="#3d98ff" strokeWidth="5" strokeLinecap="round" /><rect x="80" y="88" width="160" height="18" rx="6" fill="#febf46" />
        <circle cx="132" cy="71" r="15" fill="#ff9a3d" /><path d="M132 56q6-8 13-5q-4 8-13 5z" fill="#7fd1a8" />
        <circle cx="180" cy="66" r="20" fill="#dfe6f0" stroke="#7d8ba3" strokeWidth="3" /><text x="180" y="74" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0b2559">5</text>
        <circle cx="210" cy="75" r="11.5" fill="#f6cf6b" stroke="#a87812" strokeWidth="2.5" /><text x="210" y="80" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0b2559">10</text>
      </>
    ) : game === 'clock' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <g transform="translate(66 60)"><circle r="17" fill="#febf46" /><path d="M0-27V-34M0 27V34M-27 0H-34M27 0H34M19-19L24-24M-19-19L-24-24M19 19L24 24M-19 19L-24 24" stroke="#febf46" strokeWidth="5" strokeLinecap="round" /></g>
        <path d="M266 38a24 24 0 1 0 14 40a26 26 0 0 1-14-40z" fill="#dbeaff" />
        <circle cx="160" cy="60" r="48" fill="#fff" stroke="#febf46" strokeWidth="4" />
        <path d="M160 18V24M160 96V102M118 60H124M196 60H202" stroke="#0b2559" strokeWidth="4" strokeLinecap="round" />
        <path d="M160 60V28" stroke="#0b2559" strokeWidth="4" strokeLinecap="round" /><path d="M160 60L141 71" stroke="#0064e6" strokeWidth="8" strokeLinecap="round" /><circle cx="160" cy="60" r="5" fill="#febf46" stroke="#0b2559" strokeWidth="2" />
      </>
    ) : game === 'moths' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" /><rect x="96" width="66" height="120" fill="#d5ccb7" /><rect x="162" width="66" height="120" fill="#2c2724" />
        <path d="M108 8q4 24 0 52M140 40q-4 30 2 66M124 74q4 20 0 40" fill="none" stroke="#b9af99" strokeWidth="3" strokeLinecap="round" /><path d="M176 20q4 28 0 56M212 10q-4 24 2 50M196 78q4 18 0 34" fill="none" stroke="#4b443f" strokeWidth="3" strokeLinecap="round" />
        <path transform="translate(102 14) rotate(-14 30 22) scale(.85)" d="M30 14C24 5 9 3 2 8c0 10 6 16 14 18c-3 5-1 12 5 13c5 0 8-5 9-11c1 6 4 11 9 11c6-1 8-8 5-13c8-2 14-8 14-18c-7-5-22-3-28 6z" fill="#c6bca6" /><path transform="translate(104 68) rotate(12 30 22) scale(.85)" d="M30 14C24 5 9 3 2 8c0 10 6 16 14 18c-3 5-1 12 5 13c5 0 8-5 9-11c1 6 4 11 9 11c6-1 8-8 5-13c8-2 14-8 14-18c-7-5-22-3-28 6z" fill="#2c2724" /><path transform="translate(168 64) rotate(-10 30 22) scale(.85)" d="M30 14C24 5 9 3 2 8c0 10 6 16 14 18c-3 5-1 12 5 13c5 0 8-5 9-11c1 6 4 11 9 11c6-1 8-8 5-13c8-2 14-8 14-18c-7-5-22-3-28 6z" fill="#463f3a" /><path transform="translate(170 12) rotate(16 30 22) scale(.85)" d="M30 14C24 5 9 3 2 8c0 10 6 16 14 18c-3 5-1 12 5 13c5 0 8-5 9-11c1 6 4 11 9 11c6-1 8-8 5-13c8-2 14-8 14-18c-7-5-22-3-28 6z" fill="#e2dac7" />
        <g transform="translate(262 58)"><path d="M-26 6q-14 4-22 14q16 2 26-4z" fill="#80b8ff" /><ellipse rx="27" ry="22" fill="#80b8ff" /><circle cx="-10" cy="-20" r="16" fill="#80b8ff" /><path d="M-25-22l-15 6l15 5z" fill="#febf46" /><circle cx="-14" cy="-23" r="3" fill="#0b2559" /><path d="M-4 2q16-6 28 6q-14 12-28-6z" fill="#0064e6" /></g>
      </>
    ) : game === 'price' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <path d="M52 12V106H286" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
        <path d="M80 26L260 92" stroke="#80b8ff" strokeWidth="4" /><path d="M80 92L260 26" stroke="#febf46" strokeWidth="4" />
        <path d="M52 59H286" stroke="#fff" strokeWidth="2.5" strokeDasharray="1 7" strokeLinecap="round" />
        <path d="M68 82h15l10 10l-10 10h-15z" fill="#febf46" stroke="#0b2559" strokeWidth="2" /><path d="M113 65h15l10 10l-10 10h-15z" fill="#febf46" stroke="#0b2559" strokeWidth="2" /><path d="M203 32h15l10 10l-10 10h-15z" fill="#febf46" stroke="#0b2559" strokeWidth="2" /><path d="M248 16h15l10 10l-10 10h-15z" fill="#febf46" stroke="#0b2559" strokeWidth="2" />
        <g transform="translate(80 26)"><circle r="12" fill="#80b8ff" stroke="#fff" strokeWidth="2.5" /><circle cx="-4" cy="-2" r="1.9" fill="#0b2559" /><circle cx="4" cy="-2" r="1.9" fill="#0b2559" /><path d="M-5 3.5q5 4.5 10 0" fill="none" stroke="#0b2559" strokeWidth="2" strokeLinecap="round" /></g><g transform="translate(125 42)"><circle r="12" fill="#80b8ff" stroke="#fff" strokeWidth="2.5" /><circle cx="-4" cy="-2" r="1.9" fill="#0b2559" /><circle cx="4" cy="-2" r="1.9" fill="#0b2559" /><path d="M-5 3.5q5 4.5 10 0" fill="none" stroke="#0b2559" strokeWidth="2" strokeLinecap="round" /></g><g transform="translate(170 59)"><circle r="12" fill="#80b8ff" stroke="#fff" strokeWidth="2.5" /><circle cx="-4" cy="-2" r="1.9" fill="#0b2559" /><circle cx="4" cy="-2" r="1.9" fill="#0b2559" /><path d="M-5 3.5q5 4.5 10 0" fill="none" stroke="#0b2559" strokeWidth="2" strokeLinecap="round" /></g><g transform="translate(215 75)"><circle r="12" fill="#80b8ff" stroke="#fff" strokeWidth="2.5" /><circle cx="-4" cy="-2" r="1.9" fill="#0b2559" /><circle cx="4" cy="-2" r="1.9" fill="#0b2559" /><path d="M-5 3.5q5 4.5 10 0" fill="none" stroke="#0b2559" strokeWidth="2" strokeLinecap="round" /></g><g transform="translate(260 92)"><circle r="12" fill="#80b8ff" stroke="#fff" strokeWidth="2.5" /><circle cx="-4" cy="-2" r="1.9" fill="#0b2559" /><circle cx="4" cy="-2" r="1.9" fill="#0b2559" /><path d="M-5 3.5q5 4.5 10 0" fill="none" stroke="#0b2559" strokeWidth="2" strokeLinecap="round" /></g>
      </>
    ) : game === 'voice' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <path d="M34 60H286" stroke="#fff" strokeOpacity="0.3" strokeWidth="2" />
        <path d="M34 60q21 -34 42 0q21 34 42 0q21 -34 42 0q21 34 42 0q21 -34 42 0q21 34 42 0" fill="none" stroke="#80b8ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M34 60q10.5 -76 21 0q10.5 76 21 0q10.5 -76 21 0q10.5 76 21 0q10.5 -76 21 0q10.5 76 21 0q10.5 -76 21 0q10.5 76 21 0q10.5 -76 21 0q10.5 76 21 0q10.5 -76 21 0q10.5 76 21 0" fill="none" stroke="#febf46" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : game === 'trip' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <g stroke="#fff" strokeOpacity="0.16" strokeWidth="1.5"><path d="M104 20H232M104 48H232M104 76H232M136 12V102M168 12V102M200 12V102M232 12V102" /></g>
        <path d="M104 10V102H238" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M104 102L136 34H184L232 88" fill="none" stroke="#febf46" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <g fill="#fff" stroke="#80b8ff" strokeWidth="3.5"><circle cx="136" cy="34" r="6.5" /><circle cx="184" cy="34" r="6.5" /><circle cx="232" cy="88" r="6.5" /></g>
        <g fill="#80b8ff"><circle cx="30" cy="100" r="4" /><circle cx="52" cy="100" r="4" /><circle cx="74" cy="100" r="4" /><circle cx="258" cy="100" r="4" /><circle cx="272" cy="100" r="4" /><circle cx="286" cy="100" r="4" /></g>
      </>
    ) : game === 'peas' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <rect x="112" y="12" width="96" height="96" rx="12" fill="#16397f" stroke="#fff" strokeWidth="3" /><path d="M160 12V108M112 60H208" stroke="#fff" strokeWidth="2.5" strokeOpacity="0.7" />
        <g fill="#febf46" stroke="#0b2559" strokeWidth="1.5"><circle cx="136" cy="36" r="17" /><circle cx="184" cy="36" r="17" /><circle cx="136" cy="84" r="17" /><circle cx="54" cy="60" r="27" /></g>
        <path d={WAVY} transform="translate(184 84) scale(18)" fill="#80b8ff" stroke="#0b2559" strokeWidth="0.08" /><path d={WAVY} transform="translate(266 60) scale(28)" fill="#80b8ff" stroke="#0b2559" strokeWidth="0.05" />
        <g fontFamily="Rubik Variable, sans-serif" fontWeight="700" textAnchor="middle" fill="#0b2559" fontSize="15" direction="ltr"><text x="136" y="41">RR</text><text x="184" y="41">Rr</text><text x="136" y="89">Rr</text><text x="184" y="89">rr</text><text x="54" y="68" fontSize="22">R?</text><text x="266" y="67" fontSize="22">rr</text></g>
      </>
    ) : game === 'line' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <path d="M36 76H284" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><path d="M36 64V88M284 64V88" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M98 69V83M160 69V83M222 69V83" stroke="#8cc4ff" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M36 70Q67 26 98 70Q129 26 160 70Q191 26 222 70" fill="none" stroke="#febf46" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="222" cy="76" r="9" fill="#febf46" stroke="#0b2559" strokeWidth="3" />
        <g fontFamily="Rubik Variable, sans-serif" fontWeight="700" textAnchor="middle" fill="#fff" fontSize="18"><text x="36" y="109">0</text><text x="284" y="109">1</text></g>
        <rect x="236" y="8" width="38" height="48" rx="11" fill="#febf46" /><g fontFamily="Rubik Variable, sans-serif" fontWeight="700" textAnchor="middle" fill="#0b2559" fontSize="18"><text x="255" y="28">3</text><text x="255" y="50">4</text></g><path d="M247 32H263" stroke="#0b2559" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ) : game === 'moon' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <g stroke="#febf46" strokeWidth="3.5" strokeLinecap="round" fill="none"><path d="M28 36h30m-8 -7l8 7l-8 7M28 84h30m-8 -7l8 7l-8 7" /></g>
        <circle cx="130" cy="60" r="44" fill="none" stroke="#dbeaff" strokeOpacity={0.6} strokeWidth="2.5" strokeDasharray="7 7" />
        <circle cx="130" cy="60" r="17" fill="#1d3a78" /><path d="M130 43a17 17 0 0 0 0 34Z" fill="#3d98ff" /><circle cx="130" cy="60" r="17" fill="none" stroke="#fff" strokeWidth="2.5" />
        <circle cx="130" cy="104" r="11" fill="#1d3a78" /><path d="M130 93a11 11 0 0 0 0 22Z" fill="#fff6dc" /><circle cx="130" cy="104" r="11" fill="none" stroke="#fff" strokeWidth="2" />
        <g transform="translate(246 60)"><circle r="38" fill="#17305f" stroke="#fff" strokeOpacity={0.5} strokeWidth="2" /><path d="M0 -38A38 38 0 0 1 0 38Z" fill="#fff6dc" /><g fill="#d9cda6"><circle cx="13" cy="-14" r="6.5" /><circle cx="22" cy="6" r="5" /><circle cx="9" cy="17" r="4" /></g></g>
      </>
    ) : game === 'ten' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <rect x="80" y="28" width="160" height="64" rx="8" fill="none" stroke="#dbeaff" strokeWidth="3" /><path d="M80 60H240M112 28V92M144 28V92M176 28V92M208 28V92" stroke="#dbeaff" strokeOpacity={0.5} strokeWidth="2" />
        <g fill="#3d98ff"><circle cx="96" cy="44" r="10.5" /><circle cx="128" cy="44" r="10.5" /><circle cx="160" cy="44" r="10.5" /><circle cx="192" cy="44" r="10.5" /><circle cx="224" cy="44" r="10.5" /><circle cx="96" cy="76" r="10.5" /><circle cx="128" cy="76" r="10.5" /></g>
        <g fill="#febf46"><circle cx="160" cy="76" r="10.5" /><circle cx="192" cy="76" r="10.5" /><circle cx="262" cy="50" r="10.5" /></g>
        <path d="M250 60C240 66 234 70 228 74" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" />
      </>
    ) : game === 'parts' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <path d="M112 14C150 8 196 24 200 58C202 92 164 110 118 108C74 106 48 88 50 58C52 32 80 18 112 14Z" fill="#a9d2ff" stroke="#fff" strokeWidth="5" />
        <circle cx="98" cy="58" r="24" fill="#b9a7ff" stroke="#0b2559" strokeWidth="2.5" /><circle cx="105" cy="51" r="7" fill="#5b3fc4" />
        <g transform="translate(158 44) rotate(28)"><rect x="-18" y="-9.5" width="36" height="19" rx="9.5" fill="#ff8f7a" stroke="#0b2559" strokeWidth="2.5" /><path d="M-11 4V-3Q-8 -7 -5 -3V3Q-2 7 1 3V-3Q4 -7 7 -3V3" fill="none" stroke="#0b2559" strokeWidth="2" strokeLinecap="round" /></g>
        <g fill="none" stroke="#0f8a5f" strokeWidth="4.5" strokeLinecap="round"><path d="M132 80q17 9 34 -2M135 88q14 7 27 -2" /></g>
        <path d="M174 46H232" stroke="#febf46" strokeWidth="3" strokeLinecap="round" /><rect x="232" y="28" width="58" height="36" rx="18" fill="#febf46" /><text x="261" y="54" fontFamily="Rubik Variable, sans-serif" fontSize="23" fontWeight="700" textAnchor="middle" fill="#0b2559">?</text>
      </>
    ) : game === 'push' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <path d="M34 92H286" stroke="#dbeaff" strokeWidth="3" strokeLinecap="round" />
        <g fill="#dbeaff"><circle cx="124" cy="104" r="4" /><circle cx="98" cy="104" r="4" fillOpacity={0.75} /><circle cx="76" cy="104" r="4" fillOpacity={0.5} /><circle cx="58" cy="104" r="4" fillOpacity={0.3} /></g>
        <rect x="134" y="48" width="44" height="42" rx="9" fill="#fff" />
        <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M188 69H252M238 55L253 69L238 83" stroke="#febf46" strokeWidth="8" /><path d="M124 69H92M102 59L91 69L102 79" stroke="#3d98ff" strokeWidth="6" /></g>
      </>
    ) : game === 'sides' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <g fontFamily="Rubik Variable, sans-serif" fontSize="13" fontWeight="700" textAnchor="middle">
          <g stroke="#dbeaff" strokeWidth="3"><path d="M40 34H70M40 60H70M40 87H76" /><path d="M40 91H76" /><path d="M224 46L208 60M224 46L240 60M276 78L260 92M276 78L292 92" /></g>
          <g fill="#fff"><circle cx="40" cy="34" r="11" /><circle cx="70" cy="34" r="11" /><circle cx="40" cy="60" r="11" /><circle cx="70" cy="60" r="11" /><circle cx="208" cy="60" r="11" /><circle cx="240" cy="60" r="11" /><circle cx="260" cy="92" r="11" /><circle cx="292" cy="92" r="11" /></g>
          <g fill="#ff9d8f"><circle cx="40" cy="89" r="14" /><circle cx="76" cy="89" r="14" /><circle cx="224" cy="42" r="14" /><circle cx="276" cy="74" r="14" /></g>
          <g fill="#0b2559"><text x="40" y="38.5">H</text><text x="70" y="38.5">H</text><text x="40" y="64.5">H</text><text x="70" y="64.5">H</text><text x="208" y="64.5">H</text><text x="240" y="64.5">H</text><text x="260" y="96.5">H</text><text x="292" y="96.5">H</text><text x="40" y="93.5">O</text><text x="76" y="93.5">O</text><text x="224" y="46.5">O</text><text x="276" y="78.5">O</text></g>
        </g>
        <path d="M124 62H168M156 50L169 62L156 74" fill="none" stroke="#febf46" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : game === 'where' ? (
      <>
        <rect width="320" height="120" fill="#0b2559" />
        <circle cx="160" cy="66" r="46" fill="#0064e6" />
        <g fill="none" stroke="#80b8ff" strokeOpacity={0.7} strokeWidth="2">
          <ellipse cx="160" cy="66" rx="18" ry="46" /><path d="M160 20V112M114 66H206M121 42H199M121 90H199" />
        </g>
        <path d="M54 88C 84 30, 132 22, 172 52" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" />
        <circle cx="54" cy="88" r="5" fill="#fff" />
        <path d="M178 56C174 44 164 38 164 27A14 14 0 0 1 192 27C192 38 182 44 178 56Z" fill="#febf46" stroke="#0b2559" strokeWidth="2.5" strokeLinejoin="round" /><circle cx="178" cy="27" r="5" fill="#0b2559" />
      </>
    ) : game === 'glide' ? (
      <>
        <defs><linearGradient id="g-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3d98ff" /><stop offset="1" stopColor="#003ef0" /></linearGradient></defs>
        <rect width="320" height="120" fill="url(#g-sky)" />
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
        <defs><linearGradient id="g-road" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3d98ff" /><stop offset="1" stopColor="#006ad6" /></linearGradient></defs>
        <rect width="320" height="120" fill="url(#g-road)" />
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
