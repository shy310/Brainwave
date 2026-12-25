import { useState } from 'react';
import { useNavigate } from 'react-router';
import { BookOpenText } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { useAiError } from '@/lib/useAiError';
import { lectureRepo } from './repo';

/**
 * Adds a short ready-made lecture with notes, a quiz and flashcards, so a student without one can
 * try everything at once. It's saved like any other lecture (and can be deleted like one), but
 * doesn't count as something they studied. `onAdded` instead of opening it, for pages that use it.
 */
export const ExampleLectureButton = ({ onAdded, variant = 'secondary' }: { onAdded?: () => void; variant?: 'secondary' | 'primary' }) => {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const toMessage = useAiError();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const add = async () => {
    setBusy(true);
    setError('');
    try {
      const { EXAMPLE_LECTURES } = await import('@shared/examples/lecture');
      const example = EXAMPLE_LECTURES[locale];
      const { id } = (await lectureRepo.list()).find((l) => l.title === example.title)
        ?? await lectureRepo.create({ ...example, source: 'text', language: locale, status: 'ready' }, { counts: false });
      if (onAdded) onAdded(); else navigate(`/lectures/${id}`);
    } catch (err) {
      setError(toMessage(err) || t.auth.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button variant={variant} loading={busy} icon={<BookOpenText className="size-4" />} onClick={() => void add()}>{t.lectures.example.add}</Button>
      {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
    </div>
  );
};
