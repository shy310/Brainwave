import { Calculator, FlaskConical, Globe2, Landmark, Laptop, TrendingUp, type IconType } from '@/ui/icons';
import type { Subject } from '@shared/curriculum';

/** Each subject's sign and its small colour, only for its cover and labels. White art and white words on it pass 4.5:1. */
export const SUBJECT_META: Record<Subject, { icon: IconType; field: string }> = {
  math: { icon: Calculator, field: 'bg-[#0064e6]' },
  science: { icon: FlaskConical, field: 'bg-[#0b6fc0]' },
  geography: { icon: Globe2, field: 'bg-[#3a48c4]' },
  history: { icon: Landmark, field: 'bg-[#a62f6b]' },
  coding: { icon: Laptop, field: 'bg-[#5b3fcb]' },
  economics: { icon: TrendingUp, field: 'bg-[#16397d]' },
};
