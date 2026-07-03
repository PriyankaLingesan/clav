import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { SessionEnd } from "@/components/SessionEnd";
import { ParticleCanvas, type ParticleHandle } from "@/components/ParticleCanvas";
import { PixelButton } from "@/components/PixelButton";
import { PALETTES } from "@/engine/particles";
import { randInt } from "@/engine/rng";

const ROUND = 45;

type Diff = "gentle" | "cozy" | "lively";
const SETTINGS: Record<Diff, { holes: number; cols: number; up: number; rate: number }> = {
  gentle: { holes: 6, cols: 3, up: 1700, rate: 0.45 },
  cozy: { holes: 9, cols: 3, up: 1250, rate: 0.6 },
  lively: { holes: 12, cols: 4, up: 950, rate: 0.78 },
};

interface Hole {
  up: boolean;
  raisedAt: number;
}

/** One friendly pixel mole — the only character in the game. */
function Mole() {
  return (
    <svg viewBox="0 0 16 14" width="100%" height="100%" shapeRendering="crispEdges" className="drop-shadow">
      <rect x="6" y="3" width="4" height="1" fill="#8a6244" />
      <rect x="5" y="4" width="6" height="1" fill="#8a6244" />
      <rect x="4" y="5" width="8" height="5" fill="#8a6244" />
      <rect x="5" y="10" width="6" height="1" fill="#8a6244" />
      <rect x="6" y="6" width="4" height="3" fill="#c49a6a" />
      {/* eyes */}
      <rect x="6" y="5" width="1" height="1" fill="#2b2545" />
      <rect x="9" y="5" width="1" height="1" fill="#2b2545" />
      {/* nose */}
      <rect x="7" y="7" width="2" height="1" fill="#d96c8b" />
      {/* paws */}
      <rect x="4" y="9" width="1" height="2" fill="#5c4433" />
      <rect x="11" y="9" width="1" height="2" fill="#5c4433" />
    </svg>
  );
}

