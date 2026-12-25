import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { partsOf } from '@shared/circuit';
import { circuitOf, type LessonScene, type Stage } from '@shared/videoLesson';
import { CircuitDrawing } from './CircuitDrawing';
import { useStill } from './ink';

/** The circuit of a lesson: 1–3 states, each with the same parts where they were, and what is new. */
export const Circuit = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const plans = useMemo(() => key.split('\n').map((x) => circuitOf(x)!), [key]);
  const isStill = useStill(stage.shown);
  const at = Math.max(0, scene.items.findLastIndex((it) => stage.shown.has(it.id))), item = scene.items[at];
  const before = new Set(at ? partsOf(plans[at - 1].net).map((p) => p.id) : []);
  if (!stage.shown.has(item.id)) return null;
  const come = !isStill(item.id);
  return (
    <>
      <svg viewBox="0 0 100 50" direction="ltr" className={cn('absolute inset-0 size-full overflow-visible', come && at === 0 && 'stage-fade')} aria-hidden="true" data-testid="circuit" data-circuit={item.text}>
        <CircuitDrawing circuit={plans[at]} most={(scene.most as [number, number] | undefined) ?? [1, 1]} show={{ amps: stage.shown.has('amps'), volts: stage.shown.has('volts'), lit: stage.focus }}
          isNew={(id) => come && at > 0 && !before.has(id)} fresh={come && at > 0 ? item.id : ''} russian={/[\u0400-\u04ff]/.test(scene.say)} />
      </svg>
    </>
  );
};
