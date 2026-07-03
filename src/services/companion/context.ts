import type { SaveData } from "@/context/SaveContext";
import { todayKey } from "@/context/SaveContext";
import { GAME_BY_ID, MOOD_LABELS } from "@/data/games";
import { ACHIEVEMENTS } from "@/data/achievements";
import { levelFromXp } from "@/data/unlocks";
import { computeGrowth } from "@/data/growth";
import type { CompanionContext } from "./types";

/**
 * Distill the full local save into the small, privacy-light snapshot the
 * companion uses. Keeps business logic out of the UI and out of the network call.
 */
export function buildCompanionContext(
  data: SaveData,
  timeOfDay: "day" | "night",
): CompanionContext {
  const played = Object.entries(data.games)
    .filter(([, s]) => s.plays > 0)
    .sort((a, b) => b[1].plays - a[1].plays);

  const topGames = played
    .slice(0, 3)
    .map(([id, s]) => ({ title: GAME_BY_ID[id]?.title ?? id, plays: s.plays }));

  const growth = computeGrowth(data);

  return {
    level: levelFromXp(data.xp),
    streak: data.streak.count,
    totalSessions: data.totalSessions,
    recentMoods: data.mood.slice(0, 3).map((m) => MOOD_LABELS[m.mood] ?? m.mood),
    topGames,
    favoriteGame: topGames[0]?.title,
    gratitudeCount: data.gratitude.length,
    achievementsUnlocked: data.achievements.length,
    achievementsTotal: ACHIEVEMENTS.length,
    treeStage: growth.stage.name,
    dailyDone: data.daily.day === todayKey(),
    timeOfDay,
  };
}
