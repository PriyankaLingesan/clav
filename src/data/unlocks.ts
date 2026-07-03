/** Cosmetic unlocks earned with levels — pure delight, never gated gameplay. */

export interface Unlock {
  id: string;
  kind: "environment" | "music" | "avatar" | "pet";
  name: string;
  emoji: string;
  level: number;
}

export const UNLOCKS: Unlock[] = [
  { id: "env-meadow", kind: "environment", name: "Sunny Meadow", emoji: "🌼", level: 1 },
  { id: "avatar-sprout", kind: "avatar", name: "Sprout", emoji: "🌱", level: 1 },
  { id: "music-meadow", kind: "music", name: "Meadow Hum", emoji: "🎵", level: 1 },
  { id: "pet-cat", kind: "pet", name: "Pixel Cat", emoji: "🐱", level: 2 },
  { id: "avatar-chick", kind: "avatar", name: "Chick", emoji: "🐣", level: 2 },
  { id: "env-dusk", kind: "environment", name: "Golden Dusk", emoji: "🌇", level: 3 },
  { id: "avatar-fox", kind: "avatar", name: "Fox", emoji: "🦊", level: 3 },
  { id: "pet-frog", kind: "pet", name: "Pixel Frog", emoji: "🐸", level: 4 },
  { id: "avatar-koala", kind: "avatar", name: "Koala", emoji: "🐨", level: 4 },
  { id: "music-rain", kind: "music", name: "Soft Rain", emoji: "🌧️", level: 5 },
  { id: "env-night", kind: "environment", name: "Starry Night", emoji: "🌌", level: 5 },
  { id: "avatar-bear", kind: "avatar", name: "Bear", emoji: "🐻", level: 5 },
  { id: "avatar-owl", kind: "avatar", name: "Owl", emoji: "🦉", level: 6 },
  { id: "pet-bunny", kind: "pet", name: "Pixel Bunny", emoji: "🐰", level: 7 },
  { id: "avatar-tiger", kind: "avatar", name: "Tiger", emoji: "🐯", level: 7 },
  { id: "env-snow", kind: "environment", name: "Quiet Snow", emoji: "❄️", level: 8 },
  { id: "avatar-lion", kind: "avatar", name: "Lion", emoji: "🦁", level: 8 },
  { id: "avatar-deer", kind: "avatar", name: "Deer", emoji: "🦌", level: 9 },
  { id: "pet-firefly", kind: "pet", name: "Firefly Friend", emoji: "✨", level: 10 },
  { id: "avatar-unicorn", kind: "avatar", name: "Unicorn", emoji: "🦄", level: 10 },
  { id: "avatar-dragon", kind: "avatar", name: "Dragon", emoji: "🐲", level: 12 },
];

/** XP curve — gentle and forgiving. */
export function levelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(xp / 10)) + 1);
}
export function xpForLevel(level: number): number {
  return Math.pow(level - 1, 2) * 10;
}
export function levelProgress(xp: number): { level: number; into: number; need: number; pct: number } {
  const level = levelFromXp(xp);
  const cur = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const into = xp - cur;
  const need = next - cur;
  return { level, into, need, pct: Math.min(1, into / need) };
}

export function unlocksForLevel(level: number): Unlock[] {
  return UNLOCKS.filter((u) => u.level === level);
}
