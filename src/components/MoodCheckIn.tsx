import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GameCard } from "./GameCard";
import { PixelButton } from "./PixelButton";
import { MOOD_EMOJI, MOOD_LABELS, type Mood } from "@/data/games";
import { recommendForMood } from "@/data/recommendations";
import { useSave, todayKey } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { useCompanion } from "@/context/CompanionContext";

const MOODS: Mood[] = [
  "stressed",
  "anxious",
  "overwhelmed",
  "exhausted",
  "restless",
  "unfocused",
  "low",
];

/**
 * The heart of the mood workflow: a gentle, non-intrusive check-in that, once a
 * mood is chosen, surfaces tailored suggestions across games, breathing, Sprout,
 * and reflection — tying mood into the whole experience.
 */
export function MoodCheckIn() {
  const { data, logMood } = useSave();
  const { sfx } = useSettings();
  const { send } = useCompanion();
  const navigate = useNavigate();
  const [mood, setMood] = useState<Mood | null>(null);

  const checkedInToday = data.mood.some((m) => m.date.slice(0, 10) === todayKey());
  const rec = mood ? recommendForMood(mood) : null;

  const choose = (m: Mood) => {
    if (m !== mood) logMood(m);
    setMood(m);
  };

  const talkToSprout = (text: string) => {
    sfx("click");
    void send(text);
    navigate("/companion");
  };

  return (
    <div className="bg-cream/95 border-4 border-ink shadow-pixel-lg p-5 sm:p-7">
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <h2 className="font-pixel text-[0.85rem] text-center">how are you feeling right now?</h2>
        {checkedInToday && (
          <span className="pixel-tag text-meadow-deep bg-meadow-light/60 border-2 border-meadow-deep px-2 py-0.5">
            checked in today ✓
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        {MOODS.map((m) => (
          <button
            key={m}
            onClick={() => choose(m)}
            onMouseEnter={() => sfx("hover")}
            aria-pressed={mood === m}
            className={[
              "font-pixel text-[0.55rem] px-3 py-2.5 border-4 flex items-center gap-2 transition-transform active:translate-y-0.5",
              mood === m
                ? "bg-meadow text-cream border-meadow-deep shadow-pixel-sm"
                : "bg-parchment border-ink hover:-translate-y-0.5",
            ].join(" ")}
          >
            <span aria-hidden className="text-base">{MOOD_EMOJI[m]}</span>
            {MOOD_LABELS[m]}
          </button>
        ))}
      </div>

      {rec && (
        <motion.div
          key={rec.mood}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-7"
        >
          <p className="text-center text-xl text-ink/80 mb-4">{rec.intro}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {rec.games.map((g, i) => (
              <GameCard key={g.id} game={g} index={i} />
            ))}
          </div>

          {/* gentle cross-feature actions */}
          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            {rec.breathe && (
              <Link
                to="/play/breathing-garden"
                onClick={() => sfx("click")}
                className="bg-sky border-4 border-ink shadow-pixel-sm p-3 flex items-center gap-3 hover:-translate-y-0.5 transition-transform"
              >
                <span className="text-3xl" aria-hidden>🌬️</span>
                <span>
                  <span className="font-pixel text-[0.6rem] block">Take a breath</span>
                  <span className="text-base text-ink/75">A minute in the Breathing Garden.</span>
                </span>
              </Link>
            )}

            <button
              onClick={() => talkToSprout(rec.companionOpener)}
              className="text-left bg-meadow-light border-4 border-ink shadow-pixel-sm p-3 flex items-center gap-3 hover:-translate-y-0.5 transition-transform"
            >
              <span className="text-3xl" aria-hidden>🌱</span>
              <span>
                <span className="font-pixel text-[0.6rem] block">Talk to Sprout</span>
                <span className="text-base text-ink/75">"{rec.companionOpener}"</span>
              </span>
            </button>
          </div>

          {/* reflection prompt */}
          <div className="mt-3 bg-parchment border-4 border-ink p-3 flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="flex-1 text-lg">
              <span className="font-pixel text-[0.5rem] text-meadow-deep block mb-1">a gentle reflection</span>
              {rec.reflectPrompt}
            </p>
            <div className="flex gap-2">
              <PixelButton size="sm" variant="ghost" onClick={() => talkToSprout(rec.reflectPrompt)}>
                reflect with Sprout
              </PixelButton>
              <Link to="/garden" onClick={() => sfx("click")}>
                <PixelButton size="sm" variant="secondary">plant a gratitude</PixelButton>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
