import { motion } from "framer-motion";
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { PixelButton } from "./PixelButton";
import { SESSION_DONE } from "@/data/affirmations";
import { choice } from "@/engine/rng";

/** Soft, congratulation-free end screen. Never says "you lost". */
export function SessionEnd({
  title = "nice and gentle",
  score,
  scoreLabel = "this round",
  best,
  onReplay,
}: {
  title?: string;
  score?: number;
  scoreLabel?: string;
  best?: number;
  onReplay: () => void;
}) {
  const navigate = useNavigate();
  const line = useMemo(() => choice(SESSION_DONE), []);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-40 grid place-items-center bg-night-deep/40 backdrop-blur-[2px] p-4"
    >
      <motion.div
        initial={{ scale: 0.85, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 22 }}
        className="bg-cream border-4 border-ink shadow-pixel-lg p-6 text-center max-w-xs w-full"
      >
        <div className="text-5xl mb-2" aria-hidden>
          🌿
        </div>
        <h2 className="font-pixel text-[0.85rem] text-meadow-deep">{title}</h2>
        <p className="text-lg text-ink/80 mt-2">{line}</p>
        {score != null && (
          <div className="mt-4 bg-parchment border-4 border-ink py-3">
            <div className="font-pixel text-[1.1rem]">{score}</div>
            <div className="pixel-tag text-ink/60 mt-1">{scoreLabel}</div>
            {best != null && best > 0 && (
              <div className="text-base text-ink/60 mt-1">best: {best}</div>
            )}
          </div>
        )}
        <div className="mt-5 flex flex-col gap-2">
          <PixelButton onClick={onReplay}>play again</PixelButton>
          <PixelButton variant="ghost" size="sm" onClick={() => navigate("/play")}>
            back to arcade
          </PixelButton>
        </div>
      </motion.div>
    </motion.div>
  );
}
