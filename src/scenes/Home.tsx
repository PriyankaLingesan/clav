import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PixelButton } from "@/components/PixelButton";
import { GameCard } from "@/components/GameCard";
import { GrowthTreeWidget } from "@/components/GrowthTreeWidget";
import { MoodCheckIn } from "@/components/MoodCheckIn";
import { GAMES } from "@/data/games";
import { DAILY_PROMPTS, pickEncouragement } from "@/data/affirmations";
import { dailySeed } from "@/engine/rng";
import { useSave, todayKey } from "@/context/SaveContext";

export default function Home() {
  const { data, level } = useSave();
  const encouragement = useMemo(pickEncouragement, []);

  const seed = dailySeed();
  let dailyGame = GAMES[seed % GAMES.length];
  if (dailyGame.requiredLevel && level < dailyGame.requiredLevel) {
    const unlocked = GAMES.filter((g) => !g.requiredLevel || level >= g.requiredLevel);
    dailyGame = unlocked[seed % unlocked.length] || GAMES[0];
  }
  const dailyPrompt = DAILY_PROMPTS[seed % DAILY_PROMPTS.length];
  const dailyDone = data.daily.day === todayKey();

  return (
    <div className="max-w-6xl mx-auto px-4 pb-24">
      {/* Hero */}
      <section className="pt-10 sm:pt-16 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-pixel text-2xl sm:text-4xl text-meadow-deep leading-tight"
          style={{ textShadow: "3px 3px 0 #fff8e8, 6px 6px 0 rgba(58,46,42,0.2)" }}
        >
          a little place
          <br />
          to feel better
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-5 text-xl sm:text-2xl text-ink/85 max-w-xl mx-auto"
        >
          {encouragement} Play a tiny calming game for a minute — no scores to chase,
          no accounts, no rush.
        </motion.p>
      </section>

      {/* Optional Vibe Checker entrance */}
      <section className="mt-10 bg-cream/90 border-4 border-ink shadow-pixel p-5 text-center" aria-label="Vibe checker banner">
        <h2 className="font-pixel text-[0.8rem] text-meadow-deep mb-2">not sure how you feel today?</h2>
        <p className="text-lg text-ink/75 mb-4">
          Try our cozy, game-like vibe checker to customize your experience and get tailored recommendations.
        </p>
        <Link to="/vibe">
          <PixelButton variant="secondary" size="sm">
            Check Your Vibe ✨
          </PixelButton>
        </Link>
      </section>

      {/* Mood check-in (drives recommendations across the app) */}
      <section className="mt-8" aria-label="Mood check-in">
        <MoodCheckIn />
      </section>

      {/* Companion + Daily, side by side */}
      <section className="mt-8 grid md:grid-cols-2 gap-4">
        <Link
          to="/companion"
          className="group bg-meadow-light border-4 border-ink shadow-pixel-lg p-5 flex items-center gap-4 hover:-translate-y-1 transition-transform"
        >
          <div className="text-5xl animate-bob shrink-0" aria-hidden>🌱</div>
          <div>
            <h2 className="font-pixel text-[0.8rem]">Talk to Sprout</h2>
            <p className="text-lg mt-1 text-ink/80">
              Your gentle companion. Vent, ask for a game, or just say hi.
            </p>
            <span className="font-pixel text-[0.5rem] text-meadow-deep group-hover:underline">
              open chat →
            </span>
          </div>
        </Link>

        <div className="bg-sun border-4 border-ink shadow-pixel-lg p-5 flex items-center gap-4">
          <div className="text-5xl text-center shrink-0" aria-hidden>
            {dailyDone ? "🌟" : "📅"}
          </div>
          <div className="flex-1">
            <h2 className="font-pixel text-[0.8rem]">Daily Calm Challenge</h2>
            <p className="text-lg mt-1 text-ink/80">
              {dailyDone
                ? "Done for today — lovely. Come back tomorrow."
                : `Play ${dailyGame.title}, then reflect: "${dailyPrompt}"`}
            </p>
            <Link to={`/play/${dailyGame.id}`} className="inline-block mt-2">
              <PixelButton variant="secondary" size="sm">
                {dailyDone ? "play again" : "start today"}
              </PixelButton>
            </Link>
          </div>
        </div>
      </section>

      {/* Growth tree */}
      <section className="mt-8">
        <GrowthTreeWidget size={120} />
      </section>

      {/* All games */}
      <section className="mt-10" aria-labelledby="all-h">
        <div className="flex items-end justify-between mb-4">
          <h2 id="all-h" className="font-pixel text-[0.85rem] text-ink">
            all the games
          </h2>
          <Link to="/play" className="font-pixel text-[0.55rem] text-meadow-deep underline">
            open the arcade →
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {GAMES.map((g, i) => (
            <GameCard key={g.id} game={g} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
