import { useI18n } from '@/i18n';
import { ToolHero } from '@/ui/PageHeader';
import { Break } from '@/features/home/Break';
import { HUB_TEXTS } from './hubTexts';
import { Tile } from './Tile';

/** Something new: every subject, lessons to watch, talk to listen to. Games are a break, so they come last. */
export default function ExplorePage() {
  const { t, locale } = useI18n(), tx = HUB_TEXTS[locale].explore;
  return (
    <div className="space-y-8">
      <ToolHero tool="explore" title={tx.title} subtitle={tx.body} />
      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:auto-rows-fr md:grid-cols-3">
        <Tile to="/learn" tool="learn" wide="phone" title={t.nav.learn} body={tx.learn} />
        <Tile to="/videos" tool="videos" wide="phone" title={t.nav.videos} body={tx.videos} />
        <Tile to="/podcasts" tool="podcasts" wide="phone" title={t.nav.podcasts} body={tx.podcasts} />
      </div>
      <Break />
    </div>
  );
}
