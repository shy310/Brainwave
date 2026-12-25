import type { Locale } from '@shared/locales';
import { prepareLesson, type VideoLesson } from '@shared/videoLesson';

/** Seventeen lessons come with the app, so a new student can see one before making one: how things move, geometry, a map, molecules, a program, a circuit, forces, genes, chance, the heart, the moon, the seasons, a walk, sound, a market, and evolution. */
export const EXAMPLE_IDS = ['example', 'example-corner', 'example-summer', 'example-flame', 'example-loop', 'example-lights', 'example-push', 'example-peas', 'example-six', 'example-heart', 'example-moon', 'example-seasons', 'example-walk', 'example-hum', 'example-tickets', 'example-pill', 'example-night'];

export const loadExample = async (id: string, locale: Locale): Promise<{ lesson: VideoLesson; others: { to: string; title: string }[] }> => {
  const [{ LESSON_EXAMPLES, fullLesson }, { CORNER_LESSON }, { SUMMER_LESSON }, { FLAME_LESSON }, { LOOP_LESSON }, { LIGHTS_LESSON }, { PUSH_LESSON }, { PEAS_LESSON }, { SIX_LESSON }, { HEART_LESSON }, { MOON_LESSON }, { SEASONS_LESSON }, { WALK_LESSON }, { HUM_LESSON }, { TICKETS_LESSON }, { PILL_LESSON }, { NIGHT_LESSON }] = await Promise.all([import('@shared/examples/lessons'), import('@shared/examples/corner'), import('@shared/examples/summer'), import('@shared/examples/flame'), import('@shared/examples/loop'), import('@shared/examples/lights'), import('@shared/examples/push'), import('@shared/examples/peas'), import('@shared/examples/six'), import('@shared/examples/heart'), import('@shared/examples/moon'), import('@shared/examples/seasons'), import('@shared/examples/walk'), import('@shared/examples/hum'), import('@shared/examples/tickets'), import('@shared/examples/pill'), import('@shared/examples/night')]);
  const drafts = [LESSON_EXAMPLES[locale], CORNER_LESSON[locale], SUMMER_LESSON[locale], FLAME_LESSON[locale], LOOP_LESSON[locale], LIGHTS_LESSON[locale], PUSH_LESSON[locale], PEAS_LESSON[locale], SIX_LESSON[locale], HEART_LESSON[locale], MOON_LESSON[locale], SEASONS_LESSON[locale], WALK_LESSON[locale], HUM_LESSON[locale], TICKETS_LESSON[locale], PILL_LESSON[locale], NIGHT_LESSON[locale]];
  return {
    lesson: prepareLesson(fullLesson(drafts[EXAMPLE_IDS.indexOf(id)]), locale).lesson,
    others: EXAMPLE_IDS.map((x, i) => ({ id: x, to: `/videos/${x}`, title: drafts[i].title })).filter((x) => x.id !== id),
  };
};
