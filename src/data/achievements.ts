export interface Achievement {
  id: string;
  name: string;
  desc: string;
  emoji: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-visit", name: "First Light", desc: "Open clav for the first time", emoji: "🌅" },
  { id: "first-game", name: "First Steps", desc: "Finish your first game", emoji: "👣" },
  { id: "five-games", name: "Wanderer", desc: "Play 5 sessions", emoji: "🍃" },
  { id: "all-games", name: "Explorer", desc: "Try every game at least once", emoji: "🗺️" },
  { id: "streak-3", name: "Tending", desc: "A 3-day streak", emoji: "🌱" },
  { id: "streak-7", name: "In Bloom", desc: "A 7-day streak", emoji: "🌸" },
  { id: "gratitude-1", name: "Thankful", desc: "Plant your first gratitude", emoji: "💚" },
  { id: "gratitude-10", name: "Grateful Grove", desc: "Plant 10 gratitudes", emoji: "🌳" },
  { id: "breath-cycle", name: "Deep Breath", desc: "Finish a full breathing session", emoji: "🌬️" },
  { id: "balloon-50", name: "Sky Tapper", desc: "Pop 50 balloons total", emoji: "🎈" },
  { id: "color-finish", name: "Little Artist", desc: "Color in a whole picture", emoji: "🖌️" },
  { id: "firefly-20", name: "Lantern Heart", desc: "Catch 20 fireflies", emoji: "✨" },
  { id: "level-5", name: "Settled In", desc: "Reach level 5", emoji: "⭐" },
  { id: "daily-done", name: "Daily Calm", desc: "Complete a daily challenge", emoji: "📅" },
  { id: "kindness", name: "Kind Soul", desc: "Share a note in the Anonymous Garden", emoji: "💌" },
  { id: "journal-1", name: "Dear Diary", desc: "Write your first journal entry", emoji: "📖" },
  { id: "challenges-7", name: "Steady Soul", desc: "Complete 7 daily challenges", emoji: "📅" },
  { id: "playtime-30", name: "Time Well Spent", desc: "Spend 30 calm minutes in clav", emoji: "⏳" },
];

export const ACH_BY_ID: Record<string, Achievement> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a])
);
