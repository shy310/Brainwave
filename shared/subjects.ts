/** The subjects alone, without the curriculum's texts (they are heavy, and the first screens don't need them). */
export const SUBJECTS = ['math', 'science', 'geography', 'history', 'coding', 'economics'] as const;
export type Subject = (typeof SUBJECTS)[number];
