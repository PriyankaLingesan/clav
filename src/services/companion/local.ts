import { choice } from "@/engine/rng";
import { ENCOURAGEMENTS, KIND_WORDS } from "@/data/affirmations";
import type { ChatMessage, CompanionContext } from "./types";

/**
 * Offline companion. A warm, rule-based responder used when no AI backend is
 * configured (or when the live call fails). It reads the same context object as
 * the LLM so the two experiences feel consistent.
 *
 * This is intentionally not trying to fool anyone into thinking it's an LLM —
 * it's a kind, dependable fallback that keeps Sprout present even offline.
 */

const CRISIS = [
  "suicide", "suicidal", "kill myself", "end my life", "want to die",
  "self harm", "self-harm", "hurt myself", "harming myself", "no reason to live",
];

const MOOD_GAME: { keys: string[]; game: string; gameId: string; why: string }[] = [
  { keys: ["anx", "panic", "overwhelm", "racing", "spiral"], game: "Breathing Garden", gameId: "breathing-garden", why: "we can slow things down one breath at a time" },
  { keys: ["stress", "tense", "angry", "frustrat", "wound up"], game: "Balloon Pop", gameId: "balloon-pop", why: "popping a few balloons is a nice little release" },
  { keys: ["sad", "down", "low", "lonely", "empty", "blue"], game: "Gratitude Forest", gameId: "gratitude-forest", why: "planting one small good thing can shift the light a little" },
  { keys: ["tired", "exhaust", "drained", "burn", "worn"], game: "Color Splash", gameId: "color-splash", why: "it asks nothing of you — just soft colors" },
  { keys: ["bored", "restless", "antsy", "fidget"], game: "Firefly Catch", gameId: "firefly-catch", why: "chasing fireflies is gently absorbing" },
  { keys: ["focus", "scattered", "distract", "foggy", "cant think", "can't think"], game: "Memory Clouds", gameId: "memory-clouds", why: "it's calm focus with no timer" },
];

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

function celebrate(ctx: CompanionContext): string | null {
  if ((ctx.streak ?? 0) >= 3) {
    return `A ${ctx.streak}-day streak — that's real tending, you know. Showing up gently, again and again, is the whole thing. I'm proud of you. 🌱`;
  }
  if ((ctx.level ?? 1) >= 3) {
    return `You're at level ${ctx.level} now. Every little visit added up to this. How are you feeling today?`;
  }
  return null;
}

export function localReply(messages: ChatMessage[], ctx: CompanionContext): string {
  const last = [...messages].reverse().find((m) => m.role === "user");
  const text = (last?.content ?? "").toLowerCase();

  // 1) Safety first.
  if (CRISIS.some((k) => text.includes(k))) {
    return "I'm really glad you told me, and I'm here with you. What you're feeling sounds heavy, and you don't have to carry it alone. If you might be in danger, please reach out to someone you trust or a local crisis line right now — they'll want to help. I'll stay right here in the meantime. 💛";
  }

  // 2) Greetings.
  if (/^(hi|hey|hello|yo|sup|good (morning|evening|afternoon))\b/.test(text) || text.length < 3) {
    const c = celebrate(ctx);
    if (c) return c;
    return `${choice(ENCOURAGEMENTS)} What's on your mind today?`;
  }

  // 3) Mood -> a gentle game suggestion.
  for (const m of MOOD_GAME) {
    if (m.keys.some((k) => text.includes(k))) {
      return `That sounds like a lot to sit with. Want to try ${m.game}? ${cap(m.why)}. [RECOMMEND: ${m.gameId}]`;
    }
  }

  // 4) Explicit intents.
  if (/(breath|breathe|calm down|anxious)/.test(text))
    return "Let's breathe together. The Breathing Garden paces it for you — a tree grows as you inhale and rests as you exhale. [RECOMMEND: breathing-garden]";
  if (/(grateful|gratitude|thankful)/.test(text))
    return "I love that. The Gratitude Forest is the perfect place — write one small thing and watch it grow into a tree. [RECOMMEND: gratitude-forest]";
  if (/(play|game|bored|something to do|recommend)/.test(text)) {
    const fav = ctx.favoriteGame ? ` You've enjoyed ${ctx.favoriteGame} before — want another round?` : " Want something new?";
    return `${fav} Try popping a few balloons! [RECOMMEND: balloon-pop]`;
  }
  if (/(thank|thanks|ty|appreciate)/.test(text))
    return choice(["Anytime. I'm always here in the garden. 🌿", "Of course. Be gentle with yourself today.", "That means a lot. Come back whenever you need a quiet minute."]);
  if (/(streak|level|progress|how am i|achievement|badge)/.test(text)) {
    return celebrate(ctx) ?? `You've played ${ctx.totalSessions ?? 0} little games so far, and planted ${ctx.gratitudeCount ?? 0} gratitudes. Small steps, real progress. What would feel good right now?`;
  }

  // 5) Reflective default.
  return choice([
    `I hear you. ${cap(choice(KIND_WORDS))}. Want to tell me a little more, or would a quiet game help right now?`,
    "Thank you for sharing that with me. There's no rush here — we can just be for a moment. Is there anything that might make the next few minutes a little softer?",
    "That's worth noticing. If you'd like, we could turn it into a gratitude, or play something gentle together. Whatever feels right.",
  ]);
}
