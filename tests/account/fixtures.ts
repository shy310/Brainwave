import { test as base, expect, type Page } from '@playwright/test';
import { refusals } from '../e2e/fixtures';

interface Saved { tables: Record<string, Record<string, unknown>[]>; writes: { method: string; path: string; body: Record<string, unknown> }[] }
export interface Student {
  id: string;
  /** Change what the fake database holds, or make every request of this student fail (down). */
  set(patch: { tables?: Record<string, unknown[]>; down?: boolean; /** The server gets the requests and never answers. */ silent?: boolean; /** Every change to a row gets a "no". */ refuse?: boolean; /** What the database knows about the age; null: it doesn't have migration 0036. */ age?: Record<string, unknown> | null; api?: Record<string, { status?: number; body: unknown }> }): Promise<void>;
  saved(): Promise<Saved>;
  /** Sign in without the form. `expired`: the sign-in ran out and must be renewed over the internet. */
  signIn(page: Page, opts?: { expired?: boolean }): Promise<void>;
}

const when = '2026-05-04T10:00:00.000Z';
const cards = [['What does a ribosome do?', 'It builds proteins.'], ['Where is DNA kept?', 'In the nucleus.'], ['What does a mitochondrion do?', 'It releases energy.']]
  .map(([front, back]) => ({ front, back }));
export const cellLecture = {
  id: 'aaaaaaaa-0000-4000-8000-000000000001', title: 'The living cell', source: 'text', language: 'en', status: 'ready', duration_sec: 0,
  segments: [{ start: 0, end: 5, text: 'Ribosomes build proteins.' }], slides_text: null,
  notes: { title: 'The living cell', summary: 'What the parts of a cell do.', sections: [{ heading: 'Ribosomes', points: ['Ribosomes build proteins from amino acids.'] }], keyTerms: [], reminders: [] },
  quiz: null, flashcards: { cards }, folder_id: null, favorite: false, created_at: when, updated_at: when,
};
export const maya = (id: string) => ({ id, display_name: 'Maya', grade: 'college', locale: 'en', onboarded: true, study_goal: 'exams', tutor_style: 'short answers' });

export const test = base.extend<{ student: Student }>({
  page: async ({ page }, use) => {
    const refused = refusals(page);
    await use(page);
    expect(refused, 'the content policy (vite.config.ts) refused something the app needs').toEqual([]);
  },
  student: async ({ request }, use) => {
    const id = crypto.randomUUID();
    const student: Student = {
      id,
      async set(patch) { await request.post(`/__test/${id}`, { data: patch }); },
      async saved() { return (await request.get(`/__test/${id}`)).json() as Promise<Saved>; },
      async signIn(page, { expired = false } = {}) {
        const left = expired ? -60 : 3600;
        await page.addInitScript(([session]) => {
          if (sessionStorage.getItem('test.signedIn')) return;
          sessionStorage.setItem('test.signedIn', '1');
          localStorage.setItem('sb-localhost-auth-token', session);
        }, [JSON.stringify({
          access_token: id, refresh_token: id, token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + left,
          user: { id, email: 'student@example.com', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' },
        })]);
      },
    };
    await student.set({ tables: { profiles: [maya(id)], lectures: [cellLecture] } });
    await use(student);
  },
});
export { expect };
