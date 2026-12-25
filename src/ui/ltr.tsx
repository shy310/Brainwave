import type { ReactNode } from 'react';
import { mathRuns } from '@/lib/mathRuns';

/** Text for the page, with maths in it kept from left to right. Needed for everything a teacher, a student or the AI may have written. */
export const ltr = (text: string): ReactNode => {
  const pieces = mathRuns(text);
  return pieces.some((p) => p.math) ? pieces.map((p, i) => (p.math ? <bdi key={i} dir="ltr">{p.text}</bdi> : p.text)) : text;
};
