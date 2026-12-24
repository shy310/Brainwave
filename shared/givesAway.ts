import type { Question } from './learn.js';

const plain = (s: string) => ` ${s.toLowerCase().replace(/[\u0591-\u05c7\u064b-\u0652]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;

/** Does this text (why an answer is wrong) say the right answer? Then it can't stand before a second try. */
export const givesAway = (text: string, q: Pick<Question, 'kind' | 'options' | 'correctIndex' | 'answer' | 'accepted'>) => {
  const answers = q.kind === 'choice' ? [q.options[q.correctIndex] ?? q.answer] : [q.answer, ...(q.accepted ?? [])];
  const words = plain(text);
  return answers.some((a) => {
    const said = plain(a).trim();
    // Nothing but signs (√, →): compared as it is written.
    if (!said) return !!a.trim() && text.includes(a.trim());
    // A prefix can be grown onto the word (Hebrew ה, Arabic ال), so longer answers are looked for inside words too.
    return said.length > 3 ? words.includes(said) : words.includes(` ${said} `);
  });
};
