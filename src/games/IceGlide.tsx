import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { PixelButton } from "@/components/PixelButton";

// # wall · @ player · G goal (warm spot) · * gem · space ice
const LEVELS: string[][] = [
  ["#######", "#@   G#", "#     #", "#  *  #", "#######"],
  ["#######", "#@  * #", "#     #", "#    G#", "#######"],
  ["#######", "# @  G#", "#     #", "#  #  #", "#*    #", "#######"],
];

const key = (x: number, y: number) => `${x},${y}`;

function parse(rows: string[]) {
  const walls = new Set<string>();
  const gems: string[] = [];
  let player = { x: 0, y: 0 };
  let goal = "";
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === "#") walls.add(key(x, y));
      if (c === "*") gems.push(key(x, y));
      if (c === "@") player = { x, y };
      if (c === "G") goal = key(x, y);
    })
  );
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length, walls, gems, player, goal };
}

export default function IceGlide() {
  const { recordPlay } = useSave();
  const { sfx } = useSettings();
  const [levelIdx, setLevelIdx] = useState(0);
  const base = useMemo(() => parse(LEVELS[levelIdx]), [levelIdx]);

  const [player, setPlayer] = useState(base.player);
  const [gems, setGems] = useState<string[]>(base.gems);
  const [slides, setSlides] = useState(0);
  const [won, setWon] = useState(false);
  const solvedRef = useState(() => ({ n: 0 }))[0];

  const reset = useCallback(() => {
    setPlayer(base.player);
    setGems(base.gems);
    setSlides(0);
    setWon(false);
  }, [base]);

  useEffect(() => {
    reset();
  }, [reset]);

  const slide = useCallback(
    (dx: number, dy: number) => {
      if (won) return;
      let x = player.x;
      let y = player.y;
      let moved = false;
      const collected: string[] = [];
      // glide until the next cell is a wall or the edge
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const nx = x + dx;
        const ny = y + dy;
        if (base.walls.has(key(nx, ny)) || nx < 0 || ny < 0 || nx >= base.w || ny >= base.h) break;
        x = nx;
        y = ny;
        moved = true;
        if (gems.includes(key(x, y)) && !collected.includes(key(x, y))) collected.push(key(x, y));
      }
      if (!moved) return;
      sfx("whoosh");
      const remaining = gems.filter((g) => !collected.includes(g));
      if (collected.length) sfx("sparkle");
      setGems(remaining);
      setPlayer({ x, y });
      setSlides((s) => s + 1);
      if (key(x, y) === base.goal && remaining.length === 0) {
        setWon(true);
        sfx("success");
        solvedRef.n += 1;
        recordPlay("ice-puzzle", solvedRef.n * 20 + Math.max(0, 24 - slides));
      }
    },
    [won, player, gems, base, slides, sfx, recordPlay, solvedRef]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      };
      if (map[e.key]) {
        e.preventDefault();
        slide(...map[e.key]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tile = Math.min(48, Math.floor(320 / base.w), Math.floor(300 / base.h));

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-parchment border-4 border-ink px-2 py-1">level {levelIdx + 1}/{LEVELS.length}</span>
        <span className="bg-parchment border-4 border-ink px-2 py-1">💎 {base.gems.length - gems.length}/{base.gems.length}</span>
        <span className="bg-parchment border-4 border-ink px-2 py-1">slides {slides}</span>
      </div>

      <div className="border-4 border-ink p-4 grid place-items-center" style={{ background: "#cfe8f5", minHeight: "min(50vh, 380px)" }}>
        <div className="relative" style={{ width: base.w * tile, height: base.h * tile }}>
          {Array.from({ length: base.w * base.h }).map((_, i) => {
            const x = i % base.w;
            const y = Math.floor(i / base.w);
            const wall = base.walls.has(key(x, y));
            const goal = base.goal === key(x, y);
            return (
              <div
                key={i}
                className={wall ? "bg-night/70 border border-night-deep" : "bg-sky/40 border border-cream/40"}
                style={{ position: "absolute", left: x * tile, top: y * tile, width: tile, height: tile }}
              >
                {goal && (
                  <div className="w-full h-full grid place-items-center">
                    <span style={{ fontSize: tile * 0.55 }} aria-hidden>🏠</span>
                  </div>
                )}
              </div>
            );
          })}

          {gems.map((g) => {
            const [x, y] = g.split(",").map(Number);
            return (
              <div key={g} className="absolute grid place-items-center" style={{ left: x * tile, top: y * tile, width: tile, height: tile }}>
                <span style={{ fontSize: tile * 0.5 }} aria-hidden>💎</span>
              </div>
            );
          })}

          <motion.div
            animate={{ left: player.x * tile, top: player.y * tile }}
            transition={{ type: "tween", ease: "easeOut", duration: 0.18 }}
            className="absolute grid place-items-center pointer-events-none"
            style={{ width: tile, height: tile }}
          >
            <span style={{ fontSize: tile * 0.6 }} aria-hidden>🐧</span>
          </motion.div>

          {won && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 grid place-items-center bg-night-deep/40">
              <div className="bg-cream border-4 border-ink shadow-pixel p-4 text-center">
                <div className="text-3xl mb-1" aria-hidden>🌟</div>
                <p className="font-pixel text-[0.7rem] text-meadow-deep">home safe!</p>
                {levelIdx < LEVELS.length - 1 ? (
                  <PixelButton size="sm" className="mt-3" onClick={() => setLevelIdx((i) => i + 1)}>next puzzle →</PixelButton>
                ) : (
                  <PixelButton size="sm" className="mt-3" onClick={() => setLevelIdx(0)}>start over</PixelButton>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="grid grid-cols-3 gap-1 w-36" aria-label="slide pad">
          <span />
          <IceBtn label="up" onClick={() => slide(0, -1)}>▲</IceBtn>
          <span />
          <IceBtn label="left" onClick={() => slide(-1, 0)}>◀</IceBtn>
          <IceBtn label="down" onClick={() => slide(0, 1)}>▼</IceBtn>
          <IceBtn label="right" onClick={() => slide(1, 0)}>▶</IceBtn>
        </div>
        <PixelButton size="sm" variant="danger" onClick={reset}>reset</PixelButton>
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        You glide until you hit something. Gather every gem, then slide home. Arrow keys or the pad.
      </p>
    </div>
  );
}

function IceBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="bg-cream border-4 border-ink shadow-pixel-sm h-10 grid place-items-center text-lg active:translate-y-0.5"
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}
