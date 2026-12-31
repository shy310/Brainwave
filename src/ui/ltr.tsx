import { Fragment, type ReactNode } from 'react';
import { ARROW, arrowsTurn } from '@/lib/arrows';
import { mathRuns } from '@/lib/mathRuns';

/** „Heart → lungs” in Hebrew or Arabic is read to the left, so the arrow is drawn the other way. The letter stays the same, for copying and highlighting. */
const turned = (text: string): ReactNode => text.split(ARROW).map((x, i) => (i % 2 ? <span key={i} data-turned className="inline-block -scale-x-100">{x}</span> : x));

/** Text for the page, with maths in it kept from left to right. Needed for everything a teacher, a student or the AI may have written. */
export const ltr = (text: string): ReactNode => {
  const pieces = mathRuns(text), rtl = arrowsTurn(text);
  if (!pieces.some((p) => p.math) && !rtl) return text;
  return pieces.map((p, i) => (p.math ? <bdi key={i} dir="ltr">{p.text}</bdi> : rtl ? <Fragment key={i}>{turned(p.text)}</Fragment> : p.text));
};
