import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { SessionEnd } from "@/components/SessionEnd";
import { playNote, PENTATONIC } from "@/engine/audio";

const FACES = ["☁️", "⛅", "🌧️", "🌈", "🌙", "⭐", "🌤️", "❄️"];

interface Card {
  id: number;
  face: string;
  flipped: boolean;
  matched: boolean;
}

function makeDeck(pairs: number): Card[] {
  const chosen = FACES.slice(0, pairs);
  const deck = [...chosen, ...chosen].map((face, id) => ({
    id,
    face,
    flipped: false,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.map((c, id) => ({ ...c, id }));
}

const PAIRS = 6;

export default function MemoryClouds() {
  const [deck, setDeck] = useState<Card[]>(() => makeDeck(PAIRS));
  const [moves, setMoves] = useState(0);
  const [ended, setEnded] = useState(false);
  const first = useRef<number | null>(null);
  const lock = useRef(false);
  const recorded = useRef(false);

  const { recordPlay } = useSave();
  const { sfx, muted } = useSettings();

  const matchedCount = deck.filter((c) => c.matched).length / 2;

  useEffect(() => {
    if (matchedCount === PAIRS && !ended) {
      setEnded(true);
      if (!recorded.current) {
        recorded.current = true;
        // fewer moves => higher score, floored kindly
        recordPlay("memory-clouds", Math.max(20, 120 - moves * 4));
      }
    }
  }, [matchedCount, ended, moves, recordPlay]);

  const reset = () => {
    setDeck(makeDeck(PAIRS));
    setMoves(0);
    setEnded(false);
    first.current = null;
    lock.current = false;
    recorded.current = false;
  };

  const flip = (idx: number) => {
    if (lock.current) return;
    const card = deck[idx];
    if (card.flipped || card.matched) return;

    if (!muted) playNote(PENTATONIC[idx % PENTATONIC.length], 0.6);
    const next = deck.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setDeck(next);

    if (first.current === null) {
      first.current = idx;
      return;
    }

    const a = first.current;
    first.current = null;
    setMoves((m) => m + 1);

    if (next[a].face === next[idx].face) {
      sfx("chime");
      setTimeout(() => {
        setDeck((d) => d.map((c, i) => (i === a || i === idx ? { ...c, matched: true } : c)));
      }, 280);
    } else {
      lock.current = true;
      setTimeout(() => {
        setDeck((d) => d.map((c, i) => (i === a || i === idx ? { ...c, flipped: false } : c)));
        lock.current = false;
      }, 800);
    }
  };

  return (
    <div className="p-3">
      <div className="flex items-center justify-between mb-3 font-pixel text-[0.6rem]">
        <span className="bg-parchment border-4 border-ink px-2 py-1">
          {matchedCount}/{PAIRS} pairs
        </span>
        <span className="text-ink/60 text-base">no timer — match at your pace</span>
        <span className="bg-parchment border-4 border-ink px-2 py-1">moves {moves}</span>
      </div>

      <div className="relative border-4 border-ink p-3 sm:p-5" style={{ background: "#bfe3f0" }}>
        <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-md mx-auto">
          {deck.map((c, i) => (
            <button
              key={c.id}
              onClick={() => flip(i)}
              onMouseEnter={() => sfx("hover")}
              aria-label={c.flipped || c.matched ? `cloud ${c.face}` : "face-down cloud"}
              className="relative aspect-square"
              style={{ perspective: 600 }}
            >
              <motion.div
                className="absolute inset-0"
                animate={{ rotateY: c.flipped || c.matched ? 180 : 0 }}
                transition={{ duration: 0.35 }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* back */}
                <span
                  className="absolute inset-0 grid place-items-center border-4 border-ink bg-sky-deep"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <span className="text-2xl opacity-60" aria-hidden>
                    ☁
                  </span>
                </span>
                {/* front */}
                <span
                  className={
                    "absolute inset-0 grid place-items-center border-4 border-ink text-3xl sm:text-4xl " +
                    (c.matched ? "bg-sun" : "bg-cream")
                  }
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                  aria-hidden
                >
                  {c.face}
                </span>
              </motion.div>
            </button>
          ))}
        </div>

        {ended && <SessionEnd title="all matched, softly" score={moves} scoreLabel="moves" onReplay={reset} />}
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        Find the matching cloud pairs. Each flip plays a note that always fits.
      </p>
    </div>
  );
}
