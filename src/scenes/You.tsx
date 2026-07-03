import { useRef } from "react";
import { Link } from "react-router-dom";
import { PixelButton } from "@/components/PixelButton";
import { GrowthTreeWidget } from "@/components/GrowthTreeWidget";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { ACHIEVEMENTS } from "@/data/achievements";
import { UNLOCKS } from "@/data/unlocks";
import { MOOD_EMOJI } from "@/data/games";
import { exportAll, importAll } from "@/engine/storage";
import { todayKey } from "@/context/SaveContext";

export default function You() {
  const { data, level, progress, completeDaily, setAvatar } = useSave();
  const { sfx } = useSettings();
  const fileRef = useRef<HTMLInputElement>(null);

  const unlockedAvatars = UNLOCKS.filter((u) => u.kind === "avatar" && level >= u.level);
  const got = new Set(data.achievements);
  const dailyDone = data.daily.day === todayKey();
  const recentMoods = data.mood.slice(0, 14);

  const doExport = () => {
    sfx("click");
    const blob = new Blob([exportAll()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clav-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const doImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (importAll(String(reader.result))) {
        sfx("success");
        window.location.reload();
      } else {
        sfx("error");
        alert("That file didn't look like a clav backup.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pt-8 pb-24">
      {/* header card */}
      <div className="bg-cream border-4 border-ink shadow-pixel-lg p-5 sm:flex items-center gap-5">
        <div className="text-6xl text-center sm:text-left" aria-hidden>{data.avatar}</div>
        <div className="flex-1 mt-3 sm:mt-0">
          <h1 className="font-pixel text-[0.9rem]">Level {level}</h1>
          <div className="mt-2 h-5 bg-parchment border-4 border-ink overflow-hidden">
            <div className="h-full bg-meadow" style={{ width: `${Math.round(progress.pct * 100)}%` }} />
          </div>
          <p className="text-base text-ink/60 mt-1">
            {progress.into} / {progress.need} XP to level {level + 1}
          </p>
        </div>
        <div className="mt-4 sm:mt-0 grid grid-cols-2 gap-2 text-center">
          <div className="bg-parchment border-4 border-ink px-3 py-2">
            <div className="font-pixel text-[0.8rem]">🔥{data.streak.count}</div>
            <div className="pixel-tag text-ink/60">streak</div>
          </div>
          <div className="bg-parchment border-4 border-ink px-3 py-2">
            <div className="font-pixel text-[0.8rem]">{data.totalSessions}</div>
            <div className="pixel-tag text-ink/60">sessions</div>
          </div>
        </div>
      </div>

      {/* growth tree */}
      <section className="mt-6">
        <GrowthTreeWidget size={132} />
      </section>

      {/* avatar picker */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-2">choose your avatar</h2>
        <div className="flex flex-wrap gap-2">
          {Array.from(new Set(["🌱", ...unlockedAvatars.map((a) => a.emoji)])).map((a) => (
            <button
              key={a}
              onClick={() => {
                sfx("hover");
                setAvatar(a);
              }}
              aria-pressed={data.avatar === a}
              className={
                "w-12 h-12 text-2xl grid place-items-center border-4 " +
                (data.avatar === a ? "bg-sun border-soil" : "bg-cream border-ink")
              }
            >
              <span aria-hidden>{a}</span>
            </button>
          ))}
        </div>
      </section>

      {/* daily challenge */}
      <section className="mt-6">
        <div className="bg-sun border-4 border-ink p-4 flex items-center gap-4">
          <div className="text-3xl" aria-hidden>{dailyDone ? "🌟" : "📅"}</div>
          <p className="flex-1 text-lg">
            {dailyDone
              ? "Today's calm challenge is complete. Lovely."
              : "Finished a game and taken a breath? Mark today's calm challenge done."}
          </p>
          {!dailyDone && (
            <PixelButton size="sm" onClick={completeDaily}>mark done ✓</PixelButton>
          )}
        </div>
      </section>

      {/* mood history */}
      {recentMoods.length > 0 && (
        <section className="mt-6">
          <h2 className="font-pixel text-[0.7rem] mb-2">recent check-ins</h2>
          <div className="bg-cream border-4 border-ink p-3 flex flex-wrap gap-2">
            {recentMoods.map((m, i) => (
              <span key={i} className="text-2xl" title={m.mood} aria-label={m.mood}>
                {MOOD_EMOJI[m.mood]}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* achievements */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-2">
          badges <span className="text-ink/50">({got.size}/{ACHIEVEMENTS.length})</span>
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {ACHIEVEMENTS.map((a) => {
            const have = got.has(a.id);
            return (
              <div
                key={a.id}
                title={a.desc}
                className={
                  "border-4 p-2 text-center " +
                  (have ? "bg-cream border-ink" : "bg-parchment/60 border-ink/30")
                }
              >
                <div className={"text-2xl " + (have ? "" : "grayscale opacity-40")} aria-hidden>
                  {a.emoji}
                </div>
                <div className="pixel-tag mt-1 leading-tight">{have ? a.name : "locked"}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* unlocks */}
      <section className="mt-6">
        <h2 className="font-pixel text-[0.7rem] mb-2">collection</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {UNLOCKS.map((u) => {
            const have = level >= u.level;
            return (
              <div
                key={u.id}
                className={"border-4 p-2 flex items-center gap-2 " + (have ? "bg-cream border-ink" : "bg-parchment/60 border-ink/30")}
              >
                <span className={"text-2xl " + (have ? "" : "grayscale opacity-40")} aria-hidden>{u.emoji}</span>
                <div className="min-w-0">
                  <div className="text-base leading-tight truncate">{u.name}</div>
                  <div className="pixel-tag text-ink/50">{have ? u.kind : `Lv ${u.level}`}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* data */}
      <section className="mt-8">
        <h2 className="font-pixel text-[0.7rem] mb-2">your data</h2>
        <div className="bg-cream border-4 border-ink p-4">
          <p className="text-lg text-ink/70 mb-3">
            Everything lives only on this device — no account, no cloud. Back it up or move
            it to another device whenever you like.
          </p>
          <div className="flex flex-wrap gap-2">
            <PixelButton size="sm" variant="secondary" onClick={doExport}>export backup</PixelButton>
            <PixelButton size="sm" variant="ghost" onClick={() => fileRef.current?.click()}>import backup</PixelButton>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])}
            />
            <ResetButton />
          </div>
        </div>
      </section>

      <p className="text-center mt-8">
        <Link to="/play" className="font-pixel text-[0.6rem] text-meadow-deep underline">
          back to the games →
        </Link>
      </p>
    </div>
  );
}

function ResetButton() {
  const { reset } = useSave();
  const { sfx } = useSettings();
  return (
    <PixelButton
      size="sm"
      variant="danger"
      onClick={() => {
        if (confirm("Start fresh? This clears your forest, streak, and badges on this device.")) {
          sfx("back");
          reset();
        }
      }}
    >
      reset
    </PixelButton>
  );
}
