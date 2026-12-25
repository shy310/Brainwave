import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findTopic, allTopicIds } from '@shared/curriculum';
import { LOCALES, type Locale } from '@shared/locales';
import { SAMPLES } from '@shared/codeBoard';
import { makeExercise, type ExerciseKind } from '@shared/math/practice';
import { EXAMPLE_IDS, loadExample } from '@/features/videos/examples';
import { FIND_TEXTS } from '@/features/search/findTexts';
import { EXAMPLE_IDS as EPISODE_IDS } from '@/features/podcasts/examples';
import { FIND_IDS, FINDS, easyToMiss, findsFor, findTools, repaired, type FindId } from '@/features/search/finds';
import { searchTopics } from '@/features/search/topics';

const first = (q: string, l: Locale = 'en') => findTools(q, l)[0]?.id;

describe('what search can open', () => {
  const routes = [...readFileSync(join(__dirname, '../../src/app/router.tsx'), 'utf8').matchAll(/path: '([^']*)'/g)].map((m) => `/${m[1].replace(/^\//, '')}`);

  it('leads to pages that exist', () => {
    for (const id of FIND_IDS) {
      const path = FINDS[id].to.split('?')[0];
      if (path.startsWith('/videos/')) expect(EXAMPLE_IDS, id).toContain(path.slice('/videos/'.length));
      else if (path.startsWith('/podcasts/example')) expect(EPISODE_IDS, id).toContain(path.slice('/podcasts/'.length));
      else expect(routes, id).toContain(path);
    }
  });

  it('opens an exercise or a program that exists', () => {
    const links = FIND_IDS.flatMap((id) => [FINDS[id].to, ...Object.values(FINDS[id].topics ?? {}).map((x) => `${FINDS[id].to.split('?')[0]}?${x}`)]);
    for (const l of links) {
      const give = new URLSearchParams(l.split('?')[1]).get('give');
      if (!give) continue;
      if (l.startsWith('/tutor/math')) expect(makeExercise(give as ExerciseKind)).toBeTruthy();
      else expect(Object.keys(SAMPLES), l).toContain(give);
    }
  });

  it('belongs to topics that exist, and says so in every language', () => {
    const ids = new Set(allTopicIds());
    for (const id of FIND_IDS) {
      for (const topic of [...Object.keys(FINDS[id].topics ?? {}), ...Object.values(FINDS[id].topicsIn ?? {}).flat()]) expect(ids.has(topic), `${id}: ${topic}`).toBe(true);
      for (const l of LOCALES) for (const text of FIND_TEXTS[l].finds[id]) expect(text.trim(), `${l}.${id}`).not.toBe('');
    }
  });

  it('calls each example lesson by its own title', async () => {
    for (const l of LOCALES) for (const id of FIND_IDS.filter((x) => FINDS[x].to.startsWith('/videos/'))) {
      const { lesson } = await loadExample(FINDS[id].to.slice('/videos/'.length), l);
      expect(FIND_TEXTS[l].finds[id][0]).toBe(lesson.title);
    }
  });

  it('calls each tool what the tool calls itself', () => {
    for (const l of LOCALES) {
      const dict = readFileSync(join(__dirname, `../../src/i18n/${l}.ts`), 'utf8');
      for (const id of ['lights', 'sides', 'numbers', 'where', 'dive', 'weak', 'grader', 'exams', 'schedule', 'calendar', 'groups', 'settings'] as FindId[]) expect(dict, `${l}.${id}`).toContain(`'${FIND_TEXTS[l].finds[id][0]}'`);
    }
    expect(existsSync(join(__dirname, '../../src/features/search/findTexts.ts'))).toBe(true);
  });
});

