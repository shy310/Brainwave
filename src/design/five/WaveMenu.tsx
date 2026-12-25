import { useId, useSyncExternalStore } from 'react';
import { onWaveMode, setWaveMode, waveMode, type WaveMode } from '@/wave/bus';
import type { Texts } from './texts';

/** Lively, calm or off. */
export const WaveMenu = ({ x }: { x: Texts }) => {
  const id = useId(), mode = useSyncExternalStore(onWaveMode, waveMode);
  return (
    <fieldset className="modes"><legend>{x.modesB}</legend>
      <div>{(['lively', 'calm', 'off'] as WaveMode[]).map((m) => <label key={m}><input type="radio" name={id} checked={mode === m} onChange={() => setWaveMode(m)} /><span>{x.modes[m]}</span></label>)}</div>
    </fieldset>
  );
};
