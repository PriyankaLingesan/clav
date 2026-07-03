import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useCompanion } from "@/context/CompanionContext";
import { useSettings } from "@/context/SettingsContext";
import { useSave } from "@/context/SaveContext";
import { GAMES } from "@/data/games";
import { features } from "@/config/features";

const QUICK_PROMPTS = [
  "I feel anxious",
  "Suggest a game for me",
  "Help me breathe",
  "I just want to vent",
  "How am I doing?",
];

export default function Companion() {
  const { messages, status, send, clear } = useCompanion();
  const { sfx } = useSettings();
  const { data } = useSave();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const modeLabel = useMemo(() => {
    const hasKey = !!import.meta.env.VITE_GEMINI_API_KEY;
    if (hasKey || features.aiLive) return "connected";
    return "offline companion";
  }, []);

  const submit = (text: string) => {
    const t = text.trim();
    if (!t || status === "thinking") return;
    sfx("click");
    setDraft("");
    void send(t);
  };

  return (
    <div className="max-w-2xl mx-auto px-3 pt-6 pb-28">
      {/* header */}
      <div className="bg-cream border-4 border-ink shadow-pixel p-4 flex items-center gap-3">
        <div className="w-12 h-12 grid place-items-center bg-meadow-light border-4 border-ink text-2xl animate-bob" aria-hidden>
          🌱
        </div>
        <div className="flex-1">
          <h1 className="font-pixel text-[0.85rem] text-meadow-deep">Sprout</h1>
          <p className="text-base text-ink/60 -mt-0.5">your gentle companion · {modeLabel}</p>
        </div>
        <button
          onClick={() => {
            sfx("back");
            clear();
          }}
          className="font-pixel text-[0.5rem] px-2.5 py-2 border-4 bg-parchment border-ink"
          aria-label="Start a fresh conversation"
        >
          new chat
        </button>
      </div>

      {/* conversation */}
      <div
        ref={scrollRef}
        className="mt-3 bg-cream/95 border-4 border-ink shadow-pixel-lg p-3 h-[52vh] min-h-[320px] overflow-y-auto"
        role="log"
        aria-live="polite"
        aria-label="Conversation with Sprout"
      >
        <div className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {messages.map((m) => {
              const recMatch = m.content.match(/\[RECOMMEND:\s*([^\]]+)\]/);
              let cleanContent = m.content;
              let recommendedIds: string[] = [];
              if (recMatch) {
                cleanContent = m.content.replace(recMatch[0], "").trim();
                recommendedIds = recMatch[1]
                  .split(",")
                  .map((id) => id.trim())
                  .filter((id) => GAMES.some((g) => g.id === id));
              }

              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={"flex items-end gap-2 " + (m.role === "user" ? "flex-row-reverse" : "")}
                >
                  <div
                    className={
                      "w-8 h-8 shrink-0 grid place-items-center border-4 border-ink text-lg " +
                      (m.role === "user" ? "bg-sun" : "bg-meadow-light")
                    }
                    aria-hidden
                  >
                    {m.role === "user" ? data.avatar : "🌱"}
                  </div>
                  <div
                    className={
                      "max-w-[78%] border-4 border-ink px-3 py-2 text-lg leading-snug " +
                      (m.role === "user" ? "bg-sun text-ink" : "bg-parchment text-ink")
                    }
                  >
                    <div>{cleanContent}</div>

                    {recommendedIds.length > 0 && (
                      <div className="mt-3 pt-2 border-t-2 border-ink/20 flex flex-wrap gap-2">
                        {recommendedIds.map((id) => {
                          const game = GAMES.find((g) => g.id === id);
                          if (!game) return null;
                          return (
                            <Link key={id} to={`/play/${id}`}>
                              <button
                                onMouseEnter={() => sfx("hover")}
                                onClick={() => sfx("click")}
                                className="font-pixel text-[0.45rem] px-2.5 py-1.5 border-4 bg-sun text-ink border-soil hover:-translate-y-0.5 active:translate-y-0 shadow-pixel-sm"
                              >
                                Play {game.title} {game.emoji}
                              </button>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {status === "thinking" && (
            <div className="flex items-end gap-2">
              <div className="w-8 h-8 shrink-0 grid place-items-center border-4 border-ink bg-meadow-light text-lg" aria-hidden>
                🌱
              </div>
              <div className="border-4 border-ink bg-parchment px-3 py-3 flex gap-1.5" aria-label="Sprout is typing">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-2 h-2 bg-meadow"
                    style={{ animation: `clav-twinkle 1s ease-in-out ${i * 0.2}s infinite` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* quick prompts */}
      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => submit(q)}
            onMouseEnter={() => sfx("hover")}
            disabled={status === "thinking"}
            className="font-pixel text-[0.5rem] px-2.5 py-2 border-4 bg-cream border-ink hover:-translate-y-0.5 transition-transform disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(draft);
        }}
        className="mt-3 flex items-end gap-2"
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value.slice(0, 800))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit(draft);
            }
          }}
          rows={1}
          placeholder="talk to Sprout…"
          className="flex-1 bg-cream border-4 border-ink px-3 py-2.5 text-lg resize-none focus:outline-none"
          aria-label="Message Sprout"
        />
        <button
          type="submit"
          disabled={!draft.trim() || status === "thinking"}
          className="font-pixel text-[0.6rem] px-4 py-3 border-4 bg-meadow text-cream border-meadow-deep shadow-pixel-sm disabled:opacity-50"
        >
          send
        </button>
      </form>

      {!features.aiLive && (
        <p className="text-base text-ink/55 mt-3 text-center">
          Sprout is in offline mode right now — still here for you. Connect an AI
          provider (see SUPABASE_SETUP) for richer, free-form conversations.
        </p>
      )}
    </div>
  );
}
