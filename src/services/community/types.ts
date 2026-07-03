export type ReactionKind = "heart" | "hug" | "sprout" | "star";
export type PostTag = "gratitude" | "encouragement";

export const REACTIONS: { kind: ReactionKind; emoji: string; label: string }[] = [
  { kind: "heart", emoji: "💛", label: "love" },
  { kind: "hug", emoji: "🤗", label: "hug" },
  { kind: "sprout", emoji: "🌱", label: "growth" },
  { kind: "star", emoji: "⭐", label: "shine" },
];

export const POST_TAGS: { tag: PostTag; emoji: string; label: string; placeholder: string }[] = [
  { tag: "gratitude", emoji: "🌿", label: "gratitude", placeholder: "something you're grateful for today…" },
  { tag: "encouragement", emoji: "💌", label: "encouragement", placeholder: "a kind word for a stranger who needs it…" },
];

export interface GardenPost {
  id: string;
  userId: string;
  body: string;
  tag: PostTag;
  createdAt: string;
  reactions: Partial<Record<ReactionKind, number>>;
  reactionTotal: number;
  mine: boolean;
  myReaction?: ReactionKind;
}
