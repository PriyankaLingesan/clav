/** Shared types for the AI Companion ("Sprout"). */

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  ts: number;
  /** Where an assistant reply came from — useful for subtle UI hints. */
  source?: "ai" | "local";
}

/** Compact, already-summarized snapshot of the player's progress. */
export interface CompanionContext {
  level?: number;
  streak?: number;
  totalSessions?: number;
  recentMoods?: string[];
  topGames?: { title: string; plays: number }[];
  favoriteGame?: string;
  gratitudeCount?: number;
  achievementsUnlocked?: number;
  achievementsTotal?: number;
  treeStage?: string;
  dailyDone?: boolean;
  timeOfDay?: "day" | "night";
}

export interface SuggestedAction {
  label: string;
  /** A prompt to send as the user, or a route to navigate to. */
  send?: string;
  to?: string;
}
