import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { SessionEnd } from "@/components/SessionEnd";
import { PixelButton } from "@/components/PixelButton";
import { rand, chance, choice } from "@/engine/rng";

type Status = "idle" | "waiting" | "bite" | "caught" | "missed";
const ROUND = 60;

interface Fish {
  name: string;
  emoji: string;
  pts: number;
}
const FISH: Fish[] = [
  { name: "minnow", emoji: "🐟", pts: 1 },
  { name: "trout", emoji: "🐠", pts: 2 },
  { name: "puffer", emoji: "🐡", pts: 3 },
  { name: "golden koi", emoji: "🎏", pts: 5 },
];

export default function PixelFishing() {
  const [running, setRunning] = useState(false);
  const [ended, setEnded] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND);
  const [lastFish, setLastFish] = useState<Fish | null>(null);

  const scoreRef = useRef(0);
  const biteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const escapeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingFish = useRef<Fish | null>(null);

  const { recordPlay, data } = useSave();
  const { sfx } = useSettings();

  const clearTimers = () => {
    if (biteTimer.current) clearTimeout(biteTimer.current);
    if (escapeTimer.current) clearTimeout(escapeTimer.current);
  };

  const start = () => {
    clearTimers();
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(ROUND);
    setLastFish(null);
    setEnded(false);
    setRunning(true);
    setStatus("idle");
  };

  // countdown
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          clearTimers();
          setRunning(false);
          setEnded(true);
          setStatus("idle");
          recordPlay("pixel-fishing", scoreRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, recordPlay]);

  useEffect(() => () => clearTimers(), []);

  const cast = () => {
    setStatus("waiting");
    sfx("place");
    biteTimer.current = setTimeout(() => {
      const fish = chance(0.08) ? FISH[3] : choice(FISH.slice(0, 3));
      pendingFish.current = fish;
      setStatus("bite");
      sfx("chime");
      // window to react
      escapeTimer.current = setTimeout(() => {
        setStatus("missed");
        sfx("back");
        setTimeout(() => running && setStatus("idle"), 700);
      }, 1100);
    }, rand(1400, 4200));
  };

  const reel = () => {
    if (escapeTimer.current) clearTimeout(escapeTimer.current);
    const fish = pendingFish.current ?? FISH[0];
    scoreRef.current += fish.pts;
    setScore(scoreRef.current);
    setLastFish(fish);
    setStatus("caught");
    sfx("splash");
    sfx("success");
    setTimeout(() => running && setStatus("idle"), 900);
  };

  const onPond = () => {
    if (!running) return;
    if (status === "idle") cast();
    else if (status === "bite") reel();
    // during waiting: tapping too early just waits (no penalty)
  };

  const hint =
    status === "idle"
      ? "tap the water to cast"
      : status === "waiting"
        ? "wait for a nibble…"
        : status === "bite"
          ? "tap now! 🎣"
          : status === "caught"
            ? `caught a ${lastFish?.name}! +${lastFish?.pts}`
            : "it got away… cast again";

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-2 font-pixel text-[0.6rem]">
        <span className="bg-parchment border-4 border-ink px-2 py-1">⏱ {timeLeft}s</span>
        <span className="bg-parchment border-4 border-ink px-2 py-1">★ {score}</span>
      </div>

      <div
        onClick={onPond}
        role="button"
        tabIndex={0}
        aria-label={hint}
        className="relative w-full border-4 border-ink overflow-hidden no-cursor block"
        style={{ height: "min(58vh, 480px)", background: "#bfe3f0", cursor: running ? "pointer" : "default" }}
      >
        {/* water bands */}
        <div className="absolute bottom-0 left-0 right-0 h-2/3 bg-sky-deep/30" />
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-sky-deep/50" />
        {/* dock */}
        <div className="absolute top-0 left-0 right-0 h-10 bg-wood border-b-4 border-bark" />

        {/* bobber / fish */}
        <div className="absolute inset-0 grid place-items-center">
          {status === "bite" ? (
            <motion.div
              initial={{ scale: 0.6 }}
              animate={{ scale: [1, 1.25, 1] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="text-6xl"
              aria-hidden
            >
              ❗
            </motion.div>
          ) : status === "caught" && lastFish ? (
            <motion.div
              initial={{ y: 30, scale: 0.5, opacity: 0 }}
              animate={{ y: -10, scale: 1, opacity: 1 }}
              className="text-7xl"
              aria-hidden
            >
              {lastFish.emoji}
            </motion.div>
          ) : (
            <motion.div
              animate={{ y: status === "waiting" ? [0, 6, 0] : 0 }}
              transition={{ repeat: Infinity, duration: 1.4 }}
              className="text-4xl"
              aria-hidden
            >
              🎣
            </motion.div>
          )}
        </div>

        <p className="absolute bottom-2 left-1/2 -translate-x-1/2 font-pixel text-[0.55rem] bg-cream/90 border-2 border-ink px-2 py-1">
          {hint}
        </p>

        {!running && !ended && (
          <div className="absolute inset-0 grid place-items-center bg-sky/60 p-4">
            <div className="text-center">
              <div className="text-5xl mb-3 animate-bob" aria-hidden>🎣</div>
              <p className="text-xl text-ink/85 max-w-xs mx-auto mb-4">
                Cast your line, wait for the nibble, then tap to reel it in. No rush —
                the fish are patient too.
              </p>
              <PixelButton size="lg" onClick={start}>start fishing</PixelButton>
            </div>
          </div>
        )}

        {ended && (
          <SessionEnd score={score} scoreLabel="catch score" best={data.games["pixel-fishing"]?.best} onReplay={start} />
        )}
      </div>
    </div>
  );
}
