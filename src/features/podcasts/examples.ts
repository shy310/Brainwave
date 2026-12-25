import type { Locale } from '@shared/locales';
import type { PodcastScript } from '@shared/podcast';

/** The episodes that come with the app, by the id in their address. */
export const EXAMPLE_IDS = ['example', 'example-pump', 'example-puddle', 'example-positive'];

export const isExample = (id: string) => EXAMPLE_IDS.includes(id);

export const loadExample = async (id: string, locale: Locale): Promise<{ script: PodcastScript; others: { to: string; title: string }[] }> => {
  const [{ PODCAST_EXAMPLES }, { PUMP_EPISODE }, { PUDDLE_EPISODE }, { POSITIVE_EPISODE }] = await Promise.all([import('@shared/examples/podcasts'), import('@shared/examples/pump'), import('@shared/examples/puddle'), import('@shared/examples/positive')]);
  const scripts = [PODCAST_EXAMPLES[locale], PUMP_EPISODE[locale], PUDDLE_EPISODE[locale], POSITIVE_EPISODE[locale]];
  return {
    script: scripts[EXAMPLE_IDS.indexOf(id)],
    others: EXAMPLE_IDS.map((x, i) => ({ id: x, to: `/podcasts/${x}`, title: scripts[i].title })).filter((x) => x.id !== id),
  };
};
