import { useEffect, useRef, useState } from "react";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";

const SAND = "#e6cfa3";
const GROOVE = "rgba(160,125,79,0.55)";
const RIDGE = "rgba(255,248,232,0.5)";

type Rake = { name: string; tines: number; gap: number };
const RAKES: Rake[] = [
  { name: "fine", tines: 1, gap: 0 },
  { name: "comb", tines: 3, gap: 7 },
  { name: "wide", tines: 5, gap: 9 },
];

export default function ZenGarden() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prev = useRef<{ x: number; y: number } | null>(null);
  const drawing = useRef(false);
  const rakeRef = useRef(RAKES[1]);
  const recorded = useRef(false);
  const [rakeName, setRakeName] = useState(RAKES[1].name);

  const { recordPlay } = useSave();
  const { sfx } = useSettings();

  const fillSand = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    ctx.fillStyle = SAND;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < (canvas.width * canvas.height) / 800; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(202,164,114,0.25)" : "rgba(255,248,232,0.2)";
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
  };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      canvas.width = wrap.clientWidth;
      canvas.height = wrap.clientHeight;
      fillSand();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useGameLoop(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    ctx.fillStyle = "rgba(230,207,163,0.018)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, true);

  const pos = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const rakeStroke = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const ctx = canvasRef.current!.getContext("2d")!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const rake = rakeRef.current;
    const mid = (rake.tines - 1) / 2;
    ctx.lineCap = "round";
    for (let t = 0; t < rake.tines; t++) {
      const off = (t - mid) * rake.gap;
      ctx.strokeStyle = GROOVE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(a.x + nx * off, a.y + ny * off);
      ctx.lineTo(b.x + nx * off, b.y + ny * off);
      ctx.stroke();
      ctx.strokeStyle = RIDGE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(a.x + nx * (off + 2), a.y + ny * (off + 2));
      ctx.lineTo(b.x + nx * (off + 2), b.y + ny * (off + 2));
      ctx.stroke();
    }
    // tiny sand puff for tactile feedback (the wind fades it away)
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,248,232,0.7)" : "rgba(160,125,79,0.6)";
      ctx.fillRect(
        Math.round(b.x + (Math.random() - 0.5) * 10),
        Math.round(b.y + (Math.random() - 0.5) * 10),
        2,
        2
      );
    }
  };

  const onDown = (e: React.PointerEvent) => {
    drawing.current = true;
    prev.current = pos(e);
    sfx("rake");
    if (!recorded.current) {
      recorded.current = true;
      recordPlay("zen-garden", 0);
    }
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drawing.current || !prev.current) return;
    const p = pos(e);
    if (Math.hypot(p.x - prev.current.x, p.y - prev.current.y) < 2) return;
    rakeStroke(prev.current, p);
    prev.current = p;
    if (Math.random() < 0.06) sfx("rake");
  };
  const onUp = () => {
    drawing.current = false;
    prev.current = null;
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex gap-1.5">
          {RAKES.map((r) => (
            <button
              key={r.name}
              onClick={() => {
                rakeRef.current = r;
                setRakeName(r.name);
                sfx("hover");
              }}
              aria-pressed={rakeName === r.name}
              className={
                "font-pixel text-[0.5rem] px-2.5 py-2 border-4 " +
                (rakeName === r.name ? "bg-meadow text-cream border-meadow-deep" : "bg-cream border-ink")
              }
            >
              {r.name}
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            fillSand();
            sfx("whoosh");
          }}
          className="font-pixel text-[0.5rem] px-2.5 py-2 border-4 bg-cream border-ink"
        >
          smooth all
        </button>
      </div>

      <div
        ref={wrapRef}
        className="relative border-4 border-ink overflow-hidden"
        style={{ height: "min(62vh, 540px)", background: SAND, touchAction: "none" }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          className="absolute inset-0"
        />
        <div className="absolute bottom-6 right-8 w-12 h-9 bg-bark/80 rounded-[45%] border-4 border-soil pointer-events-none" />
        <div className="absolute bottom-4 right-20 w-8 h-6 bg-soil/80 rounded-[45%] border-4 border-bark pointer-events-none" />
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        Drag slowly to rake the sand. The wind will smooth it again, in its own time.
      </p>
    </div>
  );
}
