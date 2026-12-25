// A photo of a word list: what is sent to the AI, and what comes back.
import { z } from 'zod';
import { MAX_IMAGE_DATA_URL } from './lectures.js';

export const PhotoWordsInputSchema = z.object({
  image: z.string().max(MAX_IMAGE_DATA_URL).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/, 'Expected a JPEG, PNG or WebP image'),
});
export const PhotoWordsSchema = z.object({
  words: z.array(z.object({ word: z.string(), meaning: z.string().default(''), unsure: z.boolean().default(false) })).max(300),
});
export type PhotoWords = z.infer<typeof PhotoWordsSchema>;
