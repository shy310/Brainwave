import {
  BookOpen, Calculator, Laptop, CalendarClock, House, CalendarDays, CalendarRange, Clapperboard, ClipboardCheck, Compass, Dumbbell, Gamepad2, Headphones, Languages, Layers, MessageCircle,
  Library, Network, PenLine, ScrollText, Search, Settings, Target, Users, type IconType,
} from '@/ui/icons';

export type Tool =
  | 'home' | 'learn' | 'lectures' | 'videos' | 'podcasts' | 'tutor' | 'review' | 'practice' | 'exams' | 'calendar'
  | 'schedule' | 'study' | 'explore' | 'essays' | 'math' | 'code' | 'games' | 'groups' | 'grader' | 'search' | 'settings' | 'conceptMap' | 'cheatSheet' | 'words';

/** A colour: the pale field a tool lies on, and the strong one behind its sign. */
export type Hue = 'blue' | 'teal' | 'grape' | 'rose' | 'mint';
export const HUES: Record<Hue, { field: string; sign: string }> = {
  blue: { field: 'bg-tint-blue', sign: 'bg-brand-600' }, teal: { field: 'bg-tint-teal', sign: 'bg-teal-deep' }, grape: { field: 'bg-tint-grape', sign: 'bg-grape-deep' },
  rose: { field: 'bg-tint-rose', sign: 'bg-rose-deep' }, mint: { field: 'bg-tint-mint', sign: 'bg-mint-deep' },
};

/** Each tool's sign and colour, the same everywhere, so a student finds it by its look. */
export const TOOL_META: Record<Tool, { icon: IconType; hue: Hue }> = {
  home: { icon: House, hue: 'blue' },
  learn: { icon: BookOpen, hue: 'blue' },
  lectures: { icon: Library, hue: 'blue' },
  tutor: { icon: MessageCircle, hue: 'teal' },
  videos: { icon: Clapperboard, hue: 'rose' },
  podcasts: { icon: Headphones, hue: 'mint' },
  review: { icon: Layers, hue: 'blue' },
  practice: { icon: Target, hue: 'rose' },
  exams: { icon: CalendarClock, hue: 'mint' },
  calendar: { icon: CalendarDays, hue: 'teal' },
  schedule: { icon: CalendarRange, hue: 'teal' },
  words: { icon: Languages, hue: 'grape' },
  games: { icon: Gamepad2, hue: 'mint' },
  groups: { icon: Users, hue: 'teal' },
  grader: { icon: ClipboardCheck, hue: 'grape' },
  search: { icon: Search, hue: 'blue' },
  study: { icon: Dumbbell, hue: 'blue' },
  explore: { icon: Compass, hue: 'blue' },
  essays: { icon: PenLine, hue: 'rose' },
  math: { icon: Calculator, hue: 'blue' },
  code: { icon: Laptop, hue: 'teal' },
  settings: { icon: Settings, hue: 'blue' },
  conceptMap: { icon: Network, hue: 'teal' },
  cheatSheet: { icon: ScrollText, hue: 'mint' },
};
