import { useEffect, useRef, useState } from "react";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { ParticleSystem } from "@/engine/particles";
import { rand, randInt, chance, choice } from "@/engine/rng";
import { SessionEnd } from "@/components/SessionEnd";
import { PixelButton } from "@/components/PixelButton";
import { AimCursor } from "@/components/AimCursor";

type Kind = "normal" | "zigzag" | "heavy" | "gold";

interface Balloon {
  x: number;
  baseX: number;
  y: number;
  vy: number;
  r: number;
  phase: number;
  amp: number;
  kind: Kind;
  color: string;
  alive: boolean;
}

const COLORS = ["#f5a97f", "#d96c8b", "#9bd3e8", "#b98ec7", "#7bb661", "#f7d36b"];
const ROUND = 60;
const b_amp_pad = (kind: Kind) => (kind === "zigzag" ? 70 : 16);

export default function BalloonPop() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0 });
  const balloons = useRef<Balloon[]>([]);
  const particles = useRef(new ParticleSystem());
  const spawnT = useRef(0);
  const timeRef = useRef(ROUND);
  const comboRef = useRef({ n: 0, last: 0 });
  const scoreRef = useRef(0);

  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND);

  const { recordPlay, bump, data } = useSave();
  const { sfx } = useSettings();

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

  const start = () => {
    balloons.current = [];
    particles.current.clear();
    spawnT.current = 0;
    timeRef.current = ROUND;
    comboRef.current = { n: 0, last: 0 };
    scoreRef.current = 0;
    setScore(0);
    setCombo(0);
    setTimeLeft(ROUND);
    setEnded(false);
    setRunning(true);
  };

  const spawn = () => {
    const { w, h } = size.current;
    const kind: Kind = chance(0.07)
      ? "gold"
      : chance(0.25)
        ? "zigzag"
        : chance(0.2)
          ? "heavy"
          : "normal";
    const r = kind === "heavy" ? randInt(34, 42) : randInt(22, 32);
    const bx = rand(r + b_amp_pad(kind), w - r - b_amp_pad(kind));
    balloons.current.push({
      x: bx,
      baseX: bx,
      y: h + r,
      vy: kind === "heavy" ? rand(22, 30) : kind === "gold" ? rand(55, 70) : rand(36, 52),
      r,
      phase: rand(0, Math.PI * 2),
      amp: kind === "zigzag" ? rand(40, 70) : rand(6, 16),
      kind,
      color: kind === "gold" ? "#f7d36b" : choice(COLORS),
      alive: true,
    });
  };

  const popAt = (px: number, py: number) => {
    const list = balloons.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      if (!b.alive) continue;
      const dx = px - b.x;
      const dy = py - b.y;
      if (dx * dx + dy * dy <= (b.r + 8) * (b.r + 8)) {
        popBalloon(b);
        return true;
      }
    }
    return false;
  };

  const popBalloon = (b: Balloon, chain = false) => {
    b.alive = false;
    const now = performance.now();
    const c = comboRef.current;
    if (!chain) {
      c.n = now - c.last < 1300 ? c.n + 1 : 1;
      c.last = now;
      setCombo(c.n);
    }
    const base = b.kind === "gold" ? 5 : b.kind === "heavy" ? 3 : 1;
    scoreRef.current += base * Math.max(1, chain ? 1 : c.n);
    setScore(scoreRef.current);
    bump("balloonsPopped", 1);

    particles.current.burst(b.x, b.y, [b.color, "#fff8e8"], {
      count: b.kind === "gold" ? 26 : 16,
      speed: 4,
      size: 5,
      life: 46,
      gravity: 0.16,
    });

    if (b.kind === "gold") {
      sfx("popBig");
      sfx("combo");
      // gold pops everything nearby — a little gift
      balloons.current.forEach((o) => {
        if (o.alive && o !== b) {
          const dx = o.x - b.x;
          const dy = o.y - b.y;
          if (dx * dx + dy * dy < 170 * 170) popBalloon(o, true);
        }
      });
    } else {
      sfx(c.n >= 3 && !chain ? "combo" : "pop");
    }
  };

  useGameLoop((dt) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const { w, h } = size.current;

    if (running) {
      timeRef.current -= dt;
      const tl = Math.max(0, Math.ceil(timeRef.current));
      if (tl !== timeLeft) setTimeLeft(tl);
      if (timeRef.current <= 0) {
        setRunning(false);
        setEnded(true);
        recordPlay("balloon-pop", scoreRef.current);
      }
      // spawn
      spawnT.current -= dt;
      if (spawnT.current <= 0) {
        spawn();
        spawnT.current = rand(0.45, 0.9);
      }
      // reset combo if idle
      if (performance.now() - comboRef.current.last > 1300 && comboRef.current.n > 0) {
        comboRef.current.n = 0;
        setCombo(0);
      }
    }

    // update balloons
    const list = balloons.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      b.phase += dt * 2;
      b.y -= b.vy * dt;
      b.x = b.baseX + Math.sin(b.phase) * b.amp;
      if (b.y < -b.r * 2 || !b.alive) {
        if (b.y < -b.r * 2) list.splice(i, 1);
        else if (!b.alive) list.splice(i, 1);
      }
    }
    particles.current.update();

    // draw
    ctx.clearRect(0, 0, w, h);
    for (const b of list) {
      drawBalloon(ctx, b);
    }
    particles.current.draw(ctx);
  }, true);

  const onPointer = (e: React.PointerEvent) => {
    if (!running) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (!popAt(x, y)) {
      // gentle miss feedback only (no penalty)
      particles.current.burst(x, y, ["#cfd8ff"], { count: 4, speed: 1.5, life: 18, size: 3 });
    }
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-parchment border-4 border-ink px-2 py-1">⏱ {timeLeft}s</span>
        <span className={"px-2 py-1 border-4 " + (combo >= 3 ? "bg-sun border-soil" : "bg-parchment border-ink")}>
          {combo >= 2 ? `combo x${combo}` : "tap the sky"}
        </span>
        <span className="bg-parchment border-4 border-ink px-2 py-1">★ {score}</span>
      </div>

      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden border-4 border-ink bg-sky"
        style={{ height: "min(60vh, 520px)", touchAction: "none" }}
      >
        <canvas ref={canvasRef} onPointerDown={onPointer} className="absolute inset-0 no-cursor" />
        {running && <AimCursor />}

        {!running && !ended && (
          <div className="absolute inset-0 grid place-items-center bg-sky/70 text-center p-4">
            <div>
              <div className="text-5xl mb-3 animate-bob" aria-hidden>🎈</div>
              <p className="text-xl text-ink/85 max-w-xs mx-auto mb-4">
                Pop the balloons as they drift up. Quick pops build a combo. Gold
                ones are a little gift — they pop their neighbours too.
              </p>
              <PixelButton size="lg" onClick={start}>start popping</PixelButton>
            </div>
          </div>
        )}

        {ended && (
          <SessionEnd
            score={score}
            scoreLabel="balloons score"
            best={data.games["balloon-pop"]?.best}
            onReplay={start}
          />
        )}
      </div>
    </div>
  );
}

