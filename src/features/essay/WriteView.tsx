import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Check, Copy } from '@/ui/icons';
import { Button } from '@/ui/Button';
import { Textarea } from '@/ui/Field';
import { MAX_GRADED_ANSWER } from '@shared/grading';
import { countWords, MOST_PART, partsOf, textOf, type Essay } from '@shared/essay';
import type { EssayTexts } from './essayTexts';

/** The text, part by part, with what was planned for each one above it. */
export const WriteView = ({ tx, essay, change, keep, wave }: {
  tx: EssayTexts; essay: Essay; change: (patch: (e: Essay) => Partial<Essay>) => void; keep: () => void; wave: ReactNode;
}) => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (!copied) return; const id = setTimeout(() => setCopied(false), 2000); return () => clearTimeout(id); }, [copied]);
  const text = textOf(essay), long = text.length > MAX_GRADED_ANSWER;

  const about = (key: string): { name: string; lines: string[]; hint?: string } => {
    if (key === 'opening') return { name: tx.opening, hint: tx.openingHint, lines: [essay.question, essay.answer] };
    if (key === 'ending') return { name: tx.ending, hint: tx.endingHint, lines: [essay.answer] };
    if (key === 'other') return { name: tx.otherPart, lines: [essay.other, essay.reply] };
    const i = essay.points.findIndex((p) => p.id === key), p = essay.points[i];
    return { name: tx.point(i + 1), lines: [p.text, p.evidence, p.why] };
  };

  return (
    <div className="space-y-4">
      <p className="text-muted">{tx.writeHint}</p>
      <ol className="space-y-4">
        {partsOf(essay).map((key) => {
          const { name, hint, lines } = about(key), planned = lines.map((l) => l.trim()).filter(Boolean);
          return (
            <li key={key} className="overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)]">
              <div className="space-y-2 bg-brand-50 p-4 dark:bg-brand-900/40 sm:px-6">
                <h2 className="font-display text-lg font-bold">{name}</h2>
                {hint && <p>{hint}</p>}
                {planned.length ? <ul className="space-y-1 text-sm">{planned.map((l, i) => <li key={i}><bdi className="[overflow-wrap:anywhere]">{l}</bdi></li>)}</ul> : !hint && <p className="text-sm text-muted">{tx.nothingPlanned}</p>}
              </div>
              <div className="p-4 sm:p-6">
                <Textarea dir="auto" rows={5} maxLength={MOST_PART} spellCheck aria-label={tx.partText(name)} value={essay.draft[key] ?? ''} className="min-h-32 leading-relaxed [field-sizing:content]"
                  onChange={(e) => { const v = e.target.value; change((x) => ({ draft: { ...x.draft, [key]: v } })); }} />
              </div>
            </li>
          );
        })}
      </ol>
      <p className="font-semibold tabular-nums">{tx.words(countWords(text))}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="lg" disabled={!text || long || !essay.question.trim()} onClick={() => { keep(); void navigate('/grader', { state: { question: essay.question.trim(), answer: text } }); }}>{tx.feedback}</Button>
        <Button size="lg" variant="secondary" disabled={!text} icon={copied ? <Check className="size-4" /> : <Copy className="size-4" />} onClick={() => void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}>{copied ? tx.copied : tx.copy}</Button>
        {wave}
      </div>
      {long && <p className="text-sm text-muted">{tx.tooLong(MAX_GRADED_ANSWER.toLocaleString())}</p>}
    </div>
  );
};
