import {
  BookOpen, CalendarClock, House, CalendarDays, CalendarRange, Clapperboard, ClipboardCheck, Gamepad2, Headphones, Languages, Layers, MessageCircle,
  Mic, Network, ScrollText, Search, Settings, Target, Users, type IconType,
} from '@/ui/icons';

/**
 * Each BrainWave tool's identity, the way each subject has one (learn/subjects.ts):
 * an icon, a coloured `field` for its page header, a `soft` tint for chips and
 * small badges, and a `tile` gradient for icon tiles in lists.
 *
 * Every tool lives inside the logo's colours: Drop Blue is BrainWave itself
 * (lectures, learning, search), bright blue the planning and practice tools,
 * Deep Blue discovery (podcasts, review, concept maps, grading), Wordmark Navy
 * the tutor and settings, and Sparkle Yellow the big moments (exams, cheat
 * sheets, games). Mint and coral are kept for right and wrong only.
 *
 * Every `field` passes 4.5:1 with white text, except sunshine fields, which carry
 * navy ink (`onField`).
 */
export type Tool =
  | 'home' | 'learn' | 'lectures' | 'videos' | 'podcasts' | 'tutor' | 'review' | 'practice' | 'exams' | 'calendar'
  | 'schedule' | 'games' | 'groups' | 'grader' | 'search' | 'settings' | 'conceptMap' | 'cheatSheet' | 'words';

export interface ToolMeta {
  icon: IconType;
  /** The header field: a gradient that carries `onField` text. */
  field: string;
  /** Text colour on the field. */
  onField: string;
  /** Soft chip / badge on a surface. */
  soft: string;
  /** IconTile gradient. */
  tile: string;
  /** The field's art colour (sparks, the brainwave). */
  spark: string;
  /** The tool's ink: its icon on a white tile, its accents on surfaces (AA on white). */
  hue: string;
}

const white = 'text-white';
const navy = 'text-brand-950';

export const TOOL_META: Record<Tool, ToolMeta> = {
  home: { icon: House, hue: '#003ef0', field: 'bg-[linear-gradient(135deg,#0064e6,#0039b0)]', onField: white, spark: '#febf46',
    soft: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200', tile: 'from-brand-400 to-brand-700' },
  learn: { icon: BookOpen, hue: '#003ef0', field: 'bg-[linear-gradient(135deg,#0064e6,#0039b0)]', onField: white, spark: '#febf46',
    soft: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200', tile: 'from-brand-400 to-brand-700' },
  lectures: { icon: Mic, hue: '#003ef0', field: 'bg-[linear-gradient(135deg,#0064e6,#0039b0)]', onField: white, spark: '#febf46',
    soft: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200', tile: 'from-brand-400 to-brand-700' },
  tutor: { icon: MessageCircle, hue: '#003176', field: 'bg-[linear-gradient(135deg,#003176,#0b2559)]', onField: white, spark: '#3d98ff',
    soft: 'bg-brand-100 text-brand-900 dark:bg-brand-900/50 dark:text-brand-100', tile: 'from-brand-600 to-brand-900' },
  videos: { icon: Clapperboard, hue: '#0057b0', field: 'bg-[linear-gradient(135deg,#006ad6,#003176)]', onField: white, spark: '#febf46',
    soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200', tile: 'from-teal-400 to-teal-700' },
  podcasts: { icon: Headphones, hue: '#0034c4', field: 'bg-[linear-gradient(135deg,#003ef0,#002b96)]', onField: white, spark: '#febf46',
    soft: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200', tile: 'from-violet-500 to-violet-800' },
  review: { icon: Layers, hue: '#0034c4', field: 'bg-[linear-gradient(135deg,#003ef0,#002b96)]', onField: white, spark: '#febf46',
    soft: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200', tile: 'from-violet-500 to-violet-800' },
  practice: { icon: Target, hue: '#0057b0', field: 'bg-[linear-gradient(135deg,#006ad6,#003176)]', onField: white, spark: '#febf46',
    soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200', tile: 'from-teal-400 to-teal-700' },
  exams: { icon: CalendarClock, hue: '#8a5800', field: 'bg-[linear-gradient(135deg,#febf46,#f9aa1e)]', onField: navy, spark: '#0064e6',
    soft: 'bg-accent-200 text-accent-600 dark:bg-accent-600/20 dark:text-accent-300', tile: 'from-accent-400 to-accent-500' },
  calendar: { icon: CalendarDays, hue: '#0057b0', field: 'bg-[linear-gradient(135deg,#006ad6,#003176)]', onField: white, spark: '#febf46',
    soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200', tile: 'from-teal-400 to-teal-700' },
  schedule: { icon: CalendarRange, hue: '#0057b0', field: 'bg-[linear-gradient(135deg,#006ad6,#003176)]', onField: white, spark: '#febf46',
    soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200', tile: 'from-teal-400 to-teal-700' },
  words: { icon: Languages, hue: '#0057b0', field: 'bg-[linear-gradient(135deg,#006ad6,#003176)]', onField: white, spark: '#febf46',
    soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200', tile: 'from-teal-400 to-teal-700' },
  games: { icon: Gamepad2, hue: '#8a5800', field: 'bg-[linear-gradient(135deg,#febf46,#f9aa1e)]', onField: navy, spark: '#0064e6',
    soft: 'bg-accent-200 text-accent-600 dark:bg-accent-600/20 dark:text-accent-300', tile: 'from-accent-400 to-accent-500' },
  groups: { icon: Users, hue: '#0057b0', field: 'bg-[linear-gradient(135deg,#006ad6,#003176)]', onField: white, spark: '#febf46',
    soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200', tile: 'from-teal-400 to-teal-700' },
  grader: { icon: ClipboardCheck, hue: '#0034c4', field: 'bg-[linear-gradient(135deg,#003ef0,#002b96)]', onField: white, spark: '#febf46',
    soft: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200', tile: 'from-violet-500 to-violet-800' },
  search: { icon: Search, hue: '#003ef0', field: 'bg-[linear-gradient(135deg,#0064e6,#0039b0)]', onField: white, spark: '#febf46',
    soft: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200', tile: 'from-brand-400 to-brand-700' },
  settings: { icon: Settings, hue: '#003176', field: 'bg-[linear-gradient(135deg,#003176,#0b2559)]', onField: white, spark: '#3d98ff',
    soft: 'bg-surface-2 text-fg', tile: 'from-brand-600 to-brand-900' },
  conceptMap: { icon: Network, hue: '#0034c4', field: 'bg-[linear-gradient(135deg,#003ef0,#002b96)]', onField: white, spark: '#febf46',
    soft: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200', tile: 'from-violet-500 to-violet-800' },
  cheatSheet: { icon: ScrollText, hue: '#8a5800', field: 'bg-[linear-gradient(135deg,#febf46,#f9aa1e)]', onField: navy, spark: '#0064e6',
    soft: 'bg-accent-200 text-accent-600 dark:bg-accent-600/20 dark:text-accent-300', tile: 'from-accent-400 to-accent-500' },
};
