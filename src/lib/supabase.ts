import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { databaseFetch } from './patience';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Null when the app runs without a Supabase project (demo mode). */
export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }, global: { fetch: databaseFetch } })
    : null;

export const isDemo = !supabase;
