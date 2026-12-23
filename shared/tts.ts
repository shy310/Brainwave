import { z } from 'zod';
import { CLOUD_VOICES, MAX_TTS_CHARS } from './limits.js';
export { CLOUD_VOICES, VOICE_PAIRS, MAX_TTS_CHARS, type CloudVoice } from './limits.js';

export const TtsInputSchema = z.object({
  text: z.string().trim().min(1).max(MAX_TTS_CHARS),
  voice: z.enum(CLOUD_VOICES),
});
export type TtsInput = z.infer<typeof TtsInputSchema>;
