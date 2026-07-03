import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { CommunityGarden } from "@/components/CommunityGarden";

const TAG_EMOJI: Record<string, string> = {
  calm: "🌿",
  joy: "🌻",
  hope: "🌅",
  love: "💚",
};

export default function Garden() {
  const { data, removeGratitude } = useSave();
  const { sfx } = useSettings();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.gratitude.filter(
      (g) => (tag === "all" || g.tag === tag) && (!q || g.text.toLowerCase().includes(q))
    );
  }, [data.gratitude, query, tag]);

  return (
    <div className="max-w-5xl mx-auto px-4 pt-8 pb-24">
      <h1 className="font-pixel text-xl text-meadow-deep" style={{ textShadow: "2px 2px 0 #fff8e8" }}>
        your garden
      </h1>

      {/* summary */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { k: "🌳", v: data.gratitude.length, l: "gratitudes" },
          { k: "🔥", v: data.streak.count, l: "day streak" },
          { k: "💌", v: data.kindness.length, l: "notes shared" },
        ].map((s) => (
          <div key={s.l} className="bg-cream border-4 border-ink shadow-pixel p-3 text-center">
            <div className="text-2xl" aria-hidden>{s.k}</div>
            <div className="font-pixel text-[0.9rem] mt-1">{s.v}</div>
            <div className="pixel-tag text-ink/60 mt-1">{s.l}</div>
          </div>
        ))}
      </div>

      {/* gratitude archive */}
      <section className="mt-8" aria-labelledby="arch">
        <div className="flex items-center justify-between mb-3">
          <h2 id="arch" className="font-pixel text-[0.8rem]">gratitude archive</h2>
          <Link to="/play/gratitude-forest" className="font-pixel text-[0.5rem] text-meadow-deep underline">
            plant more →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search your memories…"
            className="flex-1 min-w-[12rem] bg-cream border-4 border-ink px-3 py-2 text-lg focus:outline-none"
          />
          {["all", "calm", "joy", "hope", "love"].map((t) => (
            <button
              key={t}
              onClick={() => setTag(t)}
              aria-pressed={tag === t}
              className={
                "font-pixel text-[0.5rem] px-2.5 py-2 border-4 " +
                (tag === t ? "bg-meadow text-cream border-meadow-deep" : "bg-cream border-ink")
              }
            >
              {t === "all" ? "all" : `${TAG_EMOJI[t]} ${t}`}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-lg text-ink/60 bg-cream border-4 border-ink p-4 text-center">
            {data.gratitude.length === 0
              ? "No gratitudes yet — the Gratitude Forest is a lovely place to start. 🌱"
              : "No memories match that search."}
          </p>
        ) : (
          <ul className="grid sm:grid-cols-2 gap-2">
            {filtered.map((g) => (
              <motion.li
                key={g.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-cream border-4 border-ink p-3 flex gap-2 items-start"
              >
                <span aria-hidden className="text-xl">{TAG_EMOJI[g.tag] ?? "🌿"}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-lg">{g.text}</p>
                  <p className="text-sm text-ink/50 mt-1">
                    {new Date(g.date).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => {
                    sfx("back");
                    removeGratitude(g.id);
                  }}
                  aria-label="remove this gratitude"
                  className="text-ink/40 hover:text-berry text-lg leading-none"
                >
                  ✕
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </section>

      {/* anonymous community garden */}
      <section className="mt-10" aria-labelledby="wall">
        <h2 id="wall" className="font-pixel text-[0.8rem] mb-1">the anonymous garden</h2>
        <p className="text-lg text-ink/70 mb-3">
          A shared, anonymous space for gratitude and encouragement. No names, no likes,
          no followers — just kind words and gentle reactions. Be soft with each other. 🌷
        </p>
        <CommunityGarden />
      </section>
    </div>
  );
}
