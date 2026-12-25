import { Volume2, VolumeX } from '@/ui/icons';
import { useT } from '@/i18n';
import { setSounds, useSounds } from '@/lib/sound';
import { Button } from './Button';

/** Answer sounds on or off, right where you hear them. */
export const SoundToggle = () => {
  const t = useT();
  const on = useSounds();
  const Icon = on ? Volume2 : VolumeX;
  return (
    <Button variant="ghost" size="icon" aria-pressed={on} aria-label={t.settings.sounds} title={t.settings.sounds} onClick={() => setSounds(!on)}>
      <Icon className="size-5" aria-hidden="true" />
    </Button>
  );
};
