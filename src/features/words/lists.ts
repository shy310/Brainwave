import { NATIVE_NAME, type Locale } from '@shared/locales';
import { cardKey, type CardState } from '@shared/srs';
import type { Pair, WordInfo } from '@shared/words';
import type { Flashcards, Notes, Segment } from '@shared/lectures';
import type { WordTexts } from './wordTexts';

/** "French", "צרפתית"… */
export const languageName = (lang: string, locale: Locale): string => {
  let name = NATIVE_NAME[lang as Locale] ?? lang;
  try { name = new Intl.DisplayNames([locale], { type: 'language' }).of(lang) ?? name; } catch { /* an old browser: the language's own name */ }
  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
};

/** The words of a saved list; a spelling list's have no meaning. */
export const wordsOf = (f: Flashcards | null | undefined): Pair[] =>
  f?.words?.spell?.length ? f.words.spell.map((word) => ({ word, meaning: '' })) : (f?.cards ?? []).map((c) => ({ word: c.front, meaning: c.back }));

/** Written right at least once, and not missed since. */
export const canWrite = (s: CardState | undefined) => Boolean(s && s.box > 0);
export const knownCount = (id: string, pairs: Pair[], states: Map<string, CardState>) => pairs.filter((p) => canWrite(states.get(cardKey(id, p.word)))).length;

/** A list is saved as a lecture, so its words are in Review, the games and the search without a table of their own. */
export const listAsLecture = (o: { name: string; info: WordInfo; pairs: Pair[]; tx: WordTexts; locale: Locale }): { title: string; segments: Segment[]; notes: Notes; flashcards: Flashcards } => {
  const { name, info, pairs, tx, locale } = o;
  const lines = pairs.map((p) => (p.meaning ? `${p.word} — ${p.meaning}` : p.word));
  const sections = Array.from({ length: Math.ceil(lines.length / 15) }, (_, i) => ({ heading: i ? '' : name, points: lines.slice(i * 15, i * 15 + 15) }));
  return {
    title: name,
    segments: [{ start: 0, text: lines.join('\n') }],
    notes: {
      title: name, summary: tx.summary(pairs.length, languageName(info.lang, locale)), sections, reminders: [],
      keyTerms: pairs.filter((p) => p.meaning).slice(0, 30).map((p) => ({ term: p.word, definition: p.meaning })),
    },
    flashcards: {
      cards: pairs.filter((p) => p.meaning).map((p) => ({ front: p.word, back: p.meaning })),
      words: { ...info, ...(pairs.every((p) => !p.meaning) ? { spell: pairs.map((p) => p.word) } : { spell: undefined }) },
    },
  };
};
