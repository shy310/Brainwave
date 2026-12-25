import { describe, expect, it } from 'vitest';
import { checkWord, compare, formsOf, guessLanguage, isTurned, looseLetters, nextTurns, readList, specialLetters, startRound, type RoundKind, type Turn } from '../../shared/words';

const pairs = (t: string) => readList(t).pairs.map((p) => [p.word, p.meaning]);

describe('reading a pasted list', () => {
  const two = [['el perro', 'dog'], ['el gato', 'cat']];
  it.each([
    ['Quizlet and spreadsheets', 'el perro\tdog\nel gato\tcat'],
    ['Anki, with its headers, tags and HTML', '#separator:tab\n#html:true\n#tags column:3\nel perro\t<b>dog</b>\tanimals\nel gato\tcat&nbsp;\tanimals\n'],
    ['dashes', 'el perro - dog\r\nel gato – cat'], ['a dash stuck to the word', 'el perro- dog\nel gato -cat'], ['equals', 'el perro=dog\nel gato = cat'],
    ['colons', 'el perro: dog\nel gato: cat'], ['commas', 'el perro, dog\nel gato,cat'], ['semicolons', 'el perro;dog\nel gato;cat'],
    ['numbers', '1. el perro - dog\n2. el gato - cat'], ['bullets', '• el perro - dog\n• el gato - cat'], ['a quoted table', '"el perro","dog"\n"el gato","cat"'],
  ])('%s', (_, text) => expect(pairs(text)).toEqual(two));

  it('keeps hyphens inside words, and signs inside a meaning', () => {
    expect(pairs('well-known - bekannt\nT-shirt - T-Shirt')).toEqual([['well-known', 'bekannt'], ['T-shirt', 'T-Shirt']]);
    expect(pairs('to run\tcorrer, huir\nred\trojo: color')).toEqual([['to run', 'correr, huir'], ['red', 'rojo: color']]);
    expect(pairs('dog = חתול? לא: כלב\ncat = חתול')).toEqual([['dog', 'חתול? לא: כלב'], ['cat', 'חתול']]);
  });
  it('keeps a line without a meaning, to be filled in', () => {
    expect(pairs('dog - כלב\ncat\nhouse - בית')).toEqual([['dog', 'כלב'], ['cat', ''], ['house', 'בית']]);
    expect(readList('dog - כלב\ncat\nhouse - בית').spelling).toBe(false);
  });
  it('two alphabets need nothing in between', () => {
    expect(pairs('dog כלב\nice cream גלידה\nto run לרוץ, לברוח')).toEqual([['dog', 'כלב'], ['ice cream', 'גלידה'], ['to run', 'לרוץ, לברוח']]);
    expect(pairs('собака / dog\nдом / house')).toEqual([['собака', 'dog'], ['дом', 'house']]);
    // Copied from a page of cards: word and meaning on lines of their own.
    expect(pairs('dog\nכלב\n\nice cream\nגלידה\n')).toEqual([['dog', 'כלב'], ['ice cream', 'גלידה']]);
    expect(readList('dog\ncat\nbird\nfish').spelling).toBe(true);
  });
  it('words alone are a spelling list', () => {
    for (const t of ['because\nfriend\nice cream', 'because, friend, ice cream']) expect(readList(t)).toMatchObject({ spelling: true, pairs: [{ word: 'because' }, { word: 'friend' }, { word: 'ice cream' }] });
    expect(readList('שולחן כיסא מחברת עיפרון').pairs).toHaveLength(4);
    expect(readList('ice cream').pairs).toHaveLength(1);
    expect(readList('  \n ')).toEqual({ pairs: [], spelling: false, tooMany: 0 });
  });
  it('a word that comes twice is one card with both meanings', () => {
    expect(pairs('bank - בנק\nBank - גדה\nbank - בנק\ndog - כלב')).toEqual([['bank', 'בנק / גדה'], ['dog', 'כלב']]);
  });
  it('says how many didn’t fit', () => {
    const r = readList(Array.from({ length: 130 }, (_, i) => `word${i}\tm${i}`).join('\n'));
    expect([r.pairs.length, r.tooMany]).toEqual([100, 30]);
  });
});

describe('the language of the words', () => {
  it.each([['he', ['כלב', 'חתול']], ['ar', ['كلب', 'قطة']], ['ru', ['собака']], ['uk', ['їжак', 'кіт']], ['es', ['el perro', 'el gato']], ['de', ['der Hund', 'die Straße']], ['fr', ['le chien', "l'école", 'fenêtre']],
    ['en', ['dog', 'cat', 'house']], ['en', ['the weather', 'to think']], ['it', ['il cane', 'lo zaino']], ['ja', ['いぬ', '猫']], ['zh', ['狗', '猫']]])('%s', (lang, words) => expect(guessLanguage(words)).toBe(lang));
  it('sees when the student’s own language comes first', () => {
    const p = (a: string, b: string) => [{ word: a, meaning: b }];
    expect(isTurned(p('כלב', 'dog'), 'he')).toBe(true);
    expect(isTurned(p('dog', 'כלב'), 'he')).toBe(false);
    expect(isTurned(p('the dog', 'el perro'), 'en')).toBe(true);
    expect(isTurned(p('el perro', 'the dog'), 'en')).toBe(false);
    expect(isTurned(p('собака', 'dog'), 'ru')).toBe(true);
    expect(isTurned(p('because', ''), 'en')).toBe(false);
  });
});

