/** All pre-written. No AI, no network — just kind words. */

export const KIND_WORDS: string[] = [
  "you're doing better than you think",
  "this feeling will pass",
  "you are allowed to rest",
  "small steps still count",
  "you showed up today",
  "be gentle with yourself",
  "you don't have to be okay right now",
  "your pace is the right pace",
  "you are worth slowing down for",
  "breathe — there's no rush",
  "you've survived every hard day so far",
  "it's okay to start over",
  "you matter, quietly and completely",
  "let it be enough for now",
  "you can put it down for a moment",
  "softness is not weakness",
  "you are more than your worst day",
  "one kind breath at a time",
  "you're allowed to take up space",
  "tomorrow is a fresh little world",
  "you are growing, even unseen",
  "rest is productive too",
  "you're carrying a lot — set some down",
  "kindness counts when it's for you",
];

export const ENCOURAGEMENTS: string[] = [
  "Welcome back. Glad you're here.",
  "Whatever brought you here, you're safe to slow down now.",
  "Let's take a small, soft minute together.",
  "No goals here — just a gentle place to land.",
  "You made a kind choice coming here.",
  "Take the next minute just for you.",
  "Nothing to fix. Just a little calm.",
  "However today's going, this minute is yours.",
];

export const SESSION_DONE: string[] = [
  "That was a kind thing to do for yourself.",
  "Hope that softened the edges a little.",
  "You took a real break. That counts.",
  "Carry a little of that calm with you.",
  "Come back whenever you need to breathe.",
  "Proud of you for pausing.",
];

export const DAILY_PROMPTS: string[] = [
  "Name one small thing that went okay today.",
  "What's something gentle you can do next?",
  "Who or what made you feel a little lighter recently?",
  "What's one thing your body needs right now?",
  "Notice one nice sound, color, or smell around you.",
  "What would you say to a friend feeling like you do?",
  "What's a tiny win from this week?",
];

let lastEnc = -1;
export function pickEncouragement(): string {
  let i = Math.floor(Math.random() * ENCOURAGEMENTS.length);
  if (i === lastEnc) i = (i + 1) % ENCOURAGEMENTS.length;
  lastEnc = i;
  return ENCOURAGEMENTS[i];
}
