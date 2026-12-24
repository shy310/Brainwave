import type { Locale } from '@shared/locales';
import { prepareLesson, type VideoLesson } from '@shared/videoLesson';

/** Three lessons come with the app, so a new student can see one before making one: how things move, geometry, and a map. */
export const EXAMPLE_IDS = ['example', 'example-corner', 'example-summer'];

export const loadExample = async (id: string, locale: Locale): Promise<{ lesson: VideoLesson; others: { to: string; title: string }[] }> => {
  const [{ LESSON_EXAMPLES, fullLesson }, { CORNER_LESSON }, { SUMMER_LESSON }] = await Promise.all([import('@shared/examples/lessons'), import('@shared/examples/corner'), import('@shared/examples/summer')]);
  const drafts = [LESSON_EXAMPLES[locale], CORNER_LESSON[locale], SUMMER_LESSON[locale]];
  return {
    lesson: prepareLesson(fullLesson(drafts[EXAMPLE_IDS.indexOf(id)]), locale).lesson,
    others: EXAMPLE_IDS.map((x, i) => ({ id: x, to: `/videos/${x}`, title: drafts[i].title })).filter((x) => x.id !== id),
  };
};