describe('checking a written word', () => {
  it.each([
    ['Dog ', 'dog', 'en', 'right'], ['dont', "don't", 'en', 'letter'], ['don’t', "don't", 'en', 'right'], ['icecream', 'ice cream', 'en', 'right'], ['well known', 'well-known', 'en', 'right'],
    ['color', 'colour / color', 'en', 'right'], ['run', '(to) run', 'en', 'right'], ['to run', '(to) run', 'en', 'right'], ['run', 'to run', 'en', 'right'],
    ['becuase', 'because', 'en', 'letter'], ['bekause', 'because', 'en', 'letter'], ['cot', 'cat', 'en', 'wrong'], ['house', 'because', 'en', 'wrong'], ['', 'cat', 'en', 'wrong'],
    ['ecole', 'école', 'fr', 'accents'], ['École', 'école', 'fr', 'right'], ['chien', 'le chien', 'fr', 'article'], ['la chien', 'le chien', 'fr', 'article'],
    ['die Hund', 'der Hund', 'de', 'article'], ['strasse', 'Straße', 'de', 'accents'], ['ano', 'año', 'es', 'accents'],
    ['ילד', 'יֶלֶד', 'he', 'right'], ['ילדה', 'ילד', 'he', 'wrong'], ['مدرسه', 'مَدْرَسَة', 'ar', 'accents'], ['مدرسة', 'مَدْرَسَة', 'ar', 'right'], ['еще', 'ещё', 'ru', 'right'], ['сабака', 'собака', 'ru', 'letter'],
  ] as const)('%s for %s (%s): %s', (typed, word, lang, verdict) => expect(checkWord(typed, word, lang)).toBe(verdict));
  it('never takes another word of the same list as right', () => {
    const list = ['hablo', 'habla', 'hable', 'el', 'él', 'там', 'тут'];
    for (const a of list) for (const b of list) if (a !== b) expect(checkWord(a, b, 'es'), `${a} for ${b}`).not.toBe('right');
  });
  it('takes what the student added', () => {
    expect(checkWord('sofa', 'couch', 'en')).toBe('wrong');
    expect(checkWord('sofa', 'couch', 'en', ['sofa'])).toBe('right');
    expect(formsOf('a (b) / c', ['c'])).toEqual(['a b / c', 'a / c', 'a b', 'a', 'c']);
  });
  it('shows what was wrong, letter by letter', () => {
    const show = (a: string, b: string) => compare(a, b).map((x) => (x.ok ? x.letter : x.letter ? `[${x.letter}]` : '_')).join('');
    expect(show('becuse', 'because')).toBe('bec_use');
    expect(show('frend', 'friend')).toBe('fr_end');
    expect(show('dogg', 'dog')).toMatch(/^do(\[g\]g|g\[g\])$/);
    expect(show('kat', 'cat')).toBe('[k]at');
  });
});

it('letters that a keyboard hides, and letters to tap', () => {
  expect(specialLetters(['École', 'garçon', 'dog', 'כלב'])).toEqual(['ç', 'é']);
  expect([...looseLetters('ice cream')].sort().join('')).toBe('acceeimr');
  expect(looseLetters('ab', () => 0.99).length).toBe(2);
});

describe('a round', () => {
  const play = (n: number, k: RoundKind, isNew = true, wrong: (t: Turn, nth: number) => boolean = () => false) => {
    let q = startRound(Array.from({ length: n }, (_, index) => ({ index, isNew })), k);
    const log: Turn[] = [];
    while (q.length && log.length < 200) { const t = q[0]; log.push(t); q = nextTurns(q, !wrong(t, log.filter((x) => x.word === t.word && x.step === t.step).length), k); }
    return log;
  };
  const steps = (log: Turn[], w: number) => log.filter((t) => t.word === w).map((t) => t.step);
  const normal = { heard: true, spelling: false, choices: 7 };
  it('new words: see, recognise, write; known words: write', () => {
    const log = play(7, normal);
    for (let w = 0; w < 7; w++) expect(steps(log, w)).toEqual(['meet', 'pick', 'write']);
    expect(play(4, normal, false).map((t) => t.step)).toEqual(['write', 'write', 'write', 'write']);
  });
  it('other words come between seeing a word and being asked for it', () => {
    const log = play(7, normal);
    for (let w = 0; w < 4; w++) { const at = log.flatMap((t, i) => (t.word === w ? [i] : [])); expect(at[1] - at[0]).toBeGreaterThan(1); expect(at[2] - at[1]).toBeGreaterThan(1); }
  });
  it('a miss comes back until it is right, and every round ends', () => {
    const log = play(5, normal, true, (t, nth) => t.word === 2 && t.step === 'write' && nth < 3);
    expect(steps(log, 2)).toEqual(['meet', 'pick', 'write', 'write', 'write']);
    for (const n of [1, 2, 7]) for (const heard of [true, false]) for (const spelling of [true, false]) expect(play(n, { heard, spelling, choices: n }).length).toBeLessThan(200);
  });
  it('without a voice, a spelling word is written right after looking at it', () => {
    expect(play(2, { heard: false, spelling: true, choices: 2 }, false).map((t) => `${t.word}${t.step}`)).toEqual(['0meet', '0write', '1meet', '1write']);
    expect(steps(play(3, { heard: false, spelling: true, choices: 3 }, true, (t, nth) => t.word === 0 && t.step === 'write' && nth === 1), 0)).toEqual(['meet', 'write', 'meet', 'write']);
  });
});