export default function MeadowMoles() {
  const [diff, setDiff] = useState<Diff>("cozy");
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND);
  const [holes, setHoles] = useState<Hole[]>([]);

  const cfg = SETTINGS[diff];
  const scoreRef = useRef(0);
  const fxRef = useRef<ParticleHandle>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const { recordPlay, data } = useSave();
  const { sfx } = useSettings();

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(ROUND);
    setHoles(Array.from({ length: cfg.holes }, () => ({ up: false, raisedAt: 0 })));
    setEnded(false);
    setRunning(true);
  };

  // countdown
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          setRunning(false);
          setEnded(true);
          recordPlay("whack-a-mole", scoreRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, recordPlay]);

  // spawn / lower loop — gently speeds up as your score climbs
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const now = performance.now();
      const score = scoreRef.current;
      const up = Math.max(550, cfg.up - score * 18);
      const rate = Math.min(0.92, cfg.rate + score * 0.012);
      setHoles((prev) => {
        let changed = false;
        const next = prev.map((h) => {
          if (h.up && now - h.raisedAt > up) {
            changed = true;
            return { ...h, up: false };
          }
          return h;
        });
        const downIdx = next.map((h, i) => (!h.up ? i : -1)).filter((i) => i >= 0);
        if (downIdx.length && Math.random() < rate) {
          const i = downIdx[randInt(0, downIdx.length - 1)];
          next[i] = { up: true, raisedAt: now };
          changed = true;
        }
        return changed ? next : prev;
      });
    }, 250);
    return () => clearInterval(id);
  }, [running, cfg.up, cfg.rate]);

  const boop = (i: number, e: React.PointerEvent) => {
    if (!running) return;
    const wasUp = holes[i]?.up;
    setHoles((prev) => {
      if (!prev[i].up) return prev;
      const next = [...prev];
      next[i] = { ...next[i], up: false };
      return next;
    });
    if (wasUp) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      sfx("whack");
      const grid = gridRef.current?.getBoundingClientRect();
      if (grid && fxRef.current) {
        fxRef.current.burst(e.clientX - grid.left, e.clientY - grid.top, PALETTES.sand, {
          count: 16,
          speed: 3.5,
          size: 5,
          life: 36,
        });
      }
    }
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-parchment border-4 border-ink px-2 py-1">⏱ {timeLeft}s</span>
        <span className="bg-parchment border-4 border-ink px-2 py-1">★ {score}</span>
      </div>

      <div
        ref={gridRef}
        className="relative border-4 border-ink overflow-hidden"
        style={{ background: "#6aa85a", minHeight: "min(58vh, 480px)" }}
      >
        {/* swaying grass strip */}
        <div className="absolute bottom-0 left-0 right-0 h-6 flex items-end gap-[3px] px-1 opacity-80">
          {Array.from({ length: 50 }).map((_, i) => (
            <span
              key={i}
              data-anim
              className="flex-1 bg-meadow-deep"
              style={{
                height: 8 + ((i * 7) % 14),
                transformOrigin: "bottom",
                animation: `clav-grass ${3 + (i % 3)}s ease-in-out ${(i % 5) * 0.2}s infinite`,
              }}
            />
          ))}
        </div>

        <ParticleCanvas ref={fxRef} />

        {running ? (
          <div
            className="relative z-10 grid gap-3 sm:gap-4 p-4 sm:p-6 place-items-center h-full"
            style={{ gridTemplateColumns: `repeat(${cfg.cols}, minmax(0,1fr))` }}
          >
            {holes.map((h, i) => (
              <button
                key={i}
                onPointerDown={(e) => boop(i, e)}
                aria-label={h.up ? "Bop the mole" : "Empty molehill"}
                className="relative w-full aspect-square max-w-[96px] grid place-items-end justify-center"
              >
                {/* molehill */}
                <div className="absolute bottom-0 w-[80%] h-[42%] bg-bark rounded-[40%] border-4 border-soil" />
                <div className="absolute bottom-1 w-[64%] h-[30%] bg-night-deep/70 rounded-[40%]" />
                <AnimatePresence>
                  {h.up && (
                    <motion.div
                      initial={{ y: 34, opacity: 0, scaleY: 0.8 }}
                      animate={{ y: -4, opacity: 1, scaleY: 1 }}
                      exit={{ y: 34, opacity: 0, scaleY: 0.6 }}
                      transition={{ type: "spring", stiffness: 460, damping: 22 }}
                      className="relative z-10 w-[64%] h-[64%]"
                      style={{ transformOrigin: "bottom" }}
                      aria-hidden
                    >
                      <Mole />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            ))}
          </div>
        ) : !ended ? (
          <div className="absolute inset-0 grid place-items-center text-center p-4 z-10">
            <div>
              <div className="w-16 h-16 mx-auto mb-3 animate-bob" aria-hidden>
                <Mole />
              </div>
              <p className="text-xl text-ink/85 max-w-xs mx-auto mb-4">
                Gently bop the moles as they peek out to say hi. No one gets hurt —
                they think it's a game too. It speeds up as you go!
              </p>
              <div className="flex justify-center gap-2 mb-4">
                {(["gentle", "cozy", "lively"] as Diff[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDiff(d)}
                    aria-pressed={diff === d}
                    className={
                      "font-pixel text-[0.5rem] px-2.5 py-2 border-4 " +
                      (diff === d ? "bg-meadow text-cream border-meadow-deep" : "bg-cream border-ink")
                    }
                  >
                    {d}
                  </button>
                ))}
              </div>
              <PixelButton size="lg" onClick={start}>start</PixelButton>
            </div>
          </div>
        ) : null}

        {ended && (
          <SessionEnd
            score={score}
            scoreLabel="friendly bops"
            best={data.games["whack-a-mole"]?.best}
            onReplay={start}
          />
        )}
      </div>
    </div>
  );
}
