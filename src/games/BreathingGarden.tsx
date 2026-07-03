import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { Bird, Flower, Tree } from "@/components/sprites";
import { PixelButton } from "@/components/PixelButton";
import { SessionEnd } from "@/components/SessionEnd";
import { lerp } from "@/engine/rng";

type Phase = { name: string; label: string; dur: number; from: number; to: number };

const PATTERNS: Record<string, { label: string; phases: Phase[] }> = {
  calm: {
    label: "4 · 7 · 8 (calming)",
    phases: [
      { name: "in", label: "breathe in", dur: 4, from: 0.45, to: 1 },
      { name: "hold", label: "hold", dur: 7, from: 1, to: 1 },
      { name: "out", label: "breathe out", dur: 8, from: 1, to: 0.45 },
    ],
  },
  box: {
    label: "box breathing (4·4·4·4)",
    phases: [
      { name: "in", label: "breathe in", dur: 4, from: 0.45, to: 1 },
      { name: "hold", label: "hold", dur: 4, from: 1, to: 1 },
      { name: "out", label: "breathe out", dur: 4, from: 1, to: 0.45 },
      { name: "hold2", label: "hold", dur: 4, from: 0.45, to: 0.45 },
    ],
  },
};
const TARGET_CYCLES = 4;

export default function BreathingGarden() {
  const [patternKey, setPatternKey] = useState<keyof typeof PATTERNS>("calm");
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [scale, setScale] = useState(0.45);
  const [cycles, setCycles] = useState(0);
  const [count, setCount] = useState(0);

  const tRef = useRef(0);
  const idxRef = useRef(0);
  const cyclesRef = useRef(0);

  const { recordPlay, bump } = useSave();
  const { sfx } = useSettings();

  const pattern = PATTERNS[patternKey];

  const start = () => {
    tRef.current = 0;
    idxRef.current = 0;
    cyclesRef.current = 0;
    setPhaseIdx(0);
    setCycles(0);
    setScale(0.45);
    setEnded(false);
    setRunning(true);
    sfx("chime");
  };

  useGameLoop((dt) => {
    if (!running) return;
    const phases = pattern.phases;
    const phase = phases[idxRef.current];
    tRef.current += dt;
    const p = Math.min(1, tRef.current / phase.dur);
    setScale(lerp(phase.from, phase.to, p));
    setCount(Math.ceil(phase.dur - tRef.current));

    if (tRef.current >= phase.dur) {
      tRef.current = 0;
      let next = idxRef.current + 1;
      if (next >= phases.length) {
        next = 0;
        cyclesRef.current += 1;
        setCycles(cyclesRef.current);
        sfx("sparkle");
        if (cyclesRef.current >= TARGET_CYCLES) {
          setRunning(false);
          setEnded(true);
          bump("breathSessions", 1);
          recordPlay("breathing-garden", cyclesRef.current * 25);
          return;
        }
      }
      idxRef.current = next;
      setPhaseIdx(next);
      sfx(phases[next].name === "in" ? "place" : "back");
    }
  }, running);

  const phase = pattern.phases[phaseIdx];
  const growth = (cycles + (phase?.name === "out" ? 0.5 : 0)) / TARGET_CYCLES; // 0..1
  const treeSize = 70 + growth * 150;
  const skyTop = ["#2b2545", "#3a3566", "#5fa9d6", "#7ec6e6", "#9bd3e8"][
    Math.min(4, Math.floor(growth * 5))
  ];

  return (
    <div className="p-3">
      <div
        className="relative border-4 border-ink overflow-hidden transition-colors duration-1000"
        style={{ background: skyTop, minHeight: "min(62vh, 540px)" }}
      >
        {/* returning birds as the garden wakes */}
        {growth > 0.4 &&
          [0, 1, 2].map((i) => (
            <div
              key={i}
              data-anim
              className="absolute left-0"
              style={{ top: `${12 + i * 7}%`, animation: `clav-bird ${26 + i * 5}s linear ${-i * 6}s infinite` }}
            >
              <Bird className="animate-flap" />
            </div>
          ))}

        {/* ground */}
        <div className="absolute bottom-0 left-0 right-0 h-[22%] bg-meadow" />
        <div className="absolute bottom-[22%] left-0 right-0 h-1 bg-meadow-light" />

        {/* flowers bloom with growth */}
        {growth > 0.6 &&
          [15, 35, 62, 82].map((x, i) => (
            <div key={i} className="absolute bottom-[20%]" style={{ left: `${x}%` }}>
              <Flower color={["#d96c8b", "#f5a97f", "#f7d36b", "#b98ec7"][i]} />
            </div>
          ))}

        {/* the tree */}
        <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 transition-all duration-700">
          <Tree size={treeSize} />
        </div>

        {/* breathing orb */}
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="text-center">
            <motion.div
              animate={{ scale: running ? scale : 0.6 }}
              transition={{ ease: "linear", duration: 0.1 }}
              className="mx-auto rounded-full grid place-items-center"
              style={{
                width: 150,
                height: 150,
                background: "rgba(255,248,232,0.35)",
                boxShadow: "0 0 0 6px rgba(255,248,232,0.25)",
              }}
            >
              <div
                className="rounded-full bg-cream/70"
                style={{ width: 64, height: 64 }}
              />
            </motion.div>
            {running && (
              <div className="mt-4">
                <p className="font-pixel text-[0.8rem] text-ink drop-shadow">{phase.label}</p>
                <p className="font-pixel text-[1.1rem] text-ink mt-1">{Math.max(0, count)}</p>
              </div>
            )}
          </div>
        </div>

        {running && (
          <div className="absolute top-2 left-2 font-pixel text-[0.5rem] bg-cream border-2 border-ink px-2 py-1">
            cycle {Math.min(cycles + 1, TARGET_CYCLES)}/{TARGET_CYCLES}
          </div>
        )}

        {!running && !ended && (
          <div className="absolute inset-0 grid place-items-center bg-night-deep/30 text-center p-4">
            <div className="bg-cream border-4 border-ink shadow-pixel p-5 max-w-xs">
              <div className="text-4xl mb-2" aria-hidden>🌳</div>
              <p className="text-xl text-ink/85 mb-4">
                Follow the glowing orb. As you breathe, a little tree grows leaf by
                leaf, and the garden wakes up around it.
              </p>
              <div className="flex justify-center gap-2 mb-4">
                {(Object.keys(PATTERNS) as (keyof typeof PATTERNS)[]).map((k) => (
                  <button
                    key={k}
                    onClick={() => setPatternKey(k)}
                    aria-pressed={patternKey === k}
                    className={
                      "font-pixel text-[0.45rem] px-2 py-2 border-4 " +
                      (patternKey === k ? "bg-meadow text-cream border-meadow-deep" : "bg-parchment border-ink")
                    }
                  >
                    {PATTERNS[k].label}
                  </button>
                ))}
              </div>
              <PixelButton size="lg" onClick={start}>begin</PixelButton>
            </div>
          </div>
        )}

        {ended && (
          <SessionEnd
            title="the garden is awake"
            onReplay={start}
          />
        )}
      </div>
    </div>
  );
}
