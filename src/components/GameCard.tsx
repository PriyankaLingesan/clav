import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import type { GameMeta } from "@/data/games";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";

const DIFF_STYLE: Record<string, string> = {
  easy: "bg-meadow-light border-meadow-deep",
  medium: "bg-sun border-soil",
  hard: "bg-berry text-cream border-bark",
};

export function GameCard({ game, index = 0 }: { game: GameMeta; index?: number }) {
  const { data, level } = useSave();
  const { sfx } = useSettings();
  const stats = data.games[game.id];
  const isLocked = game.requiredLevel && level < game.requiredLevel;

  if (isLocked) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.04, 0.4) }}
        className="opacity-60 cursor-not-allowed h-full"
      >
        <div className="group block bg-cream border-4 border-ink shadow-pixel h-full">
          <div className="bg-night/20 border-b-4 border-ink h-24 grid place-items-center relative overflow-hidden">
            <span className="text-3xl filter grayscale" aria-hidden>
              🔒
            </span>
            <span className="absolute top-1 right-1 font-pixel text-[0.45rem] bg-ink text-cream border-2 border-ink px-1 py-0.5">
              locked
            </span>
          </div>
          <div className="p-3">
            <h3 className="font-pixel text-[0.7rem] leading-snug text-ink/70">{game.title}</h3>
            <p className="text-[0.95rem] leading-tight text-ink/50 mt-1">{game.blurb}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="pixel-tag text-soil flex items-center gap-1.5">
                Lv {game.requiredLevel} Required
              </span>
              <span className="font-pixel text-[0.5rem] text-ink/40">
                locked
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.4) }}
      className="h-full"
    >
      <Link
        to={`/play/${game.id}`}
        onMouseEnter={() => sfx("hover")}
        onClick={() => sfx("click")}
        className="group block bg-cream border-4 border-ink shadow-pixel hover:-translate-y-1 hover:shadow-pixel-lg transition-transform duration-100 h-full"
      >
        <div className={`${game.accent} border-b-4 border-ink h-24 grid place-items-center relative overflow-hidden`}>
          <span className="text-5xl group-hover:scale-110 transition-transform duration-150 drop-shadow" aria-hidden>
            {game.emoji}
          </span>
          {stats?.plays ? (
            <span className="absolute top-1 right-1 font-pixel text-[0.45rem] bg-cream border-2 border-ink px-1 py-0.5">
              ♥ {stats.plays}
            </span>
          ) : (
            <span className="absolute top-1 right-1 font-pixel text-[0.45rem] bg-sun border-2 border-ink px-1 py-0.5">
              new
            </span>
          )}
        </div>
        <div className="p-3">
          <h3 className="font-pixel text-[0.7rem] leading-snug">{game.title}</h3>
          <p className="text-[0.95rem] leading-tight text-ink/75 mt-1">{game.blurb}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="pixel-tag text-meadow-deep flex items-center gap-1.5">
              {game.difficulty && (
                <span className={"px-1 py-0.5 border-2 text-ink " + DIFF_STYLE[game.difficulty]}>
                  {game.difficulty}
                </span>
              )}
              {game.length}
            </span>
            <span className="font-pixel text-[0.5rem] text-ink/50 group-hover:text-meadow-deep">
              play →
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
