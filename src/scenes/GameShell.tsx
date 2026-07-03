import { Suspense, useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Loading } from "@/components/Loading";
import { GAME_COMPONENTS } from "@/games/registry";
import { GAME_BY_ID } from "@/data/games";
import { useSettings } from "@/context/SettingsContext";
import { useSave } from "@/context/SaveContext";

export default function GameShell() {
  const { gameId = "" } = useParams();
  const navigate = useNavigate();
  const { sfx } = useSettings();
  const { bump, level } = useSave();
  const meta = GAME_BY_ID[gameId];
  const GameComp = GAME_COMPONENTS[gameId];
  const isLocked = meta?.requiredLevel && level < meta.requiredLevel;

  // Track calm time spent in a game (capped per visit so idling doesn't inflate it).
  const startedAt = useRef(Date.now());
  useEffect(() => {
    startedAt.current = Date.now();
    return () => {
      const secs = Math.round((Date.now() - startedAt.current) / 1000);
      if (secs >= 3) bump("playSeconds", Math.min(secs, 1800));
    };
  }, [bump, gameId]);

  if (!meta || !GameComp || isLocked) {
    return (
      <div className="max-w-xl mx-auto px-4 pt-16 text-center">
        <div className="text-5xl mb-3">{isLocked ? "🔒" : "🐛"}</div>
        <p className="font-pixel text-[0.8rem] mb-4">
          {isLocked ? `This game unlocks at Level ${meta.requiredLevel}` : "that game wandered off"}
        </p>
        <Link to="/play" className="font-pixel text-[0.6rem] underline text-meadow-deep">
          back to the arcade
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-3 pt-4 pb-24">
      <div className="flex items-center justify-between gap-3 mb-3">
        <button
          onClick={() => {
            sfx("back");
            navigate("/play");
          }}
          onMouseEnter={() => sfx("hover")}
          className="font-pixel text-[0.55rem] bg-cream border-4 border-ink shadow-pixel-sm px-3 py-2"
        >
          ← arcade
        </button>
        <div className="text-right">
          <h1 className="font-pixel text-[0.8rem] text-meadow-deep">{meta.title}</h1>
          <p className="text-base text-ink/70 -mt-0.5">{meta.tagline}</p>
        </div>
      </div>

      <div className="bg-cream/95 border-4 border-ink shadow-pixel-lg overflow-hidden">
        <ErrorBoundary label={meta.title}>
          <Suspense fallback={<Loading label="warming up…" />}>
            <GameComp />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
}
