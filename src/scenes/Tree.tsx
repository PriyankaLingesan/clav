import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { PixelTree } from "@/components/PixelTree";
import { TREE_STYLE_STORAGE } from "@/components/GrowthTreeWidget";
import { computeGrowth, TREE_STYLES, STAGES } from "@/data/growth";
import { load, save } from "@/engine/storage";

const UNLOCK_INFO: { key: keyof ReturnType<typeof computeGrowth>["unlocked"]; emoji: string; name: string; stage: number }[] = [
  { key: "leaves", emoji: "🍃", name: "Leaves", stage: 2 },
  { key: "flowers", emoji: "🌸", name: "Flowers", stage: 4 },
  { key: "butterflies", emoji: "🦋", name: "Butterflies", stage: 5 },
  { key: "birds", emoji: "🐦", name: "Birds", stage: 6 },
  { key: "fruits", emoji: "🍎", name: "Fruit", stage: 6 },
  { key: "decorations", emoji: "✨", name: "Decorations", stage: 7 },
];

export default function Tree() {
  const { data } = useSave();
  const { sfx } = useSettings();
  const growth = computeGrowth(data);
  const [styleId, setStyleId] = useState<string>(() => load<string>(TREE_STYLE_STORAGE, "oak"));

  const activeStyle =
    TREE_STYLES.find((s) => s.id === styleId && growth.stageIndex >= s.minStage) ?? TREE_STYLES[0];

  const pickStyle = (id: string) => {
    sfx("place");
    setStyleId(id);
    save(TREE_STYLE_STORAGE, id);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-8 pb-24">
      <h1 className="font-pixel text-xl text-meadow-deep" style={{ textShadow: "2px 2px 0 #fff8e8" }}>
        your growth tree
      </h1>
      <p className="text-xl text-ink/80 mt-2">
        Every gentle thing you do — a game, a breath, a gratitude — helps it grow.
      </p>

      {/* the tree */}
      <div className="mt-5 border-4 border-ink shadow-pixel-lg overflow-hidden">
        <div className="grid place-items-center py-6" style={{ background: "#bfe3f0" }}>
          <motion.div
            key={growth.stageIndex}
            initial={{ scale: 0.94, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
          >
            <PixelTree
              stageIndex={growth.stageIndex}
              style={activeStyle}
              unlocked={growth.unlocked}
              size={240}
            />
          </motion.div>
        </div>

        <div className="p-5 bg-cream border-t-4 border-ink">
          <div className="flex items-baseline justify-between flex-wrap gap-2">
            <h2 className="font-pixel text-[0.9rem] text-meadow-deep">{growth.stage.name}</h2>
            <span className="font-pixel text-[0.55rem] text-ink/60">{growth.score} growth pts</span>
          </div>
          <p className="text-lg text-ink/75 mt-1">{growth.stage.blurb}</p>

          <div className="mt-3 h-5 bg-parchment border-4 border-ink overflow-hidden">
            <motion.div
              className="h-full bg-meadow"
              initial={{ width: 0 }}
              animate={{ width: `${Math.round(growth.progressToNext * 100)}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <p className="text-base text-ink/65 mt-1">
            {growth.next
              ? `${growth.pointsToNext} more pts to become a ${growth.next.name}`
              : "Fully grown — a magnificent old soul. Thank you for tending it. 🌳"}
          </p>
        </div>
      </div>

      {/* what helps it grow */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-3">what helps it grow</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {growth.contributions.map((c) => (
            <div key={c.key} className="bg-cream border-4 border-ink p-3 text-center">
              <div className="text-2xl" aria-hidden>{c.emoji}</div>
              <div className="font-pixel text-[0.6rem] mt-1">+{c.points}</div>
              <div className="pixel-tag text-ink/60 mt-1 leading-tight">{c.label}</div>
            </div>
          ))}
        </div>
        <p className="text-base text-ink/60 mt-2">
          Tip: <Link to="/companion" className="text-meadow-deep underline">talk to Sprout</Link>,{" "}
          <Link to="/garden" className="text-meadow-deep underline">plant a gratitude</Link>, or{" "}
          <Link to="/play" className="text-meadow-deep underline">play a game</Link> to grow faster.
        </p>
      </section>

      {/* unlocks */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-3">what's blossomed</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {UNLOCK_INFO.map((u) => {
            const have = growth.unlocked[u.key];
            return (
              <div
                key={u.key}
                className={"border-4 p-2 text-center " + (have ? "bg-cream border-ink" : "bg-parchment/60 border-ink/30")}
                title={have ? `${u.name} unlocked` : `Unlocks at ${STAGES[u.stage].name}`}
              >
                <div className={"text-2xl " + (have ? "" : "grayscale opacity-40")} aria-hidden>{u.emoji}</div>
                <div className="pixel-tag mt-1 leading-tight">{have ? u.name : `Lv ${u.stage}`}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* tree styles */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-3">tree styles</h2>
        <div className="flex flex-wrap gap-3">
          {TREE_STYLES.map((s) => {
            const unlocked = growth.stageIndex >= s.minStage;
            const active = activeStyle.id === s.id;
            return (
              <button
                key={s.id}
                disabled={!unlocked}
                onClick={() => pickStyle(s.id)}
                aria-pressed={active}
                className={[
                  "border-4 p-2 flex flex-col items-center gap-1 w-24",
                  active ? "bg-sun border-soil" : unlocked ? "bg-cream border-ink hover:-translate-y-0.5 transition-transform" : "bg-parchment/60 border-ink/30",
                ].join(" ")}
              >
                <div style={{ lineHeight: 0, filter: unlocked ? undefined : "grayscale(1)", opacity: unlocked ? 1 : 0.4 }}>
                  <PixelTree
                    stageIndex={Math.max(3, growth.stageIndex)}
                    style={s}
                    unlocked={{ leaves: true, flowers: true, butterflies: false, birds: false, fruits: false, decorations: false }}
                    size={64}
                    still
                  />
                </div>
                <span className="font-pixel text-[0.45rem]">{unlocked ? s.name : `Lv ${s.minStage}`}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
