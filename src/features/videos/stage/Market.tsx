import { MARKET_WORDS, parsePrices, priceIn } from '@shared/market';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { MarketDrawing } from './MarketDrawing';
import { useStill } from './ink';

/** Buyers, sellers and a price that moves when the voice names it. Where something changes, the old line stays, dashed. */
export const Market = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const isStill = useStill(stage.shown), { shown } = stage;
  const of = (id: string) => parsePrices(scene.items.find((x) => x.id === id)?.text ?? '') ?? [];
  const named = (id: string) => scene.items.find((x) => x.id === id)?.note ?? '';
  // Until the voice says what changed, everybody still stands where they stood.
  const now = (id: string) => of(shown.has(id) || !shown.has(`${id}before`) ? id : `${id}before`);
  const was = (id: string) => (shown.has(id) && shown.has(`${id}before`) ? of(`${id}before`) : []);
  const [top, most] = scene.scale ?? [10, 8];
  return (
    <MarketDrawing market={{ buyers: now('buyers'), sellers: now('sellers') }} before={{ buyers: was('buyers'), sellers: was('sellers') }}
      price={[...shown].map(priceIn).find((p) => p !== null) ?? null} words={MARKET_WORDS[scene.lang ?? 'en']} names={[named('buyers'), named('sellers')]} top={top} most={most}
      faces={shown.has('buyers') || shown.has('buyersbefore')} tickets={shown.has('sellers') || shown.has('sellersbefore')} still={isStill('buyers') && isStill('sellers')} />
  );
};
