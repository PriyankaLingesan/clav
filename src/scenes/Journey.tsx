import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { PixelButton } from "@/components/PixelButton";
import { GrowthTreeWidget } from "@/components/GrowthTreeWidget";
import { useSave, todayKey } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { computeGrowth } from "@/data/growth";
import { ACHIEVEMENTS, ACH_BY_ID } from "@/data/achievements";
import { DAILY_PROMPTS } from "@/data/affirmations";
import { choice } from "@/engine/rng";

function fmtDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  if (m < 1) return "<1m";
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const DOW = ["S", "M", "T", "W", "T", "F", "S"];

export default function Journey() {
  const { data, level, progress, addJournal, removeJournal } = useSave();
  const { sfx } = useSettings();
  const growth = computeGrowth(data);
  const [entry, setEntry] = useState("");
  const [prompt, setPrompt] = useState(() => choice(DAILY_PROMPTS));

  // weekly activity: wellness actions per day over the last 7 days
  const week = useMemo(() => {
    const days: { key: string; label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = todayKey(d);
      days.push({ key, label: DOW[d.getDay()], count: 0 });
    }
    const byKey = Object.fromEntries(days.map((d) => [d.key, d]));
    const tally = (iso: string) => {
      const k = iso.slice(0, 10);
      if (byKey[k]) byKey[k].count++;
    };
    data.mood.forEach((m) => tally(m.date));
    data.gratitude.forEach((g) => tally(g.date));
    data.journal.forEach((j) => tally(j.date));
    data.kindness.forEach((k) => tally(k.date));
    return days;
  }, [data]);
  const weekMax = Math.max(1, ...week.map((d) => d.count));

  const playSecs = data.counters.playSeconds ?? 0;
  const challenges = data.counters.challengesDone ?? 0;

  const stats = [
    { emoji: "⭐", label: "level", value: level },
    { emoji: "✨", label: "XP", value: data.xp },
    { emoji: "🔥", label: "streak", value: `${data.streak.count}d` },
    { emoji: "🎮", label: "games played", value: data.totalSessions },
    { emoji: "⏳", label: "calm time", value: fmtDuration(playSecs) },
    { emoji: "🌿", label: "gratitudes", value: data.gratitude.length },
    { emoji: "📖", label: "journal", value: data.journal.length },
    { emoji: "🌤️", label: "check-ins", value: data.mood.length },
    { emoji: "📅", label: "challenges", value: challenges },
    { emoji: "🏅", label: "badges", value: `${data.achievements.length}/${ACHIEVEMENTS.length}` },
    { emoji: "🌳", label: "tree", value: growth.stage.name },
    { emoji: "💌", label: "notes shared", value: data.kindness.length },
  ];

  const goals = [
    { emoji: "🔥", label: "Reach a 7-day streak", cur: data.streak.count, target: 7 },
    { emoji: "🌿", label: "Plant 10 gratitudes", cur: data.gratitude.length, target: 10 },
    { emoji: "📖", label: "Write 5 journal entries", cur: data.journal.length, target: 5 },
    { emoji: "🌳", label: "Grow to a Blooming tree", cur: growth.stageIndex, target: 5 },
    { emoji: "🏅", label: "Earn 10 badges", cur: data.achievements.length, target: 10 },
    { emoji: "⏳", label: "30 calm minutes", cur: Math.floor(playSecs / 60), target: 30 },
  ];

  const recentBadges = ACHIEVEMENTS.filter((a) => data.achievements.includes(a.id)).slice(-6).reverse();

  const saveEntry = () => {
    const t = entry.trim();
    if (!t) return;
    addJournal(t);
    sfx("place");
    setEntry("");
    setPrompt(choice(DAILY_PROMPTS));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-8 pb-24">
      <h1 className="font-pixel text-xl text-meadow-deep" style={{ textShadow: "2px 2px 0 #fff8e8" }}>
        your wellness journey
      </h1>
      <p className="text-xl text-ink/80 mt-2">
        Everything you do here, gathered in one quiet place. Small steps, real progress.
      </p>

      {/* stat grid */}
      <section className="mt-5 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="bg-cream border-4 border-ink shadow-pixel-sm p-3 text-center">
            <div className="text-2xl" aria-hidden>{s.emoji}</div>
            <div className="font-pixel text-[0.6rem] mt-1 break-words">{s.value}</div>
            <div className="pixel-tag text-ink/55 mt-1 leading-tight">{s.label}</div>
          </div>
        ))}
      </section>

      {/* tree + level progress */}
      <section className="mt-5 grid md:grid-cols-2 gap-4">
        <GrowthTreeWidget size={120} />
        <div className="bg-cream border-4 border-ink shadow-pixel p-4 flex flex-col justify-center">
          <div className="flex items-baseline justify-between">
            <span className="font-pixel text-[0.7rem]">Level {level}</span>
            <span className="text-base text-ink/55">{progress.into}/{progress.need} XP</span>
          </div>
          <div className="mt-2 h-5 bg-parchment border-4 border-ink overflow-hidden">
            <div className="h-full bg-meadow" style={{ width: `${Math.round(progress.pct * 100)}%` }} />
          </div>
          <p className="text-base text-ink/65 mt-2">
            {progress.need - progress.into} XP until level {level + 1}. Keep tending your days. 🌱
          </p>
        </div>
      </section>

      {/* weekly activity */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-3">this week</h2>
        <div className="bg-cream border-4 border-ink shadow-pixel p-4 flex items-end justify-between gap-2" style={{ height: 140 }}>
          {week.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <motion.div
                className="w-full bg-meadow border-2 border-meadow-deep"
                initial={{ height: 0 }}
                animate={{ height: `${(d.count / weekMax) * 100}%` }}
                transition={{ delay: i * 0.05 }}
                style={{ minHeight: d.count > 0 ? 8 : 2, opacity: d.count > 0 ? 1 : 0.3 }}
                title={`${d.count} actions`}
              />
              <span className="pixel-tag text-ink/55">{d.label}</span>
            </div>
          ))}
        </div>
        <p className="text-base text-ink/55 mt-2">Gentle actions per day — games, check-ins, gratitudes, journal & notes.</p>
      </section>

      {/* goals */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-3">wellness goals</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          {goals.map((g) => {
            const pct = Math.min(1, g.cur / g.target);
            const done = g.cur >= g.target;
            return (
              <div key={g.label} className="bg-cream border-4 border-ink p-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl" aria-hidden>{g.emoji}</span>
                  <span className="text-lg flex-1">{g.label}</span>
                  <span className="font-pixel text-[0.5rem] text-ink/60">
                    {done ? "done ✓" : `${Math.min(g.cur, g.target)}/${g.target}`}
                  </span>
                </div>
                <div className="mt-2 h-3 bg-parchment border-2 border-ink overflow-hidden">
                  <div className={"h-full " + (done ? "bg-sun" : "bg-meadow")} style={{ width: `${pct * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* journal */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-3">your journal</h2>
        <div className="bg-parchment border-4 border-ink p-3">
          <p className="text-base text-meadow-deep mb-2">
            <span className="font-pixel text-[0.5rem]">prompt:</span> {prompt}{" "}
            <button onClick={() => setPrompt(choice(DAILY_PROMPTS))} className="underline text-ink/50">shuffle</button>
          </p>
          <textarea
            value={entry}
            onChange={(e) => setEntry(e.target.value.slice(0, 1000))}
            rows={3}
            placeholder="write freely — just for you…"
            className="w-full bg-cream border-4 border-ink p-2 text-lg resize-none focus:outline-none"
            aria-label="Journal entry"
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-base text-ink/50">{entry.length}/1000 · private, on this device</span>
            <PixelButton size="sm" onClick={saveEntry} disabled={!entry.trim()}>save entry</PixelButton>
          </div>
        </div>

        {data.journal.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {data.journal.slice(0, 8).map((j) => (
              <li key={j.id} className="bg-cream border-4 border-ink p-3 flex gap-2 items-start">
                <span aria-hidden className="text-lg">📖</span>
                <div className="flex-1 min-w-0">
                  <p className="text-lg whitespace-pre-wrap">{j.text}</p>
                  <p className="text-sm text-ink/50 mt-1">{new Date(j.date).toLocaleString()}</p>
                </div>
                <button
                  onClick={() => { sfx("back"); removeJournal(j.id); }}
                  aria-label="delete entry"
                  className="text-ink/40 hover:text-berry text-lg leading-none"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lg text-ink/60 bg-cream border-4 border-ink p-4 text-center mt-3">
            No entries yet. A sentence or two is plenty. 🌱
          </p>
        )}
      </section>

      {/* milestones */}
      <section className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-pixel text-[0.7rem]">recent milestones</h2>
          <Link to="/you" className="font-pixel text-[0.5rem] text-meadow-deep underline">all badges →</Link>
        </div>
        {recentBadges.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {recentBadges.map((a) => (
              <div key={a.id} className="bg-cream border-4 border-ink p-2 flex items-center gap-2" title={ACH_BY_ID[a.id]?.desc}>
                <span className="text-xl" aria-hidden>{a.emoji}</span>
                <span className="text-base">{a.name}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-lg text-ink/60">Your first badges are just around the corner. Play something gentle. 🍃</p>
        )}
      </section>
    </div>
  );
}
