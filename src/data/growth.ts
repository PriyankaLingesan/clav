import type { SaveData } from "@/context/SaveContext";

/**
 * The Growth Tree — clav's central, long-term progression.
 *
 * Pure logic only (no React, no storage). The tree's stage is *derived* from the
 * player's real wellness actions already tracked in SaveContext, so it can never
 * drift out of sync and needs no extra bookkeeping.
 */

export interface GrowthStage {
  name: string;
  min: number;
  blurb: string;
}

export const STAGES: GrowthStage[] = [
  { name: "Seed", min: 0, blurb: "freshly planted — every garden starts here" },
  { name: "Sprout", min: 40, blurb: "a first green shoot reaches up" },
  { name: "Sapling", min: 120, blurb: "small but growing steadily" },
  { name: "Young Tree", min: 260, blurb: "branches stretching into the sky" },
  { name: "Leafy Tree", min: 460, blurb: "full of leaves — and the first flowers" },
  { name: "Blooming", min: 740, blurb: "in bloom; butterflies have found you" },
  { name: "Fruiting", min: 1100, blurb: "bearing fruit, with birds in the branches" },
  { name: "Ancient Tree", min: 1600, blurb: "a magnificent old soul of the forest" },
];

export interface TreeStyle {
  id: string;
  name: string;
  leaf: string;
  leafDark: string;
  leafLight: string;
  blossom?: string;
  minStage: number;
}

export const TREE_STYLES: TreeStyle[] = [
  { id: "oak", name: "Oak", leaf: "#7bb661", leafDark: "#356b34", leafLight: "#a8d68a", minStage: 0 },
  { id: "sakura", name: "Sakura", leaf: "#f3a9c4", leafDark: "#d96c8b", leafLight: "#ffd9e6", blossom: "#fff8e8", minStage: 5 },
  { id: "maple", name: "Maple", leaf: "#f0934e", leafDark: "#c4612a", leafLight: "#f7c889", blossom: "#f7d36b", minStage: 6 },
  { id: "midnight", name: "Midnight", leaf: "#6b8fd6", leafDark: "#3a4f8a", leafLight: "#b6c8f2", blossom: "#cfd8ff", minStage: 7 },
];

export interface GrowthState {
  score: number;
  stageIndex: number;
  stage: GrowthStage;
  next: GrowthStage | null;
  progressToNext: number; // 0..1
  pointsToNext: number;
  unlocked: {
    leaves: boolean;
    flowers: boolean;
    butterflies: boolean;
    birds: boolean;
    fruits: boolean;
    decorations: boolean;
  };
  contributions: { key: string; label: string; emoji: string; points: number }[];
}

export function computeGrowth(data: SaveData): GrowthState {
  const contributions = [
    { key: "xp", label: "games & XP", emoji: "🎮", points: Math.round(data.xp) },
    { key: "gratitude", label: "gratitudes", emoji: "🌿", points: data.gratitude.length * 15 },
    { key: "journal", label: "journal entries", emoji: "📖", points: data.journal.length * 12 },
    { key: "checkins", label: "mood check-ins", emoji: "🌤️", points: data.mood.length * 8 },
    { key: "streak", label: "current streak", emoji: "🔥", points: data.streak.count * 20 },
    { key: "badges", label: "badges", emoji: "🏅", points: data.achievements.length * 10 },
  ];
  const score = contributions.reduce((s, c) => s + c.points, 0);

  let stageIndex = 0;
  for (let i = 0; i < STAGES.length; i++) if (score >= STAGES[i].min) stageIndex = i;
  const stage = STAGES[stageIndex];
  const next = STAGES[stageIndex + 1] ?? null;
  const span = next ? next.min - stage.min : 1;
  const progressToNext = next ? Math.min(1, (score - stage.min) / span) : 1;
  const pointsToNext = next ? Math.max(0, next.min - score) : 0;

  return {
    score,
    stageIndex,
    stage,
    next,
    progressToNext,
    pointsToNext,
    unlocked: {
      leaves: stageIndex >= 2,
      flowers: stageIndex >= 4,
      butterflies: stageIndex >= 5,
      birds: stageIndex >= 6,
      fruits: stageIndex >= 6,
      decorations: stageIndex >= 7,
    },
    contributions,
  };
}

export function stylesForStage(stageIndex: number): TreeStyle[] {
  return TREE_STYLES.filter((s) => stageIndex >= s.minStage);
}
