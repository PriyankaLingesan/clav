import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";

/** Achievement / level-up toasts. Lives once near the app root. */
export function Toasts() {
  const { toasts, dismissToast } = useSave();
  const { sfx } = useSettings();
  const announced = useRef<Set<string>>(new Set());

  useEffect(() => {
    toasts.forEach((t) => {
      if (!announced.current.has(t.id)) {
        announced.current.add(t.id);
        sfx(t.kind === "level" ? "achievement" : "achievement");
      }
    });
  }, [toasts, sfx]);

  return (
    <div
      className="fixed top-3 right-3 z-[80] flex flex-col gap-2 w-[min(20rem,90vw)]"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            layout
            initial={{ x: 80, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            onClick={() => dismissToast(t.id)}
            className="text-left bg-cream border-4 border-ink shadow-pixel p-3 flex items-center gap-3"
          >
            <span className="text-2xl shrink-0" aria-hidden>
              {t.emoji}
            </span>
            <span className="min-w-0">
              <span className="font-pixel text-[0.6rem] block text-meadow-deep">
                {t.kind === "achievement" ? "Achievement!" : t.kind === "level" ? "Level up!" : ""}
              </span>
              <span className="font-pixel text-[0.7rem] block truncate">{t.title}</span>
              <span className="text-base leading-tight block text-ink/80">{t.desc}</span>
            </span>
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
