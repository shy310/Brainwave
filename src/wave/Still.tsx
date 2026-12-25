import { useMemo } from 'react';
import type { Feeling } from './bus';
import { FEELINGS, REST, SPARK, body, eye, hollow, lit, sparkHome } from './shape';

/** Wave standing still inside a drawing (a scene of a lesson, a picture in a game). The living one stays away from such a page. */
export const WaveStill = ({ feeling, size = 96, className }: { feeling?: Feeling; size?: number | string; className?: string }) => {
  const d = useMemo(() => {
    const q = { ...REST, ...(feeling && FEELINGS[feeling]) }, [x, y] = sparkHome(q);
    return { body: body(q), lit: lit(q), hollow: hollow(q), eyes: [eye(q, 0, 0), eye(q, 1, 0)], spark: `translate(${x + q.sx} ${y + q.sy}) scale(${q.ss})` };
  }, [feeling]);
  const clip = `still-${feeling ?? 'calm'}`;
  return (
    <svg viewBox="-70 -146 146 150" width={size} height={size} className={className} style={{ width: size, height: size }} aria-hidden="true" data-feeling={feeling}>
      <clipPath id={clip}><path d={d.body} /></clipPath>
      <path d={d.body} fill="#003ef0" /><path d={d.lit} fill="#007efd" clipPath={`url(#${clip})`} /><path d={d.hollow} fill="#003ef0" />
      {d.eyes.map((e, i) => <path key={i} d={e} fill="#fff" />)}
      <path d={SPARK} fill="#febf46" transform={d.spark} />
    </svg>
  );
};
