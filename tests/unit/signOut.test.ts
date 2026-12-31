import { execSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { atSignOut } from '@/lib/wipe';
import { readLink } from '@/features/auth/recovery';
import { PASSWORD_TEXTS } from '@/features/auth/passwordTexts';

describe('what stays on a shared device after signing out', () => {
  it('keeps the device settings and what is not sent yet', () => {
    for (const k of ['bw.locale', 'bw.theme', 'bw.wave', 'bw.sounds', 'bw.outbox.u1', 'bw.essays.u1', 'bw.aside.u1', 'sb-x-auth-token']) expect(atSignOut(k), k).toBe('keep');
  });
  it('puts scores and places aside for their owner', () => {
    for (const k of ['bw.dive.best', 'bw.arcade.best.snake', 'bw.readAt.l1', 'bw.went.v1', 'bw.studyReminder']) expect(atSignOut(k), k).toBe('aside');
  });
  it('removes everything a student wrote, and any key nobody has thought about', () => {
    for (const k of ['bw.grader.draft', 'bw.grader.history', 'bw.codeBoard', 'bw.mathBoard', 'bw.recall', 'bw.practised', 'bw.lesson.x', 'bw.slips', 'bw.stuck.q', 'bw.chats.u1', 'bw.account', 'bw.age', 'bw.essays', 'bw.newThing']) expect(atSignOut(k), k).toBe('remove');
  });
  it('knows every key the app uses, so keeping one is a decision', () => {
    const used = new Set(execSync(`grep -rhoE "['\\\`]bw\\.[A-Za-z][A-Za-z.]*" src --include=*.ts --include=*.tsx`).toString().split('\n').filter(Boolean).map((k) => k.slice(1)));
    const kept = [...used].filter((k) => atSignOut(k.endsWith('.') ? `${k}x` : k) === 'keep').sort();
    expect(kept).toEqual(['bw.aside.', 'bw.chunkReload', 'bw.earWait', 'bw.essays.', 'bw.guestQuiet', 'bw.lectures.view', 'bw.locale', 'bw.mediaLanguage', 'bw.outbox.', 'bw.podcastRate', 'bw.readLook', 'bw.readRate', 'bw.sayQuestions', 'bw.sounds', 'bw.test.pieces', 'bw.test.uploadMaxMinutes', 'bw.theme', 'bw.videoRate', 'bw.wave', 'bw.wave.parties', 'bw.wave.seen']);
  });
});

describe('the address of a link in our emails', () => {
  it('tells a new password from a normal sign-in and from a dead link', () => {
    expect(readLink('#access_token=a&refresh_token=b&type=recovery')).toBe('recovery');
    expect(readLink('#access_token=a&refresh_token=b&type=signup')).toBeNull();
    expect(readLink('#type=recovery')).toBeNull();
    expect(readLink('#error=access_denied&error_code=otp_expired')).toBe('bad');
    expect(readLink('?error=access_denied&error_code=otp_expired#error=x')).toBe('bad');
    expect(readLink('#error=access_denied')).toBeNull();
    expect(readLink('')).toBeNull();
  });
  it('has every text in every language', () => {
    const keys = Object.keys(PASSWORD_TEXTS.en);
    for (const t of Object.values(PASSWORD_TEXTS)) expect(Object.keys(t)).toEqual(keys);
  });
});
