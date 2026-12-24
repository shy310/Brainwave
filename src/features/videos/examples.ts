import type { Locale } from '@shared/locales';
import { prepareLesson, type VideoLesson } from '@shared/videoLesson';

/** Nine lessons come with the app, so a new student can see one before making one: how things move, geometry, a map, molecules, a program, a circuit, forces, genes, and chance. */
export const EXAMPLE_IDS = ['example', 'example-corner', 'example-summer', 'example-flame', 'example-loop', 'example-lights', 'example-push', 'example-peas', 'example-six'];

export const loadExample = async (id: string, locale: Locale): Promise<{ lesson: VideoLesson; others: { to: string; title: string }[] }> => {
  const [{ LESSON_EXAMPLES, fullLesson }, { CORNER_LESSON }, { SUMMER_LESSON }, { FLAME_LESSON }, { LOOP_LESSON }, { LIGHTS_LESSON }, { PUSH_LESSON }, { PEAS_LESSON }, { SIX_LESSON }] = await Promise.all([import('@shared/examples/lessons'), import('@shared/examples/corner'), import('@shared/examples/summer'), import('@shared/examples/flame'), import('@shared/examples/loop'), import('@shared/examples/lights'), import('@shared/examples/push'), import('@shared/examples/peas'), import('@shared/examples/six')]);
  const drafts = [LESSON_EXAMPLES[locale], CORNER_LESSON[locale], SUMMER_LESSON[locale], FLAME_LESSON[locale], LOOP_LESSON[locale], LIGHTS_LESSON[locale], PUSH_LESSON[locale], PEAS_LESSON[locale], SIX_LESSON[locale]];
  return {
    lesson: prepareLesson(fullLesson(drafts[EXAMPLE_IDS.indexOf(id)]), locale).lesson,
    others: EXAMPLE_IDS.map((x, i) => ({ id: x, to: `/videos/${x}`, title: drafts[i].title })).filter((x) => x.id !== id),
  };
};
