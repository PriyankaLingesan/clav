import { useEffect, useRef, useState } from "react";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { KIND_WORDS } from "@/data/affirmations";
import { choice, rand, uid } from "@/engine/rng";

interface Bubble {
  id: string;
  x: number;
  size: number;
  dur: number;
  hue: string;
  word: string;
  emoji: string;
}
interface Floating {
  id: string;
  x: number;
  y: number;
  word: string;
}

const HUES = ["#9bd3e8", "#b3e6f2", "#cfe8f5", "#dcd0f0", "#f7c8d8"];
const EMOJI = ["💗", "🌷", "🌿", "⭐", "🫧", "🍀", "🌈"];

export default function BubbleGarden() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [floats, setFloats] = useState<Floating[]>([]);
  const poppedRef = useRef(0);
  const { recordPlay } = useSave();
  const { sfx } = useSettings();

  useEffect(() => {
    const id = setInterval(() => {
      setBubbles((cur) => {
        if (cur.length > 14) return cur;
        return [
          ...cur,
          {
            id: uid(),
            x: rand(6, 88),
            size: rand(54, 92),
            dur: rand(9, 15),
            hue: choice(HUES),
            word: choice(KIND_WORDS),
            emoji: choice(EMOJI),
          },
        ];
      });
    }, 900);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (poppedRef.current > 0) recordPlay("bubble-garden", poppedRef.current);
    };
  }, [recordPlay]);

  const remove = (id: string) =>
    setBubbles((cur) => cur.filter((b) => b.id !== id));

  const pop = (b: Bubble, e: React.PointerEvent) => {
    sfx("pop");
    poppedRef.current += 1;
    remove(b.id);
    const box = wrapRef.current?.getBoundingClientRect();
    const fid = uid();
    setFloats((cur) => [
      ...cur,
      {
        id: fid,
        x: box ? ((e.clientX - box.left) / box.width) * 100 : b.x,
        y: box ? ((e.clientY - box.top) / box.height) * 100 : 50,
        word: b.word,
      },
    ]);
    setTimeout(() => setFloats((cur) => cur.filter((f) => f.id !== fid)), 2600);
  };

  return (
    <div className="p-3">
      <div
        ref={wrapRef}
        className="relative border-4 border-ink overflow-hidden"
        style={{ height: "min(64vh, 560px)", background: "#bfe3f0", touchAction: "none" }}
      >
        {/* soft water bands at the bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-[10%] bg-sky-deep/40" />

        {bubbles.map((b) => (
          <button
            key={b.id}
            onPointerDown={(e) => pop(b, e)}
            aria-label={`Pop a bubble of kindness`}
            data-anim
            className="absolute grid place-items-center"
            style={{
              left: `${b.x}%`,
              bottom: 0,
              width: b.size,
              height: b.size,
              animation: `clav-rise ${b.dur}s linear forwards`,
            }}
            onAnimationEnd={() => remove(b.id)}
          >
            <span
              className="rounded-full grid place-items-center border-2 border-cream/70"
              style={{
                width: "100%",
                height: "100%",
                background: `radial-gradient(circle at 32% 30%, #fff8e8aa, ${b.hue}cc 60%, ${b.hue})`,
              }}
            >
              <span className="text-xl opacity-80" aria-hidden>
                {b.emoji}
              </span>
            </span>
          </button>
        ))}

        {floats.map((f) => (
          <div
            key={f.id}
            className="absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 text-center"
            style={{ left: `${f.x}%`, top: `${f.y}%`, animation: "clav-rise-fade 2.5s ease-out forwards" }}
          >
            <div className="inline-block bg-cream bg-opacity-90 border-4 border-ink px-3 py-1.5 max-w-[14rem]">
              <span className="text-lg text-ink block leading-tight">
                {f.word}
              </span>
            </div>
          </div>
        ))}

        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-cream bg-opacity-80 border-2 border-ink px-2.5 py-1">
          <span className="font-pixel text-[0.5rem] text-ink block leading-none">
            pop a little kindness 🫧
          </span>
        </div>
      </div>
      <p className="text-base text-ink/60 mt-2 text-center">
        Each bubble holds a kind word. Pop them whenever you need to hear one.
      </p>
    </div>
  );
}
