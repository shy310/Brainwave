import { afterEach, describe, expect, it, vi } from 'vitest';
import { filesOf, lecturePage, zipOf, type MyData } from '../../src/features/settings/myData';
import { MY_DATA_TEXTS } from '../../src/features/settings/myDataTexts';
import { newEssay } from '../../shared/essay';
import { EXAMPLE_LECTURES } from '../../shared/examples/lecture';
import { LOCALES } from '../../shared/locales';
import type { Lecture } from '../../src/features/lectures/repo';

const lecture = (o: object) => ({ id: '1', source: 'record', segments: [], notes: null, flashcards: null, ...o }) as unknown as Lecture;
const o = { t: MY_DATA_TEXTS.en, untitled: 'Untitled', transcript: 'Transcript', locale: 'en' as const };
const files = (d: Partial<MyData>) => filesOf({ lectures: [], essays: [], data: {}, ...d }, o);

describe('the file with everything a student has', () => {
  it.each(LOCALES)('holds the notes, the words said and the cards of a lecture (%s)', (locale) => {
    const l = EXAMPLE_LECTURES[locale];
    const [page, cards, all] = filesOf({ lectures: [lecture(l)], essays: [], data: { lectures: [l] } }, { ...o, t: MY_DATA_TEXTS[locale], locale });
    expect(page.name).toMatch(new RegExp(`^${MY_DATA_TEXTS[locale].lectures}/.+\\.html$`));
    expect(page.text).toContain(`lang="${locale}"`);
    expect(page.text).toContain(l.notes.keyTerms[0].term);
    expect(page.text).toContain(l.segments[0].text.slice(0, 30));
    expect(cards.text.split('\n').filter((x) => x && !x.startsWith('#'))).toHaveLength(l.flashcards.cards.length);
    expect(JSON.parse(all.text)).toEqual({ lectures: [l] });
  });
  it('gives every lecture its own file, also with the same or no name', () => {
    const said = [{ start: 0, text: 'Hello' }];
    const names = files({ lectures: [lecture({ title: 'A/B: 1?', segments: said }), lecture({ title: 'a b 1', segments: said }), lecture({ title: '', segments: said }), lecture({ title: 'Empty' })] }).map((f) => f.name);
    expect(names).toEqual(['Lectures/A B 1.html', 'Lectures/a b 1 (2).html', 'Lectures/Untitled.html', 'everything.json']);
  });
  it('shows a student’s text as text, never as a part of the page', () => {
    const page = lecturePage(lecture({ segments: [{ start: 65, text: '<script>alert(1)</script> & x < y' }] }), '<img src=x>', 'Transcript', 'en');
    expect(page).not.toMatch(/<script|<img/);
    expect(page).toContain('<small>1:05</small> &lt;script&gt;');
  });
  it('holds essays, also one that is only a plan', () => {
    const e = newEssay('e', { question: 'Is school too early?', answer: 'Yes, because teenagers sleep later.', draft: { opening: 'Every morning…' } });
    const [f] = files({ essays: [e] });
    expect(f.name).toBe('Essays/Is school too early.txt');
    expect(f.text).toContain('Yes, because');
    expect(f.text).toContain('Every morning…');
  });
  it('is a real zip', async () => {
    const bytes = new Uint8Array(await zipOf([{ name: 'שלום/א.txt', text: 'היי' }]).arrayBuffer());
    expect([...bytes.slice(0, 4)]).toEqual([0x50, 0x4b, 3, 4]);
    if (process.env.ZIP) (await import('node:fs')).writeFileSync(process.env.ZIP, bytes);
  });
});

describe('collecting it from an account', () => {
  afterEach(() => { vi.doUnmock('@/lib/supabase'); vi.doUnmock('@/lib/account'); vi.doUnmock('@/features/essay/plans'); vi.resetModules(); });
  const start = async (answer: (table: string, from: number, to: number) => { data?: unknown[]; error?: { code?: string; message?: string } | null }) => {
    vi.resetModules();
    const owners: string[] = [];
    const from = (table: string) => {
      const b = { select: () => b, eq: (col: string, v: string) => { owners.push(`${table}.${col}=${v}`); return b; }, order: () => b, range: async (a: number, z: number) => ({ data: null, error: null, ...answer(table, a, z) }) };
      return b;
    };
    vi.doMock('@/lib/supabase', () => ({ supabase: { from }, isDemo: false }));
    vi.doMock('@/lib/account', () => ({ knownAccount: () => ({ id: 'me', email: 'me@example.com' }) }));
    vi.doMock('@/features/essay/plans', () => ({ essays: { list: async () => [], here: () => [] } }));
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
    const { collect } = await import('../../src/features/settings/myData');
    return { collect, owners };
  };
  it('asks until there are no more rows, and only for the student’s own', async () => {
    const all = Array.from({ length: 45 }, (_, i) => ({ id: i }));
    const { collect, owners } = await start((t, a, z) => ({ data: t === 'lectures' ? all.slice(a, z + 1) : [] }));
    expect((await collect()).lectures).toHaveLength(45);
    expect(owners.every((x) => /\.(user_id|id)=me$/.test(x))).toBe(true);
  });
  it('gives nothing at all when one part could not be read', async () => {
    const { collect } = await start((t) => (t === 'mistakes' ? { error: { message: 'Failed to fetch' } } : { data: [] }));
    await expect(collect()).rejects.toMatchObject({ message: 'Failed to fetch' });
  });
  it('does without a table whose migration has not been run', async () => {
    const { collect } = await start((t) => (t === 'essays' ? { error: { code: 'PGRST205' } } : { data: [] }));
    expect((await collect()).data.essays).toEqual([]);
  });
});
