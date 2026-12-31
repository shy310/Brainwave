// Server configuration. Everything here is read from environment variables and
// never sent to the browser.
const num = (v: string | undefined, d: number) => (v && Number.isFinite(Number(v)) ? Number(v) : d);

export const env = {
  isProduction: process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production',
  openrouterKey: process.env.OPENROUTER_API_KEY ?? '',
  openrouterUrl: process.env.OPENROUTER_API_URL ?? 'https://openrouter.ai/api/v1/chat/completions',
  model: process.env.OPENROUTER_MODEL ?? 'google/gemini-3.8-flash',
  fallbackModel: process.env.OPENROUTER_FALLBACK_MODEL ?? 'openai/gpt-4o-mini',
  /** Fallback for requests with audio, PDFs or video, which the text fallback can't read. */
  mediaFallbackModel: process.env.OPENROUTER_MEDIA_FALLBACK_MODEL ?? 'google/gemini-3.5-flash-lite',
  /** How hard the model thinks before it answers: minimal, low, medium, high, or off (the model's default). */
  reasoning: (process.env.OPENROUTER_REASONING ?? 'low').trim().toLowerCase(),
  /**
   * Use only AI services that keep nothing and train on nothing (OpenRouter's "zero data retention").
   * Every default model above has one. Set to off when choosing a model that doesn't.
   */
  privateAi: (process.env.OPENROUTER_ZDR ?? 'on').trim().toLowerCase() !== 'off',
  /**
   * How lecture audio is transcribed:
   *  - 'llm' (default): an audio-capable chat model, with a cleanup prompt.
   *  - 'stt': a dedicated speech-to-text model (OpenRouter /audio/transcriptions),
   *    falling back to 'llm' if it fails.
   */
  transcribeMode: (process.env.TRANSCRIBE_MODE === 'stt' ? 'stt' : 'llm') as 'stt' | 'llm',
  transcribeModel: process.env.TRANSCRIBE_MODEL ?? 'openai/gpt-4o-mini-transcribe',
  /** In 'stt' mode, also run the LLM cleanup prompt on the text (fillers, math as LaTeX). */
  transcribeCleanup: process.env.TRANSCRIBE_CLEANUP === 'true',
  /** Origins allowed to call the API from another origin: the Android app's WebView. */
  corsOrigins: (process.env.CORS_ORIGINS ?? 'https://localhost,capacitor://localhost').split(',').map((o) => o.trim()).filter(Boolean),
  supabaseUrl: (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '').replace(/\/$/, ''),
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY ?? '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  dailyLimit: num(process.env.AI_DAILY_LIMIT, 200),
  perMinuteLimit: num(process.env.AI_PER_MINUTE_LIMIT, 20),
  /** All students together, a day: the most the AI may do, whatever happens. 0: no ceiling. */
  appDailyLimit: num(process.env.AI_APP_DAILY_LIMIT, 4_000),
  appTtsDailyChars: num(process.env.TTS_APP_DAILY_CHARS, 600_000),
  /** While the database that counts can't be reached: this much for one student an hour, and ten times this for everybody. */
  backupHourlyLimit: num(process.env.AI_BACKUP_HOURLY_LIMIT, 30),
  allowDemo: process.env.ALLOW_DEMO_MODE === 'true',
  // Natural narration voices (Microsoft Azure AI Speech). Optional: without them
  // the app falls back to the device's built-in voices.
  azureSpeechKey: process.env.AZURE_SPEECH_KEY ?? '',
  azureSpeechRegion: (process.env.AZURE_SPEECH_REGION ?? '').trim().toLowerCase(),
  ttsDailyChars: num(process.env.TTS_DAILY_CHARS, 60_000),
  /**
   * Natural voices through OpenRouter's text-to-speech, using the same
   * OPENROUTER_API_KEY — used when Azure isn't set up. TTS_PROVIDER=off turns
   * natural voices off; TTS_MODEL picks the model (it must speak Hebrew);
   * TTS_VOICES is "first voice,second voice" (narrator / podcast hosts).
   */
  ttsProvider: (process.env.TTS_PROVIDER ?? 'auto').trim().toLowerCase(),
  ttsModel: process.env.TTS_MODEL ?? 'elevenlabs/eleven-v4-turbo',
  /** `off`: podcast hosts say every line the same way (if a voice model reads "[laughing]" out loud). */
  ttsTones: (process.env.TTS_TONES ?? '').trim().toLowerCase() !== 'off',
  ttsVoices: (process.env.TTS_VOICES ?? 'sarah,brian').split(',').map((v) => v.trim()).filter(Boolean),
  /** Who sends web pushes (a link to the site); push services may contact it. Vercel sets the production host. */
  pushSubject: process.env.PUSH_SUBJECT
    ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://brainwave.example'),
  /** Emails to the parents of children under 13 go out through AgentMail, from the support inbox. The key needs only the right to send. */
  agentmailKey: process.env.AGENTMAIL_API_KEY ?? '',
  mailInbox: (process.env.AGENTMAIL_INBOX ?? process.env.VITE_SUPPORT_EMAIL ?? '').trim(),
  /** The site a parent's link opens. Never taken from a request, which could name another site. A test deployment links to itself. */
  siteUrl: (process.env.PUBLIC_URL
    ?? (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}`
      : process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:5173')).replace(/\/$/, ''),
};

const azureReady = () => Boolean(env.azureSpeechKey && /^[a-z0-9]+$/.test(env.azureSpeechRegion));

/** Which service reads narration aloud, if any. */
export const ttsService = (): 'azure' | 'openrouter' | null => {
  if (env.ttsProvider === 'off') return null;
  if (env.ttsProvider !== 'openrouter' && azureReady()) return 'azure';
  if (env.ttsProvider !== 'azure' && env.openrouterKey && env.ttsVoices.length) return 'openrouter';
  return null;
};

export const ttsConfigured = () => ttsService() !== null;

export const supabaseConfigured = () => Boolean(env.supabaseUrl && env.supabaseAnonKey);

/**
 * Demo mode lets the app run with no Supabase project (local development and
 * automated tests). It is never allowed in production, so the AI endpoints can
 * never be used anonymously on the live site.
 */
export const demoModeActive = () => !supabaseConfigured() && !env.isProduction && env.allowDemo;
