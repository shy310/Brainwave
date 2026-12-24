// What "Read to me" reads, part by part. Each part carries the `data-read` id of
// the element that shows it, so the part being read can be lit and tapped.
import type { Notes } from '@shared/lectures';
import type { Lesson } from '@shared/learn';
import type { Locale } from '@shared/locales';
import { sayMath, saySigns } from '@shared/say';
import { splitSentences } from '@shared/speech';
import { guessLanguage } from '@shared/words';
import { parseInline, parseRich, type Inline } from '@/lib/rich';
import { notesLabels, notesLocale } from '@/features/lectures/notesExport';

export interface ReadPart { id: string; lang: string; sentences: string[]; /** The heading it stands under, for the player. */ under: string }

const sayInline = (nodes: Inline[], lang: string): string => nodes.map((n) => {
  switch (n.t) {
    case 'text': case 'code': return n.v;
    case 'br': return '. ';
    case 'math': return ` ${sayMath(n.v, lang)} `;
    default: return sayInline(n.c, lang);
  }
}).join('');

const SCRIPT: [string, RegExp][] = [['he', /[\u0590-\u05ff]/g], ['ar', /[\u0600-\u06ff]/g], ['ru', /[\u0400-\u04ff]/g], ['', /[a-z\u00c0-\u024f]/gi]];
/** The language of one part: the text's own, unless this part is clearly in another script (an English term in Hebrew notes). */
export const langOf = (text: string, main: string): string => {
  const words = parseInline(text).filter((n) => n.t !== 'math' && n.t !== 'code').map((n) => ('v' in n ? n.v : 'c' in n ? sayInline(n.c, main) : ' ')).join('');
  const counts = SCRIPT.map(([lang, re]) => [lang, words.match(re)?.length ?? 0] as const);
  const own = counts.find(([lang]) => lang === (SCRIPT.some(([l]) => l === main) ? main : main === 'uk' ? 'ru' : ''))![1];
  const [best, n] = counts.reduce((a, b) => (b[1] > a[1] ? b : a));
  return own > 0 || n < 3 ? main : best || 'en';
};

const collector = (all: string, fallback: Locale) => {
  const main = /\p{L}/u.test(all) ? guessLanguage([all]) : fallback;
  const parts: ReadPart[] = [];
  let under = '';
  const add = (id: string, text: string | undefined, nodes?: Inline[]) => {
    if (!text?.trim()) return;
    const lang = langOf(text, main);
    const sentences = splitSentences(saySigns(sayInline(nodes ?? parseInline(text), lang), lang)).filter((x) => /[\p{L}\p{N}]/u.test(x));
    if (sentences.length) parts.push({ id, lang, sentences, under });
  };
  const head = (id: string, text: string | undefined) => { under = text ?? ''; add(id, text); };
  return { main, parts, add, head };
};

/** Lecture notes in reading order. Practice answers are left out: hearing them would give them away. */
export const notesParts = (n: Notes, locale: Locale): ReadPart[] => {
  const labels = notesLabels(notesLocale(n, locale));
  const { parts, add, head } = collector([n.summary, ...n.sections.flatMap((s) => [s.heading, ...s.points])].join('\n'), locale);
  head('hs', labels.summary);
  add('summary', n.summary);
  n.sections.forEach((s, i) => {
    head(`h${i}`, s.heading);
    s.points.forEach((p, j) => add(`s${i}.${j}`, p));
    const v = s.visual;
    if (v?.kind === 'flow') add(`v${i}`, [v.title, ...v.items].filter(Boolean).join('\n'));
    if (v?.kind === 'table') {
      const [cols, ...rows] = v.rows;
      add(`v${i}`, [v.title, ...rows.map((r) => r.map((c, j) => (j && cols[j] ? `${cols[j]}: ${c}` : c)).join(', '))].filter(Boolean).join('\n'));
    }
  });
  if (n.keyTerms.length) head('hk', labels.keyTerms);
  n.keyTerms.forEach((k, i) => add(`k${i}`, `${k.term}: ${k.definition}`));
  if (n.practice?.length) head('hp', labels.practice);
  n.practice?.forEach((p, i) => add(`p${i}`, p.question));
  if (n.mistakes?.length) head('hm', labels.mistakes);
  n.mistakes?.forEach((m, i) => add(`m${i}`, m));
  if (n.reminders.length) head('hr', labels.reminders);
  n.reminders.forEach((r, i) => add(`r${i}`, r));
  return parts;
};

/** A lesson of Learn. Bodies are drawn by <Rich readAs="…">, which gives each paragraph and list item its id. */
export const lessonParts = (l: Pick<Lesson, 'hook' | 'sections' | 'example' | 'keyPoints'>, locale: Locale, titles: { example: string; answer: string; keyPoints: string }): ReadPart[] => {
  const { main, parts, add, head } = collector([l.hook, ...l.sections.flatMap((s) => [s.heading, s.body]), ...l.keyPoints].join('\n'), locale);
  const body = (id: string, text: string) => parseRich(text).forEach((b, i) => {
    if ('items' in b) b.items.forEach((it, j) => add(`${id}.${i}.${j}`, sayInline(it, main), it));
    else if (b.t === 'math') add(`${id}.${i}`, b.v, [{ t: 'math', v: b.v }]);
    else if (b.t !== 'code') add(`${id}.${i}`, sayInline(b.c, main), b.c);
  });
  add('hook', l.hook);
  l.sections.forEach((s, i) => { head(`h${i}`, s.heading); body(`b${i}`, s.body); });
  if (l.example.problem) {
    head('hx', titles.example);
    body('x', l.example.problem);
    l.example.steps.forEach((s, i) => body(`x${i}`, s));
    if (l.example.answer) add('xa', `${titles.answer}: ${l.example.answer}`);
  }
  head('hk', titles.keyPoints);
  l.keyPoints.forEach((k, i) => add(`k${i}`, k));
  return parts;
};
