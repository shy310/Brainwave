import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { DIFFICULTIES, type Difficulty } from '@shared/learn';

/** Easier / Normal / Harder, with one to three bars so the level reads at a glance. */
export const DifficultyPicker = ({ value, onChange, className }: { value: Difficulty; onChange: (d: Difficulty) => void; className?: string }) => {
  const { t } = useI18n();
  return (
    <div role="radiogroup" aria-label={t.quiz.difficulty} className={cn('grid grid-cols-3 gap-2 sm:max-w-md', className)}>
      {DIFFICULTIES.map((d, i) => (
        <button key={d} type="button" role="radio" aria-checked={value === d} onClick={() => onChange(d)}
          className={cn('flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-1.5 py-2 text-sm font-semibold min-[400px]:flex-row min-[400px]:gap-2 transition-[border-color,background-color,transform] duration-200 active:scale-[0.97]',
            value === d ? 'border-brand-500 bg-brand-50 text-brand-800 dark:bg-brand-900/40 dark:text-brand-100' : 'border-line bg-surface hover:border-brand-200 dark:hover:border-brand-800')}>
          <span className="flex items-end gap-0.5" aria-hidden="true">
            {[0, 1, 2].map((b) => <span key={b} className={cn('w-1 rounded-full', ['h-2', 'h-3', 'h-4'][b], b <= i ? 'bg-current' : 'bg-line')} />)}
          </span>
          {t.quiz.levels[d]}
        </button>
      ))}
    </div>
  );
};
