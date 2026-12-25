import { useEffect, useSyncExternalStore } from 'react';
import { onWaveMode, tellWave, waveMode, type WaveNews } from './bus';

export const useWaveMode = () => useSyncExternalStore(onWaveMode, waveMode);

/**
 * Put this first inside a card to give Wave its upper edge: the card keeps some room above itself (`.wave-here` in
 * styles.css) and he hears `tell` when it appears. By default a card with a result, and something to celebrate.
 */
export const WaveHere = ({ at = 'result', tell = 'finished' }: { at?: 'result' | 'card' | 'ask' | 'rec' | 'ledge' | 'work' | 'trouble'; tell?: 'finished' | 'question' | 'trouble' | 'hello' | 'back' | 'lost' | null }) => {
  const off = useWaveMode() === 'off';
  useEffect(() => { if (off || !tell) return; const t = window.setTimeout(() => tellWave(tell === 'lost' ? { is: 'feel', feeling: 'curious' } : { is: tell } as WaveNews), 60); return () => clearTimeout(t); }, [off, tell]);
  return off ? null : <i aria-hidden="true" className="wave-here" data-wave={at} />;
};
