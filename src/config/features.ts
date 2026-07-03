import { isSupabaseConfigured } from "./env";

/**
 * Central feature flags. The whole app is designed to run fully offline with
 * local-only persistence; wiring up Supabase progressively lights features up.
 *
 * - `aiCompanion` UI is ALWAYS available. When `aiLive` is false it falls back to
 *   a warm, scripted local responder so the companion still works offline.
 */
export const features = {
  /** A Supabase backend is configured (community, cloud sync, live AI proxy). */
  backend: isSupabaseConfigured,
  /** The companion experience is always present. */
  aiCompanion: true,
  /** Real LLM responses (via the Edge Function proxy) vs. local scripted fallback. */
  aiLive: isSupabaseConfigured,
  /** Shared community garden (needs the backend). */
  community: isSupabaseConfigured,
  /** Optional cloud sync of local progress (needs the backend). */
  cloudSync: isSupabaseConfigured,
} as const;

export type FeatureFlags = typeof features;
