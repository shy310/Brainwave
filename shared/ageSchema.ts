import { z } from 'zod';
import { birthDay } from './age.js';

const Email = z.string().trim().toLowerCase().max(254).pipe(z.email());

/** What the app sends to /api/account/age. */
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
