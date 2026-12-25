import { useMemo } from 'react';
import type { Pushed, Scale } from '@shared/forces';
import { parseBeats } from '@shared/speech';
import { forcesOf, type LessonScene, type Stage } from '@shared/videoLesson';
import { ForcesDrawing } from './ForcesDrawing';
import { useStill } from './ink';

/** The forces of a lesson: 1–3 states, each standing still until the voice lets it go. */
export const Forces = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const all = useMemo(() => key.split('\n').map((x) => forcesOf(x)!), [key]);
  // A force that the voice calls by its name comes when it's called; the others are there from the start.
  const called = useMemo(() => new Set(parseBeats(scene.say).flatMap((b) => b.cues).map((c) => c.id)), [scene.say]);
  const isStill = useStill(stage.shown);
  const at = Math.max(0, scene.items.findLastIndex((it) => stage.shown.has(it.id))), item = scene.items[at], pushed: Pushed = all[at];
  if (!stage.shown.has(item.id)) return null;
  return (
    <ForcesDrawing pushed={pushed} scale={(scene.scale as Scale | undefined) ?? [1, 1, 1, 1]} going={stage.shown.has('go') || stage.shown.has('speed')} icon={item.icon} russian={/[\u0400-\u04ff]/.test(scene.say)}
      seen={(id) => !called.has(id) || stage.shown.has(id)} net={stage.shown.has('net')} lit={stage.focus} still={(id) => isStill(id || item.id)} />
  );
};
