import { useI18n } from '@/i18n';
import { Drop } from '@/ui/icons';
import { ExpandRow } from '@/ui/List';
import { Segmented } from '@/ui/Segmented';
import { setWaveMode, tellWave, type Feeling, type WaveMode } from '@/wave/bus';
import { useWaveMode } from '@/wave/Here';
import { WAVE_TEXTS } from './waveTexts';

const MODES: WaveMode[] = ['lively', 'calm', 'off'];
const FEELINGS: Feeling[] = ['happy', 'curious', 'thinking', 'surprised', 'proud', 'worried', 'sleepy', 'cheeky'];

/** His place can be above the screen: it comes into sight first, or the button would seem to do nothing. */
const show = (feeling: Feeling, button: Element) => { button.closest('[data-wave]')?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); tellWave({ is: 'feel', feeling }); };

/** How much Wave does, and a way to see his moods: he shows them on the edge of this row. */
export const WaveRow = () => {
  const { locale } = useI18n(), tx = WAVE_TEXTS[locale], mode = useWaveMode();
  return (
    <ExpandRow icon={Drop} label="Wave" value={tx.modes[mode]}>
      <div className="space-y-3">
        <Segmented<WaveMode> fill label={tx.how} value={mode} onChange={setWaveMode} options={MODES.map((m) => ({ value: m, label: tx.modes[m] }))} />
        <p className="text-sm text-muted">{tx.hints[mode]}</p>
        {mode !== 'off' && (
          <div role="group" aria-labelledby="wave-feel" data-wave="ledge" className="mt-24 scroll-mt-44 pt-3">
            <p id="wave-feel" className="font-semibold">{tx.feel}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {FEELINGS.map((f) => <button key={f} type="button" onClick={(e) => show(f, e.currentTarget)} className="press min-h-11 rounded-xl bg-surface-2 px-4 font-semibold hover:bg-line">{tx.feelings[f]}</button>)}
            </div>
          </div>
        )}
      </div>
    </ExpandRow>
  );
};
