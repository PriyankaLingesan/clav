import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { playNote, PENTATONIC } from "@/engine/audio";
import { rand } from "@/engine/rng";

interface Star {
  id: number;
  x: number;
  y: number;
}

const COUNT = 6;
let starId = 0;

function makeStars(): Star[] {
  return Array.from({ length: COUNT }, () => ({
    id: starId++,
    x: rand(10, 90),
    y: rand(14, 86),
  }));
}

export default function StarCollector() {
  const [stars, setStars] = useState<Star[]>(makeStars);
  const [lines, setLines] = useState<[number, number][]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const doneRef = useRef(0);

  const { recordPlay, bump } = useSave();
  const { sfx, muted } = useSettings();

  useEffect(() => () => {
    if (doneRef.current > 0) recordPlay("star-collector", doneRef.current * 10);
  }, [recordPlay]);

  const tapStar = useCallback(
    (idx: number) => {
      if (celebrating) return;
      if (!muted) playNote(PENTATONIC[idx % PENTATONIC.length], 0.7);
      if (selected === null) {
        setSelected(idx);
        return;
      }
      if (selected === idx) {
        setSelected(null);
        return;
      }
      const key: [number, number] = [Math.min(selected, idx), Math.max(selected, idx)];
      setLines((prev) => {
        if (prev.some(([a, b]) => a === key[0] && b === key[1])) return prev;
        const next = [...prev, key];
        if (next.length >= stars.length - 1) {
          // constellation complete
          setCelebrating(true);
          sfx("sparkle");
          sfx("success");
          doneRef.current += 1;
          setDone(doneRef.current);
          bump("constellations", 1);
          setTimeout(() => {
            setStars(makeStars());
            setLines([]);
            setSelected(null);
            setCelebrating(false);
          }, 1100);
        }
        return next;
      });
      setSelected(null);
    },
    [selected, celebrating, muted, stars, sfx, bump]
  );

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-night text-night-star border-4 border-ink px-2 py-1">🌟 {done} drawn</span>
        <span className="text-ink/60 text-base">connect the stars · no timer</span>
      </div>

      <div
        className="relative border-4 border-ink overflow-hidden"
        style={{ height: "min(60vh, 520px)", background: "#1a1730" }}
      >
        {/* faint backdrop stars */}
        {Array.from({ length: 30 }).map((_, i) => (
          <span
            key={"bg" + i}
            data-anim
            className="absolute bg-night-star/40"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 53) % 100}%`,
              width: 2,
              height: 2,
              animation: `clav-twinkle ${2 + (i % 3)}s ease-in-out ${(i % 4) * 0.3}s infinite`,
            }}
          />
        ))}

        {/* constellation lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
          {lines.map(([a, b], i) => {
            const sa = stars.find((s) => s.id === a);
            const sb = stars.find((s) => s.id === b);
            if (!sa || !sb) return null;
            return (
              <line
                key={i}
                x1={sa.x}
                y1={sa.y}
                x2={sb.x}
                y2={sb.y}
                stroke={celebrating ? "#f7d36b" : "#cfd8ff"}
                strokeWidth="0.6"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>

        {/* stars */}
        <AnimatePresence>
          {stars.map((s) => (
            <motion.button
              key={s.id}
              initial={{ scale: 0, opacity: 0, x: "-50%", y: "-50%" }}
              animate={{ scale: 1, opacity: 1, x: "-50%", y: "-50%" }}
              exit={{ scale: 0, opacity: 0, x: "-50%", y: "-50%" }}
              onClick={() => tapStar(s.id)}
              aria-label="star"
              className="absolute"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              <span
                className="block"
                style={{
                  fontSize: 28,
                  filter: selected === s.id ? "drop-shadow(0 0 6px #f7d36b)" : "drop-shadow(0 0 3px #cfd8ff)",
                  transform: selected === s.id ? "scale(1.3)" : "scale(1)",
                  transition: "transform 0.15s",
                }}
                aria-hidden
              >
                {celebrating ? "🌟" : "⭐"}
              </span>
            </motion.button>
          ))}
        </AnimatePresence>

        {celebrating && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-3 left-1/2 -translate-x-1/2 font-pixel text-[0.6rem] text-sun"
          >
            a constellation! ✨
          </motion.p>
        )}
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        Tap one star, then another, to draw a line. Connect them all into a constellation.
      </p>
    </div>
  );
}
