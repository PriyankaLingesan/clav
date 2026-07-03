import { useEffect, useRef, useState } from "react";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { ParticleSystem } from "@/engine/particles";
import { rand, chance, choice } from "@/engine/rng";
import { SessionEnd } from "@/components/SessionEnd";
import { PixelButton } from "@/components/PixelButton";

const ROUND = 60;
const FRUITS = [
  { color: "#d94f4f", pts: 1 },
  { color: "#f5a97f", pts: 1 },
  { color: "#b98ec7", pts: 2 },
  { color: "#7bb661", pts: 2 },
];
const GOLD = { color: "#f7d36b", pts: 5 };

interface Fruit {
  x: number;
  y: number;
  vy: number;
  color: string;
  pts: number;
  gold: boolean;
  r: number;
}

export default function FruitCatch() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0 });
  const fruits = useRef<Fruit[]>([]);
  const particles = useRef(new ParticleSystem());
  const basketX = useRef(0);
  const keyDir = useRef(0);
  const spawnT = useRef(0);
  const timeRef = useRef(ROUND);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);

  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND);

  const { recordPlay, data } = useSave();
  const { sfx } = useSettings();

  const BW = 76;
  const BY = () => size.current.h - 26;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      size.current = { w: wrap.clientWidth, h: wrap.clientHeight };
      canvas.width = size.current.w;
      canvas.height = size.current.h;
      if (basketX.current === 0) basketX.current = size.current.w / 2;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // keyboard control
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") keyDir.current = -1;
      else if (e.key === "ArrowRight") keyDir.current = 1;
    };
    const up = (e: KeyboardEvent) => {
      if ((e.key === "ArrowLeft" && keyDir.current === -1) || (e.key === "ArrowRight" && keyDir.current === 1))
        keyDir.current = 0;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const start = () => {
    fruits.current = [];
    particles.current.clear();
    spawnT.current = 0;
    timeRef.current = ROUND;
    scoreRef.current = 0;
    comboRef.current = 0;
    setScore(0);
    setCombo(0);
    setTimeLeft(ROUND);
    setEnded(false);
    setRunning(true);
  };

  useGameLoop((dt) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const { w, h } = size.current;
    const elapsed = ROUND - timeRef.current;

    if (running) {
      timeRef.current -= dt;
      const tl = Math.max(0, Math.ceil(timeRef.current));
      if (tl !== timeLeft) setTimeLeft(tl);
      if (timeRef.current <= 0) {
        setRunning(false);
        setEnded(true);
        recordPlay("fruit-catch", scoreRef.current);
      }
      // keyboard movement
      if (keyDir.current !== 0) basketX.current = Math.max(BW / 2, Math.min(w - BW / 2, basketX.current + keyDir.current * 320 * dt));
      // spawn (ramps up)
      spawnT.current -= dt;
      if (spawnT.current <= 0) {
        const gold = chance(0.08);
        const base = gold ? GOLD : choice(FRUITS);
        fruits.current.push({
          x: rand(20, w - 20),
          y: -20,
          vy: rand(110, 150) + elapsed * 2.2,
          color: base.color,
          pts: base.pts,
          gold,
          r: gold ? 12 : 11,
        });
        spawnT.current = Math.max(0.4, 0.95 - elapsed * 0.008);
      }
    }

    const by = BY();
    // update fruits
    for (let i = fruits.current.length - 1; i >= 0; i--) {
      const f = fruits.current[i];
      f.y += f.vy * dt;
      if (f.y >= by - 10 && f.y <= by + 12 && Math.abs(f.x - basketX.current) < BW / 2) {
        // caught
        fruits.current.splice(i, 1);
        comboRef.current += 1;
        setCombo(comboRef.current);
        scoreRef.current += f.pts * (comboRef.current >= 3 ? 2 : 1);
        setScore(scoreRef.current);
        particles.current.burst(f.x, by, [f.color, "#fff8e8"], { count: f.gold ? 22 : 12, speed: 3.5, size: 4, life: 36 });
        sfx(f.gold ? "combo" : "pop");
      } else if (f.y > h + 20) {
        fruits.current.splice(i, 1);
        if (running && comboRef.current > 0) {
          comboRef.current = 0;
          setCombo(0);
        }
      }
    }
    particles.current.update();

    // draw
    ctx.clearRect(0, 0, w, h);
    for (const f of fruits.current) drawFruit(ctx, f);
    particles.current.draw(ctx);
    if (running || ended) drawBasket(ctx, basketX.current, by, BW);
  }, true);

  const onMove = (e: React.PointerEvent) => {
    if (!running) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    basketX.current = Math.max(BW / 2, Math.min(size.current.w - BW / 2, e.clientX - rect.left));
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-parchment border-4 border-ink px-2 py-1">⏱ {timeLeft}s</span>
        <span className={"px-2 py-1 border-4 " + (combo >= 3 ? "bg-sun border-soil" : "bg-parchment border-ink")}>
          {combo >= 2 ? `combo x${combo}` : "catch!"}
        </span>
        <span className="bg-parchment border-4 border-ink px-2 py-1">★ {score}</span>
      </div>

      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden border-4 border-ink"
        style={{ height: "min(60vh, 520px)", background: "#bfe3f0", touchAction: "none" }}
      >
        <canvas ref={canvasRef} onPointerMove={onMove} onPointerDown={onMove} className="absolute inset-0 no-cursor" />

        {!running && !ended && (
          <div className="absolute inset-0 grid place-items-center bg-sky/70 text-center p-4">
            <div>
              <div className="text-5xl mb-3 animate-bob" aria-hidden>🧺</div>
              <p className="text-xl text-ink/85 max-w-xs mx-auto mb-4">
                Move the basket to catch the falling fruit. Quick catches build a
                combo — golden fruit is worth extra. Use your mouse or arrow keys.
              </p>
              <PixelButton size="lg" onClick={start}>start catching</PixelButton>
            </div>
          </div>
        )}
        {ended && (
          <SessionEnd score={score} scoreLabel="basket score" best={data.games["fruit-catch"]?.best} onReplay={start} />
        )}
      </div>
    </div>
  );
}

function drawFruit(ctx: CanvasRenderingContext2D, f: Fruit) {
  const x = Math.round(f.x);
  const y = Math.round(f.y);
  ctx.fillStyle = f.color;
  ctx.fillRect(x - f.r, y - f.r + 2, f.r * 2, f.r * 2 - 2);
  ctx.fillRect(x - f.r + 2, y - f.r, f.r * 2 - 4, f.r * 2);
  ctx.fillStyle = "rgba(58,46,42,0.85)";
  ctx.fillRect(x - 1, y - f.r - 3, 2, 4); // stem
  ctx.fillStyle = "#4f8a44";
  ctx.fillRect(x + 1, y - f.r - 2, 3, 2); // leaf
  ctx.fillStyle = "rgba(255,248,232,0.7)";
  ctx.fillRect(x - f.r + 3, y - f.r + 4, 3, 3); // highlight
}

function drawBasket(ctx: CanvasRenderingContext2D, cx: number, by: number, bw: number) {
  const x = Math.round(cx - bw / 2);
  ctx.fillStyle = "#a07d4f";
  ctx.fillRect(x, by, bw, 16);
  ctx.fillStyle = "#caa472";
  ctx.fillRect(x, by, bw, 5);
  ctx.fillStyle = "#5c4433";
  for (let i = 0; i <= bw; i += 8) ctx.fillRect(x + i, by, 2, 16);
  ctx.fillRect(x, by, bw, 2);
  ctx.fillRect(x, by + 14, bw, 2);
}
