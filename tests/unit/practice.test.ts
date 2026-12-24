import { beforeEach, describe, expect, it, vi } from 'vitest';
import { askedStore, practiceExam, practicePool, standings, type Asked, type PracticeQuestion } from '../../src/features/exams/practice';
import { mistakeKey } from '../../shared/mistakes';
import { seeded } from '../../shared/numbers';
import type { StudyLecture } from '../../src/features/lectures/repo';

const lecture = (id: string, n: number) => ({ id, title: id, created_at: '2026-12-01', quiz: null,
  flashcards: { cards: Array.from({ length: n }, (_, i) => ({ front: `${id} question ${i}?`, back: `${id} answer ${i}` })) } }) as unknown as StudyLecture;
const pool = (...ls: StudyLecture[]) => practicePool(ls, (l) => l.title ?? '', (x) => x);
const count = (ps: PracticeQuestion[]) => ps.reduce<Record<string, number>>((n, p) => ({ ...n, [p.lectureId]: (n[p.lectureId] ?? 0) + 1 }), {});
const asAsked = (ps: PracticeQuestion[], ok = true): Asked[] => ps.map((p) => ({ k: mistakeKey(p.lectureId, p.question.prompt), l: p.lectureId, ok }));

describe('a practice exam', () => {
  it('gives every lecture its share, also beside a much longer one', () => {
    const all = pool(lecture('long', 60), lecture('a', 8), lecture('b', 8), lecture('c', 1));
    for (let s = 1; s <= 20; s++) expect(count(practiceExam(all, [], seeded(`${s}`)))).toMatchObject({ c: 1, long: expect.any(Number) });
    for (let s = 1; s <= 20; s++) { const n = count(practiceExam(all, [], seeded(`${s}`))); expect(n.long).toBeLessThanOrEqual(4); expect(n.a).toBeGreaterThanOrEqual(3); expect(n.b).toBeGreaterThanOrEqual(3); }
  });
  it('asks something new the next time, and then what was asked longest ago', () => {
    const all = pool(lecture('a', 9), lecture('b', 9));
    const first = practiceExam(all, [], seeded('1')), second = practiceExam(all, asAsked(first), seeded('2'));
    const prompts = (ps: PracticeQuestion[]) => ps.map((p) => p.question.prompt);
    // 18 questions: the six that are left all come, and the other six are the oldest of each lecture.
    expect(prompts(second).filter((x) => !prompts(first).includes(x))).toHaveLength(6);
    expect(new Set([...prompts(first), ...prompts(second)]).size).toBe(18);
    const oldest = asAsked(first).filter((a) => a.l === 'a').slice(0, 3).map((a) => a.k);
    expect(asAsked(second).map((a) => a.k)).toEqual(expect.arrayContaining(oldest));
  });
  it('with more lectures than questions, the ones not asked about yet come next', () => {
    const all = pool(...Array.from({ length: 20 }, (_, i) => lecture(`l${i}`, 5)));
    const first = practiceExam(all, [], seeded('3')), second = practiceExam(all, asAsked(first), seeded('4'));
    expect(new Set([...first, ...second].map((p) => p.lectureId)).size).toBe(20);
  });
  it('never asks the same thing twice, and copes with nothing', () => {
    const twice = { ...lecture('a', 4), quiz: { questions: [{ kind: 'input', prompt: 'A question 1?', options: [], correctIndex: -1, answer: 'x', accepted: [], check: '', hint: '', explanation: '' }] } } as unknown as StudyLecture;
    expect(practiceExam(pool(twice))).toHaveLength(4);
    expect(practiceExam([])).toEqual([]);
  });
});

describe('how each lecture went', () => {
  beforeEach(() => {
    const kept = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
  });
  it('weakest first; the ones not asked about come last and aren’t called weak', () => {
    const a = (l: string, ...oks: boolean[]): Asked[] => oks.map((ok, i) => ({ k: `${l}${i}`, l, ok }));
    expect(standings(['none', 'good', 'bad', 'half'], [...a('good', true, true), ...a('bad', false, false, false), ...a('half', true, false), ...a('gone', false)]))
      .toEqual([{ lectureId: 'bad', asked: 3, right: 0 }, { lectureId: 'half', asked: 2, right: 1 }, { lectureId: 'good', asked: 2, right: 2 }, { lectureId: 'none', asked: 0, right: 0 }]);
  });
  it('a question counts as it went the last time', () => {
    const [p] = pool(lecture('a', 4));
    askedStore.add('ex', p, false);
    expect(askedStore.add('ex', p, true)).toEqual(asAsked([p]));
    expect(askedStore.of('other')).toEqual([]);
    askedStore.forget('ex');
    expect(askedStore.of('ex')).toEqual([]);
    localStorage.setItem('bw.practised', '[1');
    expect(askedStore.of('ex')).toEqual([]);
  });
});
