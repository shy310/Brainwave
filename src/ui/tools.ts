import {
  BookOpen, CalendarClock, House, CalendarDays, CalendarRange, Clapperboard, ClipboardCheck, Gamepad2, Headphones, Languages, Layers, MessageCircle,
  Library, Network, ScrollText, Search, Settings, Target, Users, type IconType,
} from '@/ui/icons';

export type Tool =
  | 'home' | 'learn' | 'lectures' | 'videos' | 'podcasts' | 'tutor' | 'review' | 'practice' | 'exams' | 'calendar'
  | 'schedule' | 'games' | 'groups' | 'grader' | 'search' | 'settings' | 'conceptMap' | 'cheatSheet' | 'words';

/** Each tool's sign, the same everywhere. A tool has no colour of its own: colour belongs to the student's subjects. */
export const TOOL_META: Record<Tool, { icon: IconType }> = {
  home: { icon: House },
  learn: { icon: BookOpen },
  lectures: { icon: Library },
  tutor: { icon: MessageCircle },
  videos: { icon: Clapperboard },
  podcasts: { icon: Headphones },
  review: { icon: Layers },
  practice: { icon: Target },
  exams: { icon: CalendarClock },
  calendar: { icon: CalendarDays },
  schedule: { icon: CalendarRange },
  words: { icon: Languages },
  games: { icon: Gamepad2 },
  groups: { icon: Users },
  grader: { icon: ClipboardCheck },
  search: { icon: Search },
  settings: { icon: Settings },
  conceptMap: { icon: Network },
  cheatSheet: { icon: ScrollText },
};
