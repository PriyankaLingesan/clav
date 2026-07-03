/** Tiny random helpers shared across games. */

export const rand = (min: number, max: number) =>
  min + Math.random() * (max - min);

export const randInt = (min: number, max: number) =>
  Math.floor(rand(min, max + 1));

export const choice = <T>(arr: readonly T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

export const chance = (p: number) => Math.random() < p;

export const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** Deterministic daily seed so the "daily challenge" is the same all day. */
export function dailySeed(date = new Date()): number {
  const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}
