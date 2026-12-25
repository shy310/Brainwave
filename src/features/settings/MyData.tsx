import { useState } from 'react';
import { useI18n } from '@/i18n';
import { saveFile } from '@/lib/share';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Download } from '@/ui/icons';
import { useAuth } from '@/features/auth/AuthProvider';
import { MY_DATA_TEXTS } from './myDataTexts';

/** A copy of everything the student has here, as one file to keep. */
export const MyData = () => {
  const { t, locale } = useI18n();
  const tx = MY_DATA_TEXTS[locale];
  const { demo } = useAuth();
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle');
  const download = async () => {
    setState('busy');
    try {
      const { collect, filesOf, zipOf } = await import('./myData');
      const files = filesOf(await collect(), { t: tx, untitled: t.lectures.untitled, transcript: t.lectures.tabsView.transcript, locale });
      await saveFile(`BrainWave ${new Date().toLocaleDateString('sv')}.zip`, zipOf(files));
      setState('done');
    } catch (err) {
      console.error('Could not collect the data', err);
      setState('failed');
    }
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">{tx.body} {!demo && tx.device} {tx.not}</p>
      {state === 'failed' && <Alert tone="error">{tx.failed}</Alert>}
      <Button variant="secondary" icon={<Download className="size-4" />} loading={state === 'busy'} onClick={() => void download()}>{state === 'busy' ? tx.busy : tx.button}</Button>
      <p role="status" className="text-sm">{state === 'done' && tx.done}</p>
    </div>
  );
};
