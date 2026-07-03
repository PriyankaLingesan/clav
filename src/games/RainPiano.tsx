import { useEffect, useRef, useState } from "react";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { playNote, PENTATONIC } from "@/engine/audio";
import { rand } from "@/engine/rng";

interface Drop {
  x: number;
  y: number;
  v: number;
  len: number;
}
interface Ripple {
  x: number;
  y: number;
  r: number;
  life: number;
}

export default function RainPiano() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0 });
  const drops = useRef<Drop[]>([]);
  const ripples = useRef<Ripple[]>([]);
  const notesRef = useRef(0);
  const [notes, setNotes] = useState(0);

  const { recordPlay } = useSave();
  const { sfx, muted } = useSettings();
  void sfx;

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

  useEffect(() => {
    return () => {
      if (notesRef.current > 0) recordPlay("rain-piano", notesRef.current);
    };
  }, [recordPlay]);

  const noteForX = (x: number) => {
    const i = Math.max(0, Math.min(PENTATONIC.length - 1, Math.floor((x / size.current.w) * PENTATONIC.length)));
    return PENTATONIC[i];
  };

  const strike = (x: number, y: number) => {
    if (!muted) playNote(noteForX(x), 1.1);
    ripples.current.push({ x, y, r: 4, life: 1 });
    notesRef.current += 1;
    setNotes(notesRef.current);
  };

  useGameLoop((dt) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const { w, h } = size.current;

    // spawn rain
    if (Math.random() < 0.7) {
      drops.current.push({ x: rand(0, w), y: -10, v: rand(280, 460), len: rand(8, 16) });
    }

    ctx.clearRect(0, 0, w, h);

    // drops
    ctx.strokeStyle = "rgba(155,211,232,0.7)";
    ctx.lineWidth = 2;
    const list = drops.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const d = list[i];
      d.y += d.v * dt;
      ctx.beginPath();
      ctx.moveTo(Math.round(d.x), Math.round(d.y));
      ctx.lineTo(Math.round(d.x), Math.round(d.y + d.len));
      ctx.stroke();
      if (d.y > h - 14) {
        // hit the pool — tiny splash, no sound (clicks make the music)
        ripples.current.push({ x: d.x, y: h - 10, r: 2, life: 0.5 });
        list.splice(i, 1);
      }
    }
    if (list.length > 240) list.splice(0, list.length - 240);

    // ripples
    const rp = ripples.current;
    for (let i = rp.length - 1; i >= 0; i--) {
      const r = rp[i];
      r.r += dt * 60;
      r.life -= dt * 1.2;
      if (r.life <= 0) {
        rp.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, r.life);
      ctx.strokeStyle = "#fff8e8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // pool line
    ctx.fillStyle = "rgba(95,169,214,0.5)";
    ctx.fillRect(0, h - 12, w, 12);
  }, true);

  const onPointer = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    // grab the nearest falling drop to "catch" it, else just play at x
    let best = -1;
    let bestD = 40 * 40;
    drops.current.forEach((d, i) => {
      const dd = (d.x - x) ** 2 + (d.y - y) ** 2;
      if (dd < bestD) {
        bestD = dd;
        best = i;
      }
    });
    if (best >= 0) {
      const d = drops.current[best];
      strike(d.x, d.y);
      drops.current.splice(best, 1);
    } else {
      strike(x, y);
    }
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-night text-night-star border-4 border-ink px-2 py-1">🎹 {notes} notes</span>
        <span className="text-ink/60 text-base">left = low, right = high</span>
      </div>
      <div
        ref={wrapRef}
        className="relative border-4 border-ink overflow-hidden"
        style={{ height: "min(62vh, 540px)", background: "#3a3566", touchAction: "none" }}
      >
        {/* faint key columns to suggest a keyboard */}
        <div className="absolute inset-0 flex pointer-events-none opacity-20">
          {PENTATONIC.map((_, i) => (
            <div key={i} className="flex-1 border-r border-cream/40" />
          ))}
        </div>
        <canvas
          ref={canvasRef}
          onPointerDown={onPointer}
          onPointerMove={(e) => e.buttons === 1 && onPointer(e)}
          className="absolute inset-0"
        />
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        Tap the falling rain to play soft piano notes. Every note belongs — you can't play a wrong one.
      </p>
    </div>
  );
}
