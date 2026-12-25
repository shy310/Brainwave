import { useI18n } from '@/i18n';
import { FIND_TEXTS } from '@/features/search/findTexts';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';

/** A link brought a new exercise or program, but the student is in the middle of one: ask, never throw it away. */
export const Unfinished = ({ kind, name, onTake, onKeep }: { kind: 'math' | 'code'; name: string; onTake: () => void; onKeep: () => void }) => {
  const { locale } = useI18n(), tf = FIND_TEXTS[locale];
  return (
    <div className="mx-auto mb-4 max-w-2xl">
      <Alert>
        <p>{kind === 'math' ? tf.stillMath : tf.stillCode}</p>
        <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" onClick={onKeep}>{tf.keep}</Button><Button size="sm" variant="secondary" onClick={onTake}>{tf.instead(name)}</Button></div>
      </Alert>
    </div>
  );
};
