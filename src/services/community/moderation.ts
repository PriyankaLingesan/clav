/**
 * Lightweight client-side moderation — a first line of defense to keep the
 * Anonymous Garden kind. The real safety net is the report → soft-hide flow in
 * the database; this just catches the obvious stuff before it's ever posted.
 *
 * The list is deliberately small and focused on slurs / harassment / profanity.
 * It's intentionally not exhaustive — community reporting handles the rest.
 */
const BLOCKED = [
  "fuck", "shit", "bitch", "bastard", "asshole", "dick", "cunt",
  "retard", "faggot", "nigger", "slut", "whore", "kill yourself", "kys",
];

const ANGRY_OR_HARSH = [
  "hate", "sucks", "suck", "stupid", "idiot", "jerk", "useless", "worthless",
  "trash", "garbage", "loser", "terrible", "worst", "ugly", "shut up",
  "kill", "die", "death", "disgusting", "annoying", "crap", "fail", "failure",
  "hate", "destroy", "bad", "mad", "angry", "abuse", "scum", "creep"
];

const MAX = 280;

export interface ModerationResult {
  ok: boolean;
  text: string;
  reason?: string;
}

export function moderatePost(raw: string): ModerationResult {
  const text = raw.replace(/\s+/g, " ").trim();
  if (text.length === 0) return { ok: false, text, reason: "Write a little something first. 🌱" };
  if (text.length > MAX) return { ok: false, text, reason: `Keep it under ${MAX} characters.` };

  const lower = text.toLowerCase();
  
  // Check profanity / blocked phrases
  const hitBlocked = BLOCKED.some((w) => new RegExp(`\\b${w.replace(/ /g, "\\s+")}\\b`).test(lower));
  if (hitBlocked) {
    return {
      ok: false,
      text,
      reason: "This is a gentle, kind space — let's keep it soft. Try rephrasing. 💛",
    };
  }

  // Check sentiment / tone
  const words = lower.match(/\b\w+\b/g) || [];
  const hitHarsh = words.some((w) => ANGRY_OR_HARSH.includes(w));
  if (hitHarsh) {
    return {
      ok: false,
      text,
      reason: "The garden is a place for gratitude and encouragement. Let's frame this in a gentler way. 💛",
    };
  }

  return { ok: true, text };
}
