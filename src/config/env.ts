/**
 * Typed access to client-safe environment variables.
 *
 * Only `VITE_`-prefixed vars are exposed to the browser by Vite. The Supabase
 * anon key is safe to ship (it's protected by Row-Level Security). LLM provider
 * keys are NEVER read here — they live only as Supabase Edge Function secrets on
 * the server, so they can never end up in the client bundle.
 */

export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
  /** Optional: lets the UI label which model is active without exposing keys. */
  aiProviderLabel: import.meta.env.VITE_AI_PROVIDER_LABEL as string | undefined,
};

/** True when a Supabase project is wired up. Everything degrades gracefully when false. */
export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
