import { MOOD_LABELS, suggestForMood, type GameMeta, type Mood } from "./games";

/**
 * Turns a self-reported mood into a small set of gentle, tailored suggestions
 * across the whole app: a couple of games, maybe a breath, a chat with Sprout,
 * and a reflective prompt. Pure logic — UI just renders the result.
 */

export interface MoodRecommendation {
  mood: Mood;
  intro: string;
  games: GameMeta[];
  /** suggest the Breathing Garden prominently */
  breathe: boolean;
  /** a reflective question to journal / talk through */
  reflectPrompt: string;
  /** the opener sent to Sprout if the user wants to talk */
  companionOpener: string;
}

const INTROS: Record<Mood, string> = {
  stressed: "Stress is your body asking for a small pause. Let's take one.",
  anxious: "When the mind races, slowing the breath helps it land. No rush.",
  overwhelmed: "Too much at once is real. Let's shrink the world to one gentle thing.",
  exhausted: "You're running low — that's allowed. Let's do something that asks nothing.",
  restless: "That buzzy, can't-settle feeling needs an outlet. Let's give it one.",
  unfocused: "A foggy mind isn't a broken one. A little calm focus can clear it.",
  low: "Feeling low is heavy. Be gentle — we'll add one small bit of light.",
};

const REFLECT: Record<Mood, string> = {
  stressed: "What's one thing you could take off your plate, even briefly?",
  anxious: "What's the smallest next step that feels doable right now?",
  overwhelmed: "If only one thing mattered today, what would it be?",
  exhausted: "What does your body actually need in this moment?",
  restless: "What would help you feel a little more settled right now?",
  unfocused: "What's one small thing worth your attention next?",
  low: "What's one tiny thing that's still okay today?",
};

export function recommendForMood(mood: Mood, level = 99): MoodRecommendation {
  const calming: Mood[] = ["anxious", "overwhelmed", "stressed"];
  return {
    mood,
    intro: INTROS[mood],
    games: suggestForMood(mood, level),
    breathe: calming.includes(mood),
    reflectPrompt: REFLECT[mood],
    companionOpener: `I'm feeling ${MOOD_LABELS[mood].toLowerCase()} right now.`,
  };
}
