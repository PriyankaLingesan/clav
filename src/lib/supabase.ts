import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured } from "@/config/env";

/**
 * The shared Supabase client, or `null` when no project is configured.
 *
 * Always guard usage: `if (!supabase) return ...`. This lets every backed
 * feature degrade gracefully to local-only behavior when the app runs without a
 * backend (e.g. a fresh clone with no `.env`).
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(env.supabaseUrl as string, env.supabaseAnonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
      global: { headers: { "x-clav-client": "web" } },
    })
  : null;

/**
 * Ensures we have *some* session for RLS-protected reads/writes.
 * Uses Supabase anonymous auth so the "Anonymous Garden" truly is anonymous.
 * Safe to call repeatedly; resolves to null when there's no backend.
 */
export async function ensureSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;
  const { data: anon, error } = await supabase.auth.signInAnonymously();
  if (error) {
    // Anonymous sign-in may be disabled in the project; fail soft.
    return null;
  }
  return anon.session;
}
