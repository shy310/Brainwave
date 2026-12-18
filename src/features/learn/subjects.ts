import { Calculator, FlaskConical, Globe2, Landmark, Laptop, TrendingUp, type IconType } from '@/ui/icons';
import type { Subject } from '@shared/curriculum';

/**
 * Each subject's identity in the BrainWave system: an icon, its colour field
 * (`field`: the card's illustrated header, carrying white art), a soft tint for
 * chips and small badges, and the icon-tile gradient used in lists.
 * Every field passes 4.5:1 with white text (headers carry titles on them).
 * Maths blue and purple, Science mint, Geography teal, History amber,
 * Coding purple, Economics navy and gold.
 */
export const SUBJECT_META: Record<Subject, { icon: IconType; tint: string; soft: string; field: string }> = {
  math: { icon: Calculator, tint: 'from-brand-500 to-violet-600', field: 'bg-[linear-gradient(135deg,#0064e6,#003ef0)]', soft: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' },
  science: { icon: FlaskConical, tint: 'from-teal-400 to-teal-700', field: 'bg-[linear-gradient(135deg,#006ad6,#003176)]', soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200' },
  geography: { icon: Globe2, tint: 'from-teal-400 to-teal-600', field: 'bg-[linear-gradient(135deg,#0a6ff0,#0050c0)]', soft: 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200' },
  history: { icon: Landmark, tint: 'from-amber-400 to-amber-500', field: 'bg-[linear-gradient(135deg,#003ef0,#002b96)]', soft: 'bg-amber-50 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200' },
  coding: { icon: Laptop, tint: 'from-violet-500 to-violet-700', field: 'bg-[linear-gradient(135deg,#1f52f5,#003176)]', soft: 'bg-violet-50 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200' },
  economics: { icon: TrendingUp, tint: 'from-brand-800 to-brand-950', field: 'bg-[linear-gradient(135deg,#003176,#0b2559)]', soft: 'bg-accent-200 text-accent-600 dark:bg-accent-600/20 dark:text-accent-300' },
};
