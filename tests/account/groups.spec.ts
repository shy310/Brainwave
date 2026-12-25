import { test, expect } from './fixtures';
import { en } from '../../src/i18n/en';
import { utcDay, weekStart } from '../../shared/challenge';

const G = '22222222-2222-4222-8222-222222222222', tc = en.groups.challenge;
const question = { kind: 'choice', prompt: 'Which part makes the energy?', options: ['The wall', 'The mitochondria', 'The nucleus', 'The water'], correctIndex: 1, answer: 'The mitochondria', accepted: [], check: '', hint: '', explanation: 'That is where sugar is burned.' };
const classmates = ['Ann', 'Ben', 'Cy', 'Dee', 'Eli'].map((name, i) => ({ id: `cccccccc-0000-4000-8000-00000000000${i}`, name }));

for (const has0035 of [false, true]) test(`a group (${has0035 ? 'with' : 'before'} migration 0035): the others see how many were right, never who was wrong or who came last, and a lost connection is no empty board`, async ({ page, student }) => {
  const at = new Date().toISOString(), people = [...classmates, { id: student.id, name: 'Maya' }];
  await student.set({ tables: { ...(await student.saved()).tables,
    study_groups: [{ id: G, name: 'Cell crew', owner_id: classmates[0].id, invite_code: 'abcdefghijkl', created_at: at }],
    group_members: people.map((p) => ({ group_id: G, user_id: p.id, role: 'member', display_name: p.name, joined_at: at })),
    group_shares: [{ id: '33333333-3333-4333-8333-333333333333', group_id: G, shared_by: classmates[0].id, sharer_name: 'Ann', title: 'Cells', notes: null, flashcards: null, quiz: { questions: [question] }, created_at: at }],
    group_daily: classmates.slice(0, 2).map((p, i) => ({ group_id: G, user_id: p.id, day: utcDay(), correct: i === 0, display_name: p.name })),
    group_scores: people.map((p, i) => ({ group_id: G, user_id: p.id, week: weekStart(), game: 'glide', best: 900 - i * 100, display_name: p.name })),
    ...(has0035 && { has_0035: [{}] }),
  } });
  // What the browser is told about today's question.
  const told: string[] = [];
  page.on('response', (res) => { if (/group_daily/.test(res.url()) && res.ok()) void res.text().then((x) => told.push(x), () => {}); });
  await student.signIn(page);
  await page.goto(`/groups/${G}`);
  await expect(page.getByText(tc.answered(2, 6))).toBeVisible();
  // Before answering there's nothing to copy: not even how many were right.
  await expect(page.getByText(tc.right(1, 2))).toBeHidden();
  await page.getByRole('group', { name: tc.daily }).getByRole('button', { name: /The mitochondria/ }).click();
  await expect(page.getByText(tc.right(2, 3))).toBeVisible();
  await expect(page.getByText('That is where sugar is burned.')).toBeVisible();

  // With the migration not even the answer of the server says who was wrong.
  expect(told.length).toBeGreaterThan(0);
  expect(told.some((x) => x.includes('"correct"'))).toBe(!has0035);

  const board = page.getByRole('list', { name: `${tc.board}: ${en.game.glide.name}` });
  await expect(board.getByRole('listitem')).toHaveCount(4);
  await expect(board.locator('[data-place]')).toHaveText(['1', '2', '3', '']);
  await expect(board.getByRole('listitem').last()).toContainText('Maya');
  await expect(board.getByText('Eli')).toHaveCount(0);

  // The scores and today's answers can't be read: that is said, and nobody is asked to answer again.
  await page.route(/rest\/v1\/(rpc\/)?group_(daily|scores)/, (r) => r.fulfill({ status: 500, json: { message: 'down' } }));
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Cell crew' })).toBeVisible();
  await expect(page.getByRole('alert').filter({ hasText: en.errors.noConnection })).toHaveCount(2, { timeout: 20_000 });
  await expect(page.getByText(tc.noScores)).toBeHidden();
  await expect(page.getByText(question.prompt)).toBeHidden();
});
