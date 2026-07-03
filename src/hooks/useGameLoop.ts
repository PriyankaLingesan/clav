import { useEffect, useRef } from "react";

/**
 * requestAnimationFrame loop. The callback receives delta time in seconds
 * (capped to avoid huge jumps after the tab is backgrounded).
 */
export function useGameLoop(
  callback: (dt: number, t: number) => void,
  running = true
) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      cbRef.current(dt, now / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}
