import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { ParticleSystem } from "@/engine/particles";

export interface ParticleHandle {
  burst: ParticleSystem["burst"];
  system: ParticleSystem;
}

/**
 * A transparent, pointer-through canvas overlay that runs a ParticleSystem.
 * Sizes itself to its parent (which must be position: relative).
 */
export const ParticleCanvas = forwardRef<ParticleHandle, { className?: string }>(
  ({ className = "" }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sysRef = useRef(new ParticleSystem());

    useImperativeHandle(ref, () => ({
      burst: (...args) => sysRef.current.burst(...args),
      system: sysRef.current,
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      let raf = 0;

      const resize = () => {
        const parent = canvas.parentElement;
        if (!parent) return;
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      };
      resize();
      const ro = new ResizeObserver(resize);
      if (canvas.parentElement) ro.observe(canvas.parentElement);

      const loop = () => {
        const sys = sysRef.current;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        sys.update();
        sys.draw(ctx);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden
        className={"pointer-events-none absolute inset-0 z-30 " + className}
      />
    );
  }
);
ParticleCanvas.displayName = "ParticleCanvas";