function drawBalloon(ctx: CanvasRenderingContext2D, b: Balloon) {
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  const r = b.r;
  // string
  ctx.strokeStyle = "rgba(58,46,42,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.lineTo(x + Math.sin(b.phase * 1.5) * 4, y + r + 14);
  ctx.stroke();
  // body (blocky rounded)
  ctx.fillStyle = b.color;
  ctx.fillRect(x - r + 3, y - r, r * 2 - 6, r * 2);
  ctx.fillRect(x - r, y - r + 3, r * 2, r * 2 - 6);
  // outline
  ctx.fillStyle = "rgba(58,46,42,0.85)";
  ctx.fillRect(x - r, y - r + 3, 3, r * 2 - 6);
  ctx.fillRect(x + r - 3, y - r + 3, 3, r * 2 - 6);
  ctx.fillRect(x - r + 3, y - r, r * 2 - 6, 3);
  ctx.fillRect(x - r + 3, y + r - 3, r * 2 - 6, 3);
  // knot
  ctx.fillStyle = b.color;
  ctx.fillRect(x - 3, y + r - 2, 6, 5);
  // highlight
  ctx.fillStyle = "rgba(255,248,232,0.8)";
  ctx.fillRect(x - r + 7, y - r + 7, 6, 9);
  if (b.kind === "gold") {
    ctx.fillStyle = "#fff8e8";
    ctx.fillRect(x - 2, y - 4, 4, 4);
  }
}
