import type { Locale } from '@shared/locales';
import type { PodcastScript } from '@shared/podcast';
import { EXAMPLE_IDS } from './exampleIds';

export { EXAMPLE_IDS };

export const isExample = (id: string) => EXAMPLE_IDS.includes(id);

export const loadExample = async (id: string, locale: Locale): Promise<{ script: PodcastScript; others: { to: string; title: string }[] }> => {
  const [{ PODCAST_EXAMPLES }, { PUMP_EPISODE }, { PUDDLE_EPISODE }, { POSITIVE_EPISODE }, { SONGS_EPISODE }, { FIFTEEN_EPISODE }] = await Promise.all([import('@shared/examples/podcasts'), import('@shared/examples/pump'), import('@shared/examples/puddle'), import('@shared/examples/positive'), import('@shared/examples/songs'), import('@shared/examples/fifteen')]);
  const scripts = [PODCAST_EXAMPLES[locale], PUMP_EPISODE[locale], PUDDLE_EPISODE[locale], POSITIVE_EPISODE[locale], SONGS_EPISODE[locale], FIFTEEN_EPISODE[locale]];
  return {
    script: scripts[EXAMPLE_IDS.indexOf(id)],
    others: EXAMPLE_IDS.map((x, i) => ({ id: x, to: `/podcasts/${x}`, title: scripts[i].title })).filter((x) => x.id !== id),
  };
};
