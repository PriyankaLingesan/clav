import { useEffect, useRef, useState } from "react";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { rand, choice } from "@/engine/rng";

interface Koi {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  wob: number;
}
interface Food {
  x: number;
  y: number;
}
interface Ripple {
  x: number;
  y: number;
  r: number;
  life: number;
}

const KOI_COLORS = ["#f0934e", "#fff8e8", "#d96c8b", "#f7d36b"];
const COUNT = 8;

export default function KoiPond() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0 });
  const koi = useRef<Koi[]>([]);
  const food = useRef<Food[]>([]);
  const ripples = useRef<Ripple[]>([]);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const fedRef = useRef(0);
  const [fed, setFed] = useState(0);

  const { recordPlay } = useSave();
  const { sfx } = useSettings();

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      size.current = { w: wrap.clientWidth, h: wrap.clientHeight };
      canvas.width = size.current.w;
      canvas.height = size.current.h;
      if (koi.current.length === 0) {
        koi.current = Array.from({ length: COUNT }, () => ({
          x: rand(0, size.current.w),
          y: rand(0, size.current.h),
          vx: rand(-20, 20),
          vy: rand(-20, 20),
          color: choice(KOI_COLORS),
          wob: rand(0, Math.PI * 2),
        }));
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => {
    if (fedRef.current > 0) recordPlay("koi-pond", fedRef.current);
  }, [recordPlay]);

  useGameLoop((dt) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const { w, h } = size.current;

    ctx.clearRect(0, 0, w, h);

    // ripples
    const rp = ripples.current;
    for (let i = rp.length - 1; i >= 0; i--) {
      const r = rp[i];
      r.r += dt * 40;
      r.life -= dt;
      if (r.life <= 0) {
        rp.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, r.life);
      ctx.strokeStyle = "rgba(255,248,232,0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // food pellets
    ctx.fillStyle = "#caa472";
    for (const f of food.current) ctx.fillRect(Math.round(f.x) - 2, Math.round(f.y) - 2, 4, 4);

    // koi update + draw
    for (const k of koi.current) {
      // choose a target: nearest food, else the pointer, else gentle drift
      let tx: number | null = null;
      let ty: number | null = null;
      let best = Infinity;
      for (const f of food.current) {
        const d = (f.x - k.x) ** 2 + (f.y - k.y) ** 2;
        if (d < best) {
          best = d;
          tx = f.x;
          ty = f.y;
        }
      }
      if (tx === null && pointer.current) {
        tx = pointer.current.x;
        ty = pointer.current.y;
      }

      k.wob += dt * 3;
      if (tx !== null && ty !== null) {
        const ang = Math.atan2(ty - k.y, tx - k.x);
        const speed = 46;
        k.vx += (Math.cos(ang) * speed - k.vx) * dt * 1.6;
        k.vy += (Math.sin(ang) * speed - k.vy) * dt * 1.6;
      } else {
        k.vx += Math.cos(k.wob) * 6 * dt;
        k.vy += Math.sin(k.wob * 0.7) * 6 * dt;
      }
      // limit speed
      const sp = Math.hypot(k.vx, k.vy);
      const max = 60;
      if (sp > max) {
        k.vx = (k.vx / sp) * max;
        k.vy = (k.vy / sp) * max;
      }
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      // soft walls
      if (k.x < 12) k.vx += 30 * dt;
      if (k.x > w - 12) k.vx -= 30 * dt;
      if (k.y < 12) k.vy += 30 * dt;
      if (k.y > h - 12) k.vy -= 30 * dt;

      drawKoi(ctx, k);
    }

    // eat nearby food
    for (let i = food.current.length - 1; i >= 0; i--) {
      const f = food.current[i];
      for (const k of koi.current) {
        if ((f.x - k.x) ** 2 + (f.y - k.y) ** 2 < 14 * 14) {
          food.current.splice(i, 1);
          ripples.current.push({ x: f.x, y: f.y, r: 3, life: 0.8 });
          fedRef.current += 1;
          setFed(fedRef.current);
          sfx("place");
          break;
        }
      }
    }
  }, true);

  const rel = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const drop = (e: React.PointerEvent) => {
    const p = rel(e);
    if (food.current.length < 12) {
      food.current.push(p);
      ripples.current.push({ x: p.x, y: p.y, r: 2, life: 0.7 });
      sfx("pop");
    }
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-parchment border-4 border-ink px-2 py-1">🐟 {fed} fed</span>
        <span className="text-ink/60 text-base">move your hand · tap to feed</span>
      </div>
      <div
        ref={wrapRef}
        className="relative border-4 border-ink overflow-hidden"
        style={{ height: "min(62vh, 540px)", background: "#5fa9d6", touchAction: "none" }}
      >
        {/* lily pads */}
        <div className="absolute top-6 left-8 w-12 h-10 rounded-full bg-meadow/70 border-2 border-meadow-deep pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-16 h-12 rounded-full bg-meadow/70 border-2 border-meadow-deep pointer-events-none" />
        <canvas
          ref={canvasRef}
          onPointerDown={drop}
          onPointerMove={(e) => (pointer.current = rel(e))}
          onPointerLeave={() => (pointer.current = null)}
          className="absolute inset-0"
        />
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        The koi drift after your hand. Tap to scatter food and watch them gather. Just breathe.
      </p>
    </div>
  );
}

function drawKoi(ctx: CanvasRenderingContext2D, k: Koi) {
  const ang = Math.atan2(k.vy, k.vx);
  ctx.save();
  ctx.translate(Math.round(k.x), Math.round(k.y));
  ctx.rotate(ang);
  const tail = Math.sin(k.wob * 2) * 2;
  // shadow
  ctx.fillStyle = "rgba(26,23,48,0.18)";
  ctx.fillRect(-8, -4, 16, 9);
  // tail
  ctx.fillStyle = k.color;
  ctx.fillRect(-10, -2 + tail, 4, 4);
  // body
  ctx.fillRect(-6, -3, 10, 6);
  ctx.fillRect(-4, -4, 7, 8);
  // head highlight
  ctx.fillStyle = "rgba(255,248,232,0.6)";
  ctx.fillRect(2, -2, 2, 2);
  ctx.restore();
}
