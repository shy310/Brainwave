import { describe, expect, it } from 'vitest';
import { markDoubts, type ReadPair } from '../../shared/words';
import { PhotoWordsSchema } from '../../shared/wordPhoto';

const row = (word: string, meaning = '', unsure = false): ReadPair => ({ word, meaning, unsure });
const doubted = (rows: ReadPair[]) => markDoubts(rows).filter((r) => r.unsure).map((r) => r.word || r.meaning);
const GERMAN = [row('der Hund', 'כלב'), row('die Katze', 'חתול'), row('das Haus', 'בית'), row('die Straße', 'רחוב'), row('groß', 'גדול')];

describe('a word list read from a photo', () => {
  it('leaves a clean list alone, in every pair of alphabets', () => {
    expect(doubted(GERMAN)).toEqual([]);
    expect(doubted([row('to give up', 'сдаваться'), row("don't", 'не'), row('T-shirt', 'футболка'), row('1st', 'первый'), row('CO2', 'углекислый газ')])).toEqual([]);
    expect(doubted([row('cat'), row('dog'), row('bird'), row('fish'), row('cow')])).toEqual([]);
    expect(doubted([row('كتاب', 'book'), row('قلم', 'pen'), row('بيت', 'house'), row('باب', 'door'), row('شمس', 'sun')])).toEqual([]);
  });

  it('keeps what the model was unsure about, and finds what it was wrongly sure of', () => {
    expect(doubted([...GERMAN, row('der Baum', 'עץ', true)])).toEqual(['der Baum']);
    // Latin letters inside a Russian word, a digit inside a word, a Hebrew meaning in Arabic letters.
    expect(doubted([...GERMAN, row('coбака', 'dog'), row('H0se', 'מכנסיים'), row('der Tag', 'يوم')])).toEqual(['coбака', 'H0se', 'der Tag']);
    expect(markDoubts([row('der B[?]m', 'עץ')])).toEqual([{ word: 'der Bm', meaning: 'עץ', unsure: true }]);
  });

  it('marks a missing side only when the others have one', () => {
    expect(doubted([...GERMAN, row('das Kind'), row('', 'ילד')])).toEqual(['das Kind', 'ילד']);
  });

  it('tidies: hidden signs, spaces and empty lines go', () => {
    expect(markDoubts([row(' \u200fשלום  עולם ', ' hello\nworld '), row(' ', '')])).toEqual([{ word: 'שלום עולם', meaning: 'hello world', unsure: false }]);
  });

  it('a short list of mixed alphabets is not suspicious', () => {
    expect(doubted([row('да', 'yes'), row('no', 'нет')])).toEqual([]);
  });

  it('an answer may leave out what is empty', () => {
    expect(PhotoWordsSchema.parse({ words: [{ word: 'cat' }] })).toEqual({ words: [{ word: 'cat', meaning: '', unsure: false }] });
  });
});
