import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * A high-contrast pixel aiming reticle for canvas games where the system cursor
 * gets lost against busy backgrounds (Balloon Pop, Firefly Catch).
 *
 * Drop it inside a `position: relative` game area. It hides the native cursor
 * over that area, follows the pointer (cheaply, via direct transform writes —
 * no React re-render per move), pulses gently, and ripples on click.
 */
export function AimCursor({ color = "#fff8e8" }: { color?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ripples, setRipples] = useState<{ id: number }[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    const prevCursor = parent.style.cursor;
    parent.style.cursor = "none";
    el.style.opacity = "0";
    let rid = 0;

    const move = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      el.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0)`;
      el.style.opacity = "1";
    };
    const leave = () => (el.style.opacity = "0");
    const down = () => {
      const id = ++rid;
      setRipples((rs) => [...rs, { id }]);
      setTimeout(() => setRipples((rs) => rs.filter((x) => x.id !== id)), 480);
    };

    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerenter", move);
    parent.addEventListener("pointerleave", leave);
    parent.addEventListener("pointerdown", down);
    return () => {
      parent.style.cursor = prevCursor;
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerenter", move);
      parent.removeEventListener("pointerleave", leave);
      parent.removeEventListener("pointerdown", down);
    };
  }, []);

  return (
    <div ref={ref} className="pointer-events-none absolute top-0 left-0 z-40" aria-hidden style={{ willChange: "transform" }}>
      {/* click ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute top-0 left-0 rounded-full border-2 border-cream"
          style={{
            width: 30,
            height: 30,
            boxShadow: "0 0 0 2px rgba(58,46,42,0.6)",
            animation: "clav-ripple 0.45s ease-out forwards",
          }}
        />
      ))}
      {/* reticle: ink outline + bright fill so it reads on any background */}
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        shapeRendering="crispEdges"
        className="absolute top-0 left-0"
        style={{
          transform: "translate(-50%, -50%)",
          transformOrigin: "center",
          animation: reduced ? undefined : "clav-reticle-pulse 1.8s ease-in-out infinite",
          filter: "drop-shadow(0 0 1px #3a2e2a)",
        }}
      >
        {/* outer ring */}
        <rect x="11" y="2" width="8" height="3" fill="#3a2e2a" />
        <rect x="12" y="3" width="6" height="1" fill={color} />
        <rect x="11" y="25" width="8" height="3" fill="#3a2e2a" />
        <rect x="12" y="26" width="6" height="1" fill={color} />
        <rect x="2" y="11" width="3" height="8" fill="#3a2e2a" />
        <rect x="3" y="12" width="1" height="6" fill={color} />
        <rect x="25" y="11" width="3" height="8" fill="#3a2e2a" />
        <rect x="26" y="12" width="1" height="6" fill={color} />
        {/* center dot with outline */}
        <rect x="13" y="13" width="4" height="4" fill="#3a2e2a" />
        <rect x="14" y="14" width="2" height="2" fill={color} />
      </svg>
    </div>
  );
}
