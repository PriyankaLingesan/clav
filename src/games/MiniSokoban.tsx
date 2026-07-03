import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { PixelButton } from "@/components/PixelButton";

// Sokoban notation: # wall · space floor · . target · $ box · * box-on-target
// · @ player · + player-on-target
const LEVELS: string[][] = [
  ["#####", "#.$@#", "#####"],
  ["#####", "#@$.#", "#####"],
  ["#######", "#.$ $.#", "#  @  #", "#######"],
  ["#######", "#  .  #", "#  $  #", "#.$@  #", "#######"],
];

const key = (x: number, y: number) => `${x},${y}`;

interface Parsed {
  w: number;
  h: number;
  walls: Set<string>;
  targets: string[];
  boxes: string[];
  player: { x: number; y: number };
}

function parse(rows: string[]): Parsed {
  const walls = new Set<string>();
  const targets: string[] = [];
  const boxes: string[] = [];
  let player = { x: 0, y: 0 };
  rows.forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (c === "#") walls.add(key(x, y));
      if (c === "." || c === "*" || c === "+") targets.push(key(x, y));
      if (c === "$" || c === "*") boxes.push(key(x, y));
      if (c === "@" || c === "+") player = { x, y };
    });
  });
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length, walls, targets, boxes, player };
}

export default function MiniSokoban() {
  const { recordPlay } = useSave();
  const { sfx } = useSettings();
  const [levelIdx, setLevelIdx] = useState(0);
  const base = useMemo(() => parse(LEVELS[levelIdx]), [levelIdx]);

  const [boxes, setBoxes] = useState<string[]>(base.boxes);
  const [player, setPlayer] = useState(base.player);
  const [moves, setMoves] = useState(0);
  const history = useRef<{ boxes: string[]; player: { x: number; y: number } }[]>([]);
  const solvedRef = useRef(0);

  const won = base.targets.every((t) => boxes.includes(t));

  const reset = useCallback(() => {
    setBoxes(base.boxes);
    setPlayer(base.player);
    setMoves(0);
    history.current = [];
  }, [base]);

  useEffect(() => {
    reset();
  }, [reset]);

  useEffect(() => {
    if (won) {
      sfx("success");
      solvedRef.current += 1;
      recordPlay("mini-sokoban", solvedRef.current * 20 + Math.max(0, 30 - moves));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  const move = useCallback(
    (dx: number, dy: number) => {
      if (won) return;
      const nx = player.x + dx;
      const ny = player.y + dy;
      if (base.walls.has(key(nx, ny))) return;
      if (boxes.includes(key(nx, ny))) {
        const bx = nx + dx;
        const by = ny + dy;
        if (base.walls.has(key(bx, by)) || boxes.includes(key(bx, by))) return;
        history.current.push({ boxes: [...boxes], player });
        setBoxes((bs) => bs.map((b) => (b === key(nx, ny) ? key(bx, by) : b)));
        setPlayer({ x: nx, y: ny });
        setMoves((m) => m + 1);
        sfx("place");
      } else {
        history.current.push({ boxes: [...boxes], player });
        setPlayer({ x: nx, y: ny });
        setMoves((m) => m + 1);
        sfx("hover");
      }
    },
    [won, player, boxes, base.walls, sfx]
  );

  const undo = () => {
    const last = history.current.pop();
    if (!last) return;
    sfx("back");
    setBoxes(last.boxes);
    setPlayer(last.player);
  };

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
        move(...map[e.key]);
      } else if (e.key === "u") undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tile = Math.min(46, Math.floor(320 / base.w), Math.floor(300 / base.h));
  const targetSet = new Set(base.targets);

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-parchment border-4 border-ink px-2 py-1">level {levelIdx + 1}/{LEVELS.length}</span>
        <span className="bg-parchment border-4 border-ink px-2 py-1">moves {moves}</span>
      </div>

      <div className="border-4 border-ink p-4 grid place-items-center" style={{ background: "#cfe3b8", minHeight: "min(50vh, 380px)" }}>
        <div
          className="relative"
          style={{ width: base.w * tile, height: base.h * tile, display: "grid", gridTemplateColumns: `repeat(${base.w}, ${tile}px)` }}
        >
          {Array.from({ length: base.w * base.h }).map((_, i) => {
            const x = i % base.w;
            const y = Math.floor(i / base.w);
            const k = key(x, y);
            const wall = base.walls.has(k);
            const target = targetSet.has(k);
            return (
              <div
                key={i}
                style={{ width: tile, height: tile }}
                className={wall ? "bg-bark border border-soil" : "bg-wood-light/60 border border-wood/40"}
              >
                {target && !wall && (
                  <div className="w-full h-full grid place-items-center">
                    <div className="w-2 h-2 bg-meadow-deep rounded-full" />
                  </div>
                )}
              </div>
            );
          })}

          {/* boxes */}
          {boxes.map((b) => {
            const [x, y] = b.split(",").map(Number);
            const onTarget = targetSet.has(b);
            return (
              <motion.div
                key={b + (onTarget ? "-t" : "")}
                layout
                className="absolute grid place-items-center"
                style={{ left: x * tile, top: y * tile, width: tile, height: tile }}
              >
                <div
                  className={"grid place-items-center border-4 " + (onTarget ? "bg-meadow border-meadow-deep" : "bg-wood border-bark")}
                  style={{ width: tile - 6, height: tile - 6 }}
                >
                  <span style={{ fontSize: tile * 0.5 }} aria-hidden>{onTarget ? "✅" : "📦"}</span>
                </div>
              </motion.div>
            );
          })}

          {/* player */}
          <motion.div
            layout
            className="absolute grid place-items-center pointer-events-none"
            style={{ left: player.x * tile, top: player.y * tile, width: tile, height: tile }}
          >
            <span style={{ fontSize: tile * 0.6 }} aria-hidden>🐤</span>
          </motion.div>

          {won && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 grid place-items-center bg-night-deep/40"
            >
              <div className="bg-cream border-4 border-ink shadow-pixel p-4 text-center">
                <div className="text-3xl mb-1" aria-hidden>🌟</div>
                <p className="font-pixel text-[0.7rem] text-meadow-deep">solved!</p>
                {levelIdx < LEVELS.length - 1 ? (
                  <PixelButton size="sm" className="mt-3" onClick={() => setLevelIdx((i) => i + 1)}>
                    next puzzle →
                  </PixelButton>
                ) : (
                  <PixelButton size="sm" className="mt-3" onClick={() => setLevelIdx(0)}>
                    start over
                  </PixelButton>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* controls */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="grid grid-cols-3 gap-1 w-36" aria-label="movement pad">
          <span />
          <DpadBtn label="up" onClick={() => move(0, -1)}>▲</DpadBtn>
          <span />
          <DpadBtn label="left" onClick={() => move(-1, 0)}>◀</DpadBtn>
          <DpadBtn label="down" onClick={() => move(0, 1)}>▼</DpadBtn>
          <DpadBtn label="right" onClick={() => move(1, 0)}>▶</DpadBtn>
        </div>
        <div className="flex flex-col gap-2">
          <PixelButton size="sm" variant="ghost" onClick={undo}>↶ undo</PixelButton>
          <PixelButton size="sm" variant="danger" onClick={reset}>reset</PixelButton>
        </div>
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        Push every crate onto a soft green spot. Arrow keys or the pad. Take your time.
      </p>
    </div>
  );
}

function DpadBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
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
