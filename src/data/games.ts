export type Mood =
  | "stressed"
  | "anxious"
  | "overwhelmed"
  | "exhausted"
  | "restless"
  | "unfocused"
  | "low";

export interface GameMeta {
  id: string;
  title: string;
  tagline: string;
  /** one-line "what you do" */
  blurb: string;
  /** rough session length shown on the card */
  length: string;
  accent: string; // tailwind color token bg
  emoji: string; // pixel-ish glyph used on cards
  moods: Mood[];
  /** higher = calmer / lower energy */
  calm: number;
  difficulty?: "easy" | "medium" | "hard";
  requiredLevel?: number;
}

export const GAMES: GameMeta[] = [
  {
    id: "balloon-pop",
    title: "Balloon Pop",
    tagline: "Pop the drifting sky",
    blurb: "Tap floating balloons for soft pops, combos and golden surprises.",
    length: "1–2 min",
    accent: "bg-peach",
    emoji: "🎈",
    moods: ["stressed", "restless", "anxious"],
    calm: 3,
  },
  {
    id: "whack-a-mole",
    title: "Meadow Moles",
    tagline: "Gentle garden tag",
    blurb: "Bop the sleepy moles as they peek through swaying grass.",
    length: "1–2 min",
    accent: "bg-meadow-light",
    emoji: "🐹",
    moods: ["restless", "stressed", "unfocused"],
    calm: 2,
  },
  {
    id: "gratitude-forest",
    title: "Gratitude Forest",
    tagline: "Grow what you're thankful for",
    blurb: "Write a small gratitude; a pixel fairy plants it in your forest.",
    length: "1–3 min",
    accent: "bg-meadow",
    emoji: "🧚",
    moods: ["low", "overwhelmed", "exhausted"],
    calm: 5,
  },
  {
    id: "breathing-garden",
    title: "Breathing Garden",
    tagline: "Breathe a tree to life",
    blurb: "Follow the glow — inhale and a pixel tree grows, exhale and it rests.",
    length: "1–3 min",
    accent: "bg-sky",
    emoji: "🌳",
    moods: ["anxious", "overwhelmed", "stressed"],
    calm: 5,
  },
  {
    id: "color-splash",
    title: "Color Splash",
    tagline: "A cozy coloring book",
    blurb: "Fill handcrafted pixel scenes with any colors you like. No rules, just calm.",
    length: "2–5 min",
    accent: "bg-berry",
    emoji: "🎨",
    moods: ["exhausted", "low", "unfocused"],
    calm: 4,
  },
  {
    id: "zen-garden",
    title: "Zen Sand Garden",
    tagline: "Rake patterns in the sand",
    blurb: "Drag to carve ripples; a soft wind slowly smooths them away.",
    length: "1–4 min",
    accent: "bg-wood-light",
    emoji: "🏵️",
    moods: ["overwhelmed", "anxious", "exhausted"],
    calm: 5,
  },
  {
    id: "firefly-catch",
    title: "Firefly Catch",
    tagline: "A quiet night meadow",
    blurb: "Gather glowing fireflies under the stars and northern lights.",
    length: "1–3 min",
    accent: "bg-night",
    emoji: "✨",
    moods: ["restless", "low", "anxious"],
    calm: 4,
  },
  {
    id: "bubble-garden",
    title: "Bubble Garden",
    tagline: "Pop a little kindness",
    blurb: "Each bubble holds a kind word. Pop them and let them land.",
    length: "1–2 min",
    accent: "bg-sky-deep",
    emoji: "🫧",
    moods: ["low", "stressed", "overwhelmed"],
    calm: 4,
  },
  {
    id: "memory-clouds",
    title: "Memory Clouds",
    tagline: "Match the drifting pairs",
    blurb: "Find matching clouds at your own pace. No timer, ever.",
    length: "2–4 min",
    accent: "bg-sky",
    emoji: "☁️",
    moods: ["unfocused", "anxious", "restless"],
    calm: 3,
  },
  {
    id: "rain-piano",
    title: "Rain Piano",
    tagline: "Play the falling rain",
    blurb: "Catch raindrops to ring out soft piano notes that always fit.",
    length: "1–4 min",
    accent: "bg-sky-dusk",
    emoji: "🎹",
    moods: ["exhausted", "overwhelmed", "low"],
    calm: 5,
  },
  {
    id: "pixel-fishing",
    title: "Pixel Fishing",
    tagline: "cast & wait",
    blurb: "Cast your line, wait for a nibble, and reel it in with a gentle tap.",
    length: "1–2 min",
    accent: "bg-sky-deep",
    emoji: "🎣",
    moods: ["exhausted", "unfocused", "low"],
    calm: 4,
    difficulty: "easy",
  },
  {
    id: "star-collector",
    title: "Star Collector",
    tagline: "draw the night sky",
    blurb: "Connect drifting stars into your own little constellations.",
    length: "2–4 min",
    accent: "bg-night",
    emoji: "🌟",
    moods: ["restless", "anxious", "low"],
    calm: 4,
    difficulty: "easy",
  },
  {
    id: "koi-pond",
    title: "Koi Pond",
    tagline: "a pond that follows you",
    blurb: "Koi drift after your hand; tap to scatter food and watch them gather.",
    length: "1–4 min",
    accent: "bg-sky",
    emoji: "🐟",
    moods: ["overwhelmed", "anxious", "exhausted"],
    calm: 5,
    difficulty: "medium",
  },
  {
    id: "fruit-catch",
    title: "Fruit Catch",
    tagline: "fill the basket",
    blurb: "Slide your basket to catch falling fruit; quick catches build combos.",
    length: "1–2 min",
    accent: "bg-peach",
    emoji: "🍎",
    moods: ["restless", "stressed", "unfocused"],
    calm: 3,
    difficulty: "medium",
  },
  {
    id: "mini-sokoban",
    title: "Mini Sokoban",
    tagline: "push with purpose",
    blurb: "Nudge crates onto the soft spots — a cozy little brain puzzle.",
    length: "2–5 min",
    accent: "bg-wood-light",
    emoji: "📦",
    moods: ["unfocused", "overwhelmed"],
    calm: 3,
    difficulty: "hard",
  },
  {
    id: "ice-puzzle",
    title: "Ice Glide",
    tagline: "slide and stop",
    blurb: "Glide across the ice until you hit something — gather gems, reach home.",
    length: "2–5 min",
    accent: "bg-sky-deep",
    emoji: "🧊",
    moods: ["unfocused", "restless"],
    calm: 3,
    difficulty: "hard",
  },
];

export const GAME_BY_ID: Record<string, GameMeta> = Object.fromEntries(
  GAMES.map((g) => [g.id, g])
);

export const MOOD_LABELS: Record<Mood, string> = {
  stressed: "Stressed",
  anxious: "Anxious",
  overwhelmed: "Overwhelmed",
  exhausted: "Worn out",
  restless: "Restless",
  unfocused: "Can't focus",
  low: "Feeling low",
};

export const MOOD_EMOJI: Record<Mood, string> = {
  stressed: "😣",
  anxious: "😟",
  overwhelmed: "🌊",
  exhausted: "🥱",
  restless: "⚡",
  unfocused: "🌫️",
  low: "🌧️",
};

/** Pick a few games that suit a mood, filtering by user level, calmest first. */
export function suggestForMood(mood: Mood, level = 99): GameMeta[] {
  return GAMES.filter((g) => g.moods.includes(mood) && (!g.requiredLevel || level >= g.requiredLevel))
    .sort((a, b) => b.calm - a.calm)
    .slice(0, 3);
}
