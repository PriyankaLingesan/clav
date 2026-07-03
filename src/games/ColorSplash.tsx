import { useCallback, useEffect, useRef, useState } from "react";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { ParticleCanvas, type ParticleHandle } from "@/components/ParticleCanvas";
import { PixelButton } from "@/components/PixelButton";
import { TEMPLATES, PAINT_PALETTE, type Template } from "@/data/coloring";
import { load, save } from "@/engine/storage";
import { PALETTES } from "@/engine/particles";

type Painted = Record<number, string>;

export default function ColorSplash() {
  const [tpl, setTpl] = useState<Template>(TEMPLATES[0]);
  const [color, setColor] = useState(PAINT_PALETTE[0]);
  const [brush, setBrush] = useState(1);
  const [painted, setPainted] = useState<Painted>(() => load(`color:${TEMPLATES[0].id}`, {}));

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<ParticleHandle>(null);
  const cellRef = useRef(20);
  const drawing = useRef(false);
  const batch = useRef<Array<{ idx: number; prev?: string }>>([]);
  const undoStack = useRef<Array<Array<{ idx: number; prev?: string }>>>([]);
  const finishedRef = useRef(false);

  const { recordPlay, bump } = useSave();
  const { sfx } = useSettings();

  const paintedCount = Object.keys(painted).length;
  const pct = Math.round((paintedCount / tpl.colorable) * 100);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const cell = cellRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < tpl.h; y++) {
      for (let x = 0; x < tpl.w; x++) {
        const i = y * tpl.w + x;
        const type = tpl.cells[i];
        if (type === "empty") continue;
        if (type === "ink") ctx.fillStyle = "#3a2e2a";
        else ctx.fillStyle = painted[i] ?? "#fffdf6";
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
    // soft grid on fillable cells for that coloring-book feel
    ctx.strokeStyle = "rgba(58,46,42,0.08)";
    ctx.lineWidth = 1;
    for (let y = 0; y < tpl.h; y++)
      for (let x = 0; x < tpl.w; x++) {
        const i = y * tpl.w + x;
        if (tpl.cells[i] === "fill")
          ctx.strokeRect(x * cell + 0.5, y * cell + 0.5, cell - 1, cell - 1);
      }
  }, [tpl, painted]);

  // size canvas to a square that fits the wrapper
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const side = Math.min(wrap.clientWidth, 440);
      const cell = Math.floor(side / tpl.w);
      cellRef.current = cell;
      canvas.width = cell * tpl.w;
      canvas.height = cell * tpl.h;
      redraw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [tpl, redraw]);

  useEffect(() => {
    redraw();
    save(`color:${tpl.id}`, painted);
  }, [painted, redraw, tpl.id]);

  // load saved colors when template changes
  useEffect(() => {
    setPainted(load(`color:${tpl.id}`, {}));
    finishedRef.current = false;
    undoStack.current = [];
  }, [tpl.id]);

  // celebrate a finished picture
  useEffect(() => {
    if (!finishedRef.current && tpl.colorable > 0 && paintedCount >= tpl.colorable) {
      finishedRef.current = true;
      sfx("success");
      bump("colorFinished", 1);
      recordPlay("color-splash", 100);
      const box = wrapRef.current?.getBoundingClientRect();
      if (box && fxRef.current)
        fxRef.current.burst(box.width / 2, box.height / 2, PALETTES.confetti, {
          count: 60,
          speed: 6,
          size: 5,
          life: 70,
          spread: Math.PI * 2,
        });
    }
  }, [paintedCount, tpl.colorable, bump, recordPlay, sfx]);

  const cellAt = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const cell = cellRef.current;
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvasRef.current!.width / cell);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvasRef.current!.height / cell);
    return { x, y };
  };

  const paintCell = (cx: number, cy: number) => {
    setPainted((prev) => {
      const next = { ...prev };
      let any = false;
      const reach = brush - 1;
      for (let dy = -reach; dy <= reach; dy++)
        for (let dx = -reach; dx <= reach; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= tpl.w || y >= tpl.h) continue;
          const i = y * tpl.w + x;
          if (tpl.cells[i] !== "fill") continue;
          if (next[i] === color) continue;
          batch.current.push({ idx: i, prev: next[i] });
          next[i] = color;
          any = true;
        }
      return any ? next : prev;
    });
  };

  const onDown = (e: React.PointerEvent) => {
    drawing.current = true;
    batch.current = [];
    const { x, y } = cellAt(e);
    sfx("place");
    paintCell(x, y);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const { x, y } = cellAt(e);
    paintCell(x, y);
  };
  const onUp = () => {
    drawing.current = false;
    if (batch.current.length) {
      undoStack.current.push(batch.current);
      batch.current = [];
    }
  };

  const undo = () => {
    const last = undoStack.current.pop();
    if (!last) return;
    sfx("back");
    setPainted((prev) => {
      const next = { ...prev };
      last.forEach(({ idx, prev: p }) => {
        if (p === undefined) delete next[idx];
        else next[idx] = p;
      });
      return next;
    });
    finishedRef.current = false;
  };

  const clearAll = () => {
    sfx("back");
    undoStack.current = [];
    finishedRef.current = false;
    setPainted({});
  };

  return (
    <div className="p-3">
      {/* templates */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              sfx("click");
              setTpl(t);
            }}
            aria-pressed={tpl.id === t.id}
            className={
              "text-2xl w-11 h-11 grid place-items-center border-4 " +
              (tpl.id === t.id ? "bg-sun border-soil" : "bg-cream border-ink")
            }
            title={t.name}
          >
            <span aria-hidden>{t.emoji}</span>
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-[1fr_auto] gap-3 items-start">
        <div ref={wrapRef} className="relative bg-parchment border-4 border-ink p-2 grid place-items-center">
          <canvas
            ref={canvasRef}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
            className="touch-none"
            style={{ width: "100%", maxWidth: 440, imageRendering: "pixelated" }}
          />
          <ParticleCanvas ref={fxRef} />
          <div className="absolute top-1 right-1 font-pixel text-[0.45rem] bg-cream border-2 border-ink px-1.5 py-0.5">
            {pct}% colored
          </div>
        </div>

        {/* tools */}
        <div className="md:w-44 space-y-3">
          <div className="bg-parchment border-4 border-ink p-2">
            <p className="font-pixel text-[0.5rem] mb-2">colors</p>
            <div className="grid grid-cols-8 md:grid-cols-4 gap-1">
              {PAINT_PALETTE.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    sfx("hover");
                    setColor(c);
                  }}
                  aria-label={`color ${c}`}
                  aria-pressed={color === c}
                  className={"w-7 h-7 border-2 " + (color === c ? "border-ink scale-110" : "border-ink/40")}
                  style={{ background: c }}
                />
              ))}
            </div>
            <label className="flex items-center gap-2 mt-2 text-base">
              <span className="font-pixel text-[0.45rem]">custom</span>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-7 border-2 border-ink bg-cream"
                aria-label="custom color picker"
              />
            </label>
          </div>

          <div className="bg-parchment border-4 border-ink p-2">
            <p className="font-pixel text-[0.5rem] mb-2">brush</p>
            <div className="flex gap-1.5">
              {[1, 2, 3].map((b) => (
                <button
                  key={b}
                  onClick={() => setBrush(b)}
                  aria-pressed={brush === b}
                  className={
                    "flex-1 font-pixel text-[0.5rem] py-2 border-4 " +
                    (brush === b ? "bg-meadow text-cream border-meadow-deep" : "bg-cream border-ink")
                  }
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <PixelButton variant="ghost" size="sm" onClick={undo} className="flex-1">
              ↶ undo
            </PixelButton>
            <PixelButton variant="danger" size="sm" onClick={clearAll} className="flex-1">
              clear
            </PixelButton>
          </div>
          <p className="text-base text-ink/60 leading-tight">
            Your colors save automatically. Take your time — there's no wrong way.
          </p>
        </div>
      </div>
    </div>
  );
}
