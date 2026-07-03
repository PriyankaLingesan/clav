import { useEffect, useRef } from "react";
import type { Weather as WeatherType } from "@/context/SettingsContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface Drop {
  x: number;
  y: number;
  v: number;
  len: number;
  drift: number;
}

/** Pixel rain / snow overlay drawn on a single canvas. Pointer-through. */
export function Weather({ kind }: { kind: WeatherType }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (kind === "clear") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const isSnow = kind === "snow";
    const count = isSnow ? 70 : 110;
    const drops: Drop[] = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      v: isSnow ? 0.5 + Math.random() * 0.8 : 6 + Math.random() * 6,
      len: isSnow ? 3 : 10 + Math.random() * 8,
      drift: isSnow ? Math.random() * 0.6 - 0.3 : 0.6,
    }));

    let raf = 0;
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.03;
      for (const d of drops) {
        if (isSnow) {
          ctx.fillStyle = "#fff8e8";
          ctx.fillRect(Math.round(d.x), Math.round(d.y), 3, 3);
          d.y += d.v;
          d.x += Math.sin(t + d.y * 0.02) * 0.6 + d.drift;
        } else {
          ctx.fillStyle = "rgba(155,211,232,0.7)";
          ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, d.len);
          d.y += d.v;
          d.x += d.drift;
        }
        if (d.y > h) {
          d.y = -d.len;
          d.x = Math.random() * w;
        }
        if (d.x > w) d.x = 0;
        if (d.x < 0) d.x = w;
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [kind, reduced]);

  if (kind === "clear") return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}
