import { z } from 'zod';

/** Under this age a parent has to say yes first. */
export const GROWN_AT = 13;
/** How long a child's account waits for that before it is deleted. */
export const WAIT_DAYS = 7;

/** A real day as YYYY-MM-DD, not in the future and not before anybody alive was born. */
export const birthDay = (year: number, month: number, day: number): string | null => {
  const d = new Date(Date.UTC(year, month - 1, day));
  return Number.isInteger(year) && year >= 1900 && d.getUTCMonth() === month - 1 && d.getUTCDate() === day ? d.toISOString().slice(0, 10) : null;
};

/** The day they turn 13. Somebody born on 29 February: 1 March, never a day early. */
export const turns13 = (birth: string): string => {
  const [y, m, d] = birth.split('-').map(Number);
  return new Date(Date.UTC(y + GROWN_AT, m - 1, d)).toISOString().slice(0, 10);
};
export const isUnder13 = (birth: string, today = new Date()): boolean => turns13(birth) > today.toISOString().slice(0, 10);

const Email = z.string().trim().toLowerCase().max(254).pipe(z.email());
export const isEmail = (text: string) => Email.safeParse(text).success;

/** What goes along with a new account (read by `age_from_signup` in migration 0036). From 13 on: not the date. */
export const ageForSignUp = (birth: string, parent: string): Record<string, unknown> =>
  (isUnder13(birth) ? { turns_13_on: turns13(birth), parent_email: parent.trim().toLowerCase() } : { grown: true });

export const AgeSchema = z.object({
  birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((s) => {
    const [y, m, d] = s.split('-').map(Number);
    // A day ahead of UTC is still today somewhere.
    return birthDay(y, m, d) !== null && s <= new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  }).optional(), // left out when a waiting child asks for another email
  /** Only for a child. */
  parent: Email.optional(),
  locale: z.string().max(5).optional(),
});

/** What the app may know about the age of the one who is signed in (the function `my_age` in migration 0036). */
export interface MyAge {
  /** They told us. Until then the app asks. */
  asked: boolean;
  child: boolean;
  /** False while a child's account waits for a parent. */
  open: boolean;
  /** While it waits: whom we wrote to, and when the account is deleted. */
  parent?: string | null;
  until?: string | null;
  mailed?: boolean;
}
export const GROWN: MyAge = { asked: true, child: false, open: true };

export const readAge = (raw: unknown): MyAge | null => {
  const a = raw as Partial<MyAge> | null;
  if (!a || typeof a !== 'object' || typeof a.asked !== 'boolean' || typeof a.child !== 'boolean' || typeof a.open !== 'boolean') return null;
  return { asked: a.asked, child: a.child, open: a.open, parent: typeof a.parent === 'string' ? a.parent : null, until: typeof a.until === 'string' ? a.until : null, mailed: a.mailed === true };
};

/** The server's "no" while an account's age is unknown or a parent hasn't said yes. */
export const AGE_CODE = 4513;

/** What a parent sees behind their link. */
export interface ParentView { status: 'waiting' | 'open'; /** The child's address, partly hidden. */ account: string; name: string; until: string | null; approvedAt: string | null }

/** "m•••@gmail.com": enough for a parent to know which account it is. */
export const hideEmail = (email: string) => email.replace(/^(.)[^@]*/, '$1•••');

/** The tables with a student's own rows: whose row it is, what to sort by, and how many rows to ask for at once (a lecture is big). */
export const OWN_TABLES: Record<string, [owner: string, key: string, page: number]> = {
  profiles: ['id', 'id', 10], topic_progress: ['user_id', 'topic_id', 1000], study_days: ['user_id', 'day', 1000],
  class_slots: ['user_id', 'id', 1000], deadlines: ['user_id', 'id', 1000], exams: ['user_id', 'id', 1000], reminder_settings: ['user_id', 'user_id', 10],
  lectures: ['user_id', 'id', 20], lecture_folders: ['user_id', 'id', 1000], card_reviews: ['user_id', 'card_key', 1000], mistakes: ['user_id', 'key', 500],
  media: ['user_id', 'id', 50], essays: ['user_id', 'id', 100], grader_tasks: ['user_id', 'id', 100],
};
