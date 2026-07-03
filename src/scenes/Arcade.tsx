import { useState } from "react";
import { Link } from "react-router-dom";
import { GameCard } from "@/components/GameCard";
import { GAMES, MOOD_EMOJI, MOOD_LABELS, type Mood } from "@/data/games";
import { useSettings } from "@/context/SettingsContext";

type Filter = "all" | "calmest" | Mood;

const MOODS: Mood[] = [
  "stressed",
  "anxious",
  "overwhelmed",
  "exhausted",
  "restless",
  "unfocused",
  "low",
];

export default function Arcade() {
  const [filter, setFilter] = useState<Filter>("all");
  const { sfx } = useSettings();

  let games = [...GAMES];
  if (filter === "calmest") games.sort((a, b) => b.calm - a.calm);
  else if (filter !== "all") games = games.filter((g) => g.moods.includes(filter));

  const chip = (key: Filter, label: string, emoji?: string) => (
    <button
      key={key}
      onClick={() => {
        sfx("click");
        setFilter(key);
      }}
      onMouseEnter={() => sfx("hover")}
      aria-pressed={filter === key}
      className={[
        "font-pixel text-[0.5rem] px-2.5 py-2 border-4 flex items-center gap-1.5",
        filter === key
          ? "bg-meadow text-cream border-meadow-deep"
          : "bg-cream border-ink hover:-translate-y-0.5 transition-transform",
      ].join(" ")}
    >
      {emoji && <span aria-hidden>{emoji}</span>}
      {label}
    </button>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 pt-8 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h1 className="font-pixel text-xl text-meadow-deep" style={{ textShadow: "2px 2px 0 #fff8e8" }}>
            the arcade
          </h1>
          <p className="text-xl text-ink/80 mt-2">
            Pick anything that looks soothing. They're all short and kind.
          </p>
        </div>
        <Link to="/vibe" className="shrink-0">
          <button
            onMouseEnter={() => sfx("hover")}
            onClick={() => sfx("click")}
            className="font-pixel text-[0.55rem] px-3 py-2.5 border-4 bg-sun border-soil shadow-pixel-sm hover:-translate-y-0.5 transition-transform"
          >
            Check Your Vibe ✨
          </button>
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 bg-cream/90 border-4 border-ink p-3 shadow-pixel">
        {chip("all", "everything")}
        {chip("calmest", "calmest first", "🍃")}
        {MOODS.map((m) => chip(m, MOOD_LABELS[m], MOOD_EMOJI[m]))}
      </div>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {games.map((g, i) => (
          <GameCard key={g.id} game={g} index={i} />
        ))}
      </div>
      {games.length === 0 && (
        <p className="text-center text-xl text-ink/70 mt-10">
          No matches — try another mood. 🌱
        </p>
      )}
    </div>
  );
}