describe('finding a tool', () => {
  it.each<[string, FindId, Locale]>([
    ['derivatives', 'derivatives', 'en'], ['chain rule', 'derivatives', 'en'], ['circuits', 'lights', 'en'], ['python', 'code', 'en'], ['balance equations', 'sides', 'en'],
    ['spelling test', 'spelling', 'en'], ['dark mode', 'settings', 'en'], ['capitals', 'where', 'en'], ['times tables', 'numbers', 'en'], ['essay', 'essay', 'en'], ['check my essay grade', 'grader', 'en'], ['cheat sheet', 'sheets', 'en'],
    ['delete account', 'deleteAccount', 'en'], ['pdf', 'pdf', 'en'], ['flashcards', 'review', 'en'],
    ['נגזרת', 'derivatives', 'he'], ['הכתבה', 'spelling', 'he'], ['מצב כהה', 'settings', 'he'], ['חשמל', 'lights', 'he'], ['פיתגורס', 'lessonCorner', 'he'], ['איזון', 'sides', 'he'],
    ['المشتقات', 'derivatives', 'ar'], ['كهرباء', 'lights', 'ar'], ['إملاء', 'spelling', 'ar'], ['بايثون', 'code', 'ar'], ['الكسور', 'fractions', 'ar'],
    ['производная', 'derivatives', 'ru'], ['диктант', 'spelling', 'ru'], ['тёмная тема', 'settings', 'ru'], ['электричество', 'lights', 'ru'], ['дроби', 'fractions', 'ru'],
  ])('“%s” leads to %s (%s)', (q, id, l) => { expect(first(q, l)).toBe(id); });

  it('finds what each tip on the page promises', () => {
    for (const l of LOCALES) for (const [, tip] of FIND_TEXTS[l].hint.matchAll(/[“„«]([^”»]+)[”»]/g)) expect(findTools(tip, l).length, tip).toBeGreaterThan(0);
  });

  it('forgives a mistyped word, but doesn’t guess at nonsense', () => {
    expect(first('derivitives')).toBe('derivatives');
    expect(first('flashcrads')).toBe('review');
    expect(first('производнная', 'ru')).toBe('derivatives');
    expect(findTools('zzqxv', 'en')).toEqual([]);
    expect(findTools('', 'en')).toEqual([]);
    expect(repaired('circuits', ['circuits'])).toBeNull();
  });

  it('understands a word typed in another language than the app’s', () => {
    expect(first('derivative', 'he')).toBe('derivatives');
    expect(first('circuit', 'ar')).toBe('lights');
    expect(first('הכתבה', 'en')).toBe('spelling');
    expect(searchTopics('photosynthesis', 'he', '10', 4)[0].id).toBe('sci-h-t3');
  });

  it('wants every word: “napoleon game” is not just any game', () => { expect(findTools('napoleon game', 'en')).toEqual([]); });

  it('offers the ones that are easy to miss before anything is typed', () => { for (const l of LOCALES) expect(easyToMiss(l)).toHaveLength(6); });
});

describe('topics', () => {
  it('finds a topic by name in every language, the student’s own grade first', () => {
    for (const l of LOCALES) for (const id of ['math-mid-t3', 'sci-h2-t3', 'hist-h-t4']) expect(searchTopics(findTopic(id)!.topic.title[l], l, undefined, 4).map((x) => x.id), `${l} ${id}`).toContain(id);
    expect(searchTopics('weather', 'en', '2', 4)[0].band).toBe('1-3');
    expect(searchTopics('photosinthesis', 'en', '9', 4)[0].id).toBe('sci-h-t3');
    expect(searchTopics('zzqxv', 'en', '9', 4)).toEqual([]);
  });

  it('leads to the topics a tool belongs to, also when they are called something else', () => {
    expect(searchTopics('נגזרת', 'he', '11', 4).map((x) => x.id)).toEqual(expect.arrayContaining(['math-h2-t3', 'math-col-t2']));
    expect(searchTopics('derivatives', 'en', 'college', 4).map((x) => x.id)).toContain('math-col-t2');
  });

  it('doesn’t take the end of a word for another word', () => { expect(searchTopics('circuits', 'en', '10', 9).map((x) => x.id)).toEqual(['sci-h2-t3']); });

  it('knows what can be tried for a topic, and says nothing for the rest', () => {
    expect(findsFor('sci-h2-t3', 'en').map((x) => x.to)).toEqual(['/play/lights', '/videos/example-lights']);
    expect(findsFor('math-col-t2', 'he').map((x) => x.to)).toEqual(['/tutor/math?give=chain']);
    expect(findsFor('sci-h-t3', 'he').map((x) => x.id)).toEqual(['lessonExample']);
    expect(findsFor('econ-h2-t1', 'en')).toEqual([]);
    expect(findsFor('econ-h-t1', 'en').map((x) => x.to)).toEqual(['/play/price', '/videos/example-tickets']);
  });
});
