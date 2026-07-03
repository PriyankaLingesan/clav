import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { ParticleCanvas, type ParticleHandle } from "@/components/ParticleCanvas";
import { PixelButton } from "@/components/PixelButton";
import { Tree } from "@/components/sprites";
import { PALETTES } from "@/engine/particles";
import type { GratitudeEntry } from "@/context/SaveContext";

const TAGS: { id: GratitudeEntry["tag"]; label: string; emoji: string }[] = [
  { id: "calm", label: "calm", emoji: "🌿" },
  { id: "joy", label: "joy", emoji: "🌻" },
  { id: "hope", label: "hope", emoji: "🌅" },
  { id: "love", label: "love", emoji: "💚" },
];

export default function GratitudeForest() {
  const { data, addGratitude } = useSave();
  const { sfx } = useSettings();
  const [text, setText] = useState("");
  const [tag, setTag] = useState<GratitudeEntry["tag"]>("calm");
  const [planting, setPlanting] = useState(false);
  const fxRef = useRef<ParticleHandle>(null);
  const fieldRef = useRef<HTMLDivElement>(null);

  const entries = data.gratitude;
  const visibleTrees = Math.min(entries.length, 30);

  const plant = () => {
    const t = text.trim();
    if (!t || planting) return;
    setPlanting(true);
    sfx("sparkle");
    // fairy flies, then plant lands
    setTimeout(() => {
      addGratitude(t, tag);
      sfx("chime");
      const box = fieldRef.current?.getBoundingClientRect();
      if (box && fxRef.current) {
        fxRef.current.burst(box.width / 2, box.height * 0.7, PALETTES.confetti, {
          count: 40,
          speed: 5,
          size: 5,
          life: 60,
          spread: Math.PI * 2,
        });
      }
      setText("");
      setPlanting(false);
    }, 1100);
  };

  return (
    <div className="p-3">
      {/* the forest */}
      <div
        ref={fieldRef}
        className="relative border-4 border-ink overflow-hidden"
        style={{ background: "#bfe3f0", minHeight: 220 }}
      >
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-meadow" />
        <div className="absolute bottom-9 left-0 right-0 h-1 bg-meadow-light" />
        <ParticleCanvas ref={fxRef} />

        {/* fairy */}
        <AnimatePresence>
          {planting && (
            <motion.div
              initial={{ x: "-10%", y: 20, opacity: 0 }}
              animate={{ x: "50%", y: -10, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1, ease: "easeInOut" }}
              className="absolute top-6 text-3xl z-20"
              aria-hidden
            >
              🧚
            </motion.div>
          )}
        </AnimatePresence>

        {/* trees grown from gratitude */}
        <div className="absolute bottom-7 left-0 right-0 flex items-end justify-center gap-1 flex-wrap px-2">
          {entries.length === 0 ? (
            <p className="text-lg text-ink/60 mb-4">
              your forest is empty soil for now — plant your first gratitude 🌱
            </p>
          ) : (
            Array.from({ length: visibleTrees }).map((_, i) => (
              <motion.div
                key={i}
                initial={i === 0 ? { scale: 0 } : false}
                animate={{ scale: 1 }}
                data-anim
                style={{
                  transformOrigin: "bottom",
                  animation: `clav-grass ${4 + (i % 4)}s ease-in-out ${(i % 5) * 0.3}s infinite`,
                }}
              >
                <Tree size={38 + ((i * 7) % 22)} />
              </motion.div>
            ))
          )}
          {entries.length > 30 && (
            <span className="font-pixel text-[0.5rem] self-center ml-1">+{entries.length - 30}</span>
          )}
        </div>

        <div className="absolute top-2 right-2 font-pixel text-[0.5rem] bg-cream border-2 border-ink px-2 py-1">
          🌳 {entries.length} grown
        </div>
      </div>

      {/* compose */}
      <div className="mt-3 bg-parchment border-4 border-ink p-3">
        <label htmlFor="grat" className="font-pixel text-[0.6rem] block mb-2">
          what's one small thing you're grateful for?
        </label>
        <textarea
          id="grat"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 160))}
          rows={2}
          placeholder="the first sip of tea this morning…"
          className="w-full bg-cream border-4 border-ink p-2 text-lg resize-none focus:outline-none"
        />
        <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
          <div className="flex gap-1.5">
            {TAGS.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  sfx("hover");
                  setTag(t.id);
                }}
                aria-pressed={tag === t.id}
                className={
                  "font-pixel text-[0.5rem] px-2 py-1.5 border-4 flex items-center gap-1 " +
                  (tag === t.id ? "bg-meadow text-cream border-meadow-deep" : "bg-cream border-ink")
                }
              >
                <span aria-hidden>{t.emoji}</span>
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-base text-ink/50">{text.length}/160</span>
            <PixelButton onClick={plant} disabled={!text.trim() || planting}>
              {planting ? "planting…" : "plant it 🌱"}
            </PixelButton>
          </div>
        </div>
      </div>

      {/* recent */}
      {entries.length > 0 && (
        <div className="mt-3">
          <div className="flex items-center justify-between">
            <h3 className="font-pixel text-[0.6rem]">recently planted</h3>
            <span className="text-base text-ink/60">
              🔥 {data.streak.count}-day streak
            </span>
          </div>
          <ul className="mt-2 space-y-1.5">
            {entries.slice(0, 4).map((g) => (
              <li key={g.id} className="bg-cream border-4 border-ink px-3 py-2 text-lg flex gap-2">
                <span aria-hidden>{TAGS.find((t) => t.id === g.tag)?.emoji ?? "🌿"}</span>
                <span className="flex-1">{g.text}</span>
              </li>
            ))}
          </ul>
          <p className="text-base text-ink/55 mt-2">
            See them all (and search) in <span className="font-pixel text-[0.5rem]">Garden →</span>
          </p>
        </div>
      )}
    </div>
  );
}
