/** Minimal square-pixel particle system drawn to a 2D canvas. */

import { rand, choice } from "./rng";

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  spin?: number;
}

export class ParticleSystem {
  particles: Particle[] = [];

  burst(
    x: number,
    y: number,
    colors: string[],
    opts: {
      count?: number;
      speed?: number;
      size?: number;
      gravity?: number;
      life?: number;
      spread?: number;
    } = {}
  ) {
    const {
      count = 16,
      speed = 3,
      size = 4,
      gravity = 0.12,
      life = 50,
      spread = Math.PI * 2,
    } = opts;
    for (let i = 0; i < count; i++) {
      const a = rand(0, spread) - spread / 2 - Math.PI / 2;
      const s = rand(speed * 0.4, speed);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life,
        maxLife: life,
        size: Math.round(rand(size * 0.6, size * 1.4)),
        color: choice(colors),
        gravity,
      });
    }
  }

  update() {
    const p = this.particles;
    for (let i = p.length - 1; i >= 0; i--) {
      const o = p[i];
      o.x += o.vx;
      o.y += o.vy;
      o.vy += o.gravity;
      o.life--;
      if (o.life <= 0) p.splice(i, 1);
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const o of this.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, o.life / o.maxLife));
      ctx.fillStyle = o.color;
      const s = o.size;
      ctx.fillRect(Math.round(o.x - s / 2), Math.round(o.y - s / 2), s, s);
    }
    ctx.globalAlpha = 1;
  }

  get count() {
    return this.particles.length;
  }

  clear() {
    this.particles.length = 0;
  }
}

export const PALETTES = {
  confetti: ["#f5a97f", "#f7d36b", "#7bb661", "#9bd3e8", "#d96c8b", "#b98ec7"],
  leaves: ["#7bb661", "#4f8a44", "#a8d68a", "#356b34"],
  sparkle: ["#fff8e8", "#f7d36b", "#cfd8ff"],
  water: ["#9bd3e8", "#5fa9d6", "#b3e6f2"],
  sand: ["#e6cfa3", "#caa472", "#a07d4f"],
  petals: ["#f7c8d8", "#d96c8b", "#f5a97f", "#fff8e8"],
};
