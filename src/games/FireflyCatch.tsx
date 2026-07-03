import { useEffect, useMemo, useRef, useState } from "react";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { ParticleSystem } from "@/engine/particles";
import { rand } from "@/engine/rng";
import { Moon } from "@/components/sprites";
import { AimCursor } from "@/components/AimCursor";

interface Fly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  hue: number;
  caught: boolean;
}

const TARGET_ON_SCREEN = 9;

export default function FireflyCatch() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0 });
  const flies = useRef<Fly[]>([]);
  const particles = useRef(new ParticleSystem());
  const caughtRef = useRef(0);
  const [caught, setCaught] = useState(0);

  const { recordPlay, bump } = useSave();
  const { sfx } = useSettings();

  const stars = useMemo(
    () => Array.from({ length: 40 }, () => ({ x: rand(0, 100), y: rand(0, 70), d: rand(0, 3) })),
    []
  );

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      size.current = { w: wrap.clientWidth, h: wrap.clientHeight };
      canvas.width = size.current.w;
      canvas.height = size.current.h;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // record one gentle session on leaving
  useEffect(() => {
    return () => {
      if (caughtRef.current > 0) recordPlay("firefly-catch", caughtRef.current);
    };
  }, [recordPlay]);

  const spawn = () => {
    const { w, h } = size.current;
    flies.current.push({
      x: rand(20, w - 20),
      y: rand(20, h - 40),
      vx: rand(-14, 14),
      vy: rand(-12, 12),
      phase: rand(0, Math.PI * 2),
      hue: rand(45, 60),
      caught: false,
    });
  };

  useGameLoop((dt) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const { w, h } = size.current;

    while (flies.current.length < TARGET_ON_SCREEN) spawn();

    ctx.clearRect(0, 0, w, h);
    for (const f of flies.current) {
      f.phase += dt * 2.2;
      // gentle wandering
      f.vx += rand(-12, 12) * dt;
      f.vy += rand(-12, 12) * dt;
      f.vx = Math.max(-26, Math.min(26, f.vx));
      f.vy = Math.max(-22, Math.min(22, f.vy));
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 12 || f.x > w - 12) f.vx *= -1;
      if (f.y < 12 || f.y > h - 24) f.vy *= -1;
      f.x = Math.max(12, Math.min(w - 12, f.x));
      f.y = Math.max(12, Math.min(h - 24, f.y));

      const glow = 0.45 + Math.sin(f.phase) * 0.35;
      const x = Math.round(f.x);
      const y = Math.round(f.y);
      ctx.globalAlpha = glow * 0.4;
      ctx.fillStyle = `hsl(${f.hue},90%,60%)`;
      ctx.fillRect(x - 7, y - 7, 14, 14);
      ctx.globalAlpha = glow * 0.7;
      ctx.fillRect(x - 4, y - 4, 8, 8);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff8e8";
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
    particles.current.update();
    particles.current.draw(ctx);
  }, true);

  const tryCatch = (px: number, py: number) => {
    const list = flies.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const f = list[i];
      if ((px - f.x) ** 2 + (py - f.y) ** 2 <= 26 * 26) {
        list.splice(i, 1);
        particles.current.burst(f.x, f.y, ["#f7d36b", "#fff8e8", "#cfd8ff"], {
          count: 16,
          speed: 3,
          size: 4,
          life: 40,
          gravity: 0.02,
        });
        caughtRef.current += 1;
        setCaught(caughtRef.current);
        bump("firefliesCaught", 1);
        sfx("catch");
        return;
      }
    }
  };

  const onPointer = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    tryCatch(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-night text-night-star border-4 border-ink px-2 py-1">✨ {caught} caught</span>
        <span className="text-ink/60 text-base">no timer — just a quiet night</span>
      </div>
      <div
        ref={wrapRef}
        className="relative border-4 border-ink overflow-hidden"
        style={{ height: "min(62vh, 540px)", background: "#1a1730", touchAction: "none" }}
      >
        {/* aurora */}
        <div
          className="absolute top-0 left-0 right-0 h-2/5 opacity-40 pointer-events-none"
          style={{
            background:
              "repeating-linear-gradient(95deg,#4f8a44 0 50px,#5fa9d6 50px 100px,#b98ec7 100px 150px)",
            maskImage: "linear-gradient(#000,transparent)",
            WebkitMaskImage: "linear-gradient(#000,transparent)",
          }}
        />
        {/* stars */}
        {stars.map((s, i) => (
          <span
            key={i}
            data-anim
            className="absolute bg-night-star pointer-events-none"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: 2,
              height: 2,
              animation: `clav-twinkle ${2 + s.d}s ease-in-out ${s.d}s infinite`,
            }}
          />
        ))}
        <div className="absolute top-4 right-6 pointer-events-none">
          <Moon />
        </div>
        {/* meadow silhouette */}
        <div className="absolute bottom-0 left-0 right-0 h-[14%] bg-night-deep pointer-events-none" />

        <canvas ref={canvasRef} onPointerDown={onPointer} onPointerMove={(e) => e.buttons === 1 && onPointer(e)} className="absolute inset-0 no-cursor" />
        <AimCursor color="#f7d36b" />
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        Tap the drifting fireflies to gather their glow. They don't mind — they like the company.
      </p>
    </div>
  );
}
