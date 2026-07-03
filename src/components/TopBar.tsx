import { Link, useLocation } from "react-router-dom";
import { useSettings } from "@/context/SettingsContext";
import { useSave } from "@/context/SaveContext";

function IconBtn({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const { sfx } = useSettings();
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      title={label}
      onMouseEnter={() => sfx("hover")}
      onClick={() => {
        sfx("click");
        onClick();
      }}
      className={[
        "w-9 h-9 grid place-items-center border-4 shadow-pixel-sm text-lg leading-none",
        active ? "bg-sun border-soil" : "bg-cream border-ink",
      ].join(" ")}
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}

const WEATHER_NEXT = { clear: "rain", rain: "snow", snow: "clear" } as const;
const WEATHER_ICON = { clear: "☀️", rain: "🌧️", snow: "❄️" } as const;

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/play", label: "Play" },
  { to: "/tree", label: "Tree" },
  { to: "/garden", label: "Garden" },
  { to: "/companion", label: "Sprout" },
  { to: "/journey", label: "Journey" },
  { to: "/you", label: "You" },
];

export function TopBar() {
  const s = useSettings();
  const { progress, data } = useSave();
  const loc = useLocation();

  return (
    <header className="sticky top-0 z-50 bg-cream/95 border-b-4 border-ink backdrop-blur-[1px]">
      <div className="max-w-6xl mx-auto px-3 py-2 flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="clav home">
          <img src="/favicon.svg" width={26} height={26} alt="" />
          <span className="font-pixel text-[0.9rem] text-meadow-deep">clav</span>
        </Link>

        <nav className="hidden sm:flex items-center gap-1 ml-2" aria-label="Main">
          {LINKS.map((l) => {
            const active = loc.pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                onMouseEnter={() => s.sfx("hover")}
                className={[
                  "font-pixel text-[0.55rem] px-2.5 py-2 border-4",
                  active
                    ? "bg-meadow text-cream border-meadow-deep shadow-pixel-sm"
                    : "bg-transparent border-transparent text-ink hover:border-ink",
                ].join(" ")}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />

        <Link
          to="/you"
          className="hidden md:flex items-center gap-2 font-pixel text-[0.55rem] bg-parchment border-4 border-ink px-2 py-1 shadow-pixel-sm"
          title={`Level ${progress.level} • ${data.streak.count}-day streak`}
        >
          <span aria-hidden>{data.avatar}</span>
          <span>Lv{progress.level}</span>
          <span aria-hidden>🔥{data.streak.count}</span>
        </Link>

        <div className="flex items-center gap-1.5">
          <IconBtn
            label={s.time === "day" ? "Switch to night" : "Switch to day"}
            onClick={s.toggleTime}
          >
            {s.time === "day" ? "🌙" : "☀️"}
          </IconBtn>
          <IconBtn
            label={`Weather: ${s.weather}. Click to change.`}
            active={s.weather !== "clear"}
            onClick={() => s.setWeather(WEATHER_NEXT[s.weather])}
          >
            {WEATHER_ICON[s.weather]}
          </IconBtn>
          <IconBtn label={s.music ? "Turn music off" : "Turn music on"} active={s.music} onClick={s.toggleMusic}>
            🎵
          </IconBtn>
          <IconBtn label={s.muted ? "Unmute" : "Mute"} active={!s.muted} onClick={s.toggleMuted}>
            {s.muted ? "🔇" : "🔊"}
          </IconBtn>
        </div>
      </div>

      <nav className="sm:hidden flex items-center justify-center gap-1 pb-2 flex-wrap" aria-label="Main mobile">
        {LINKS.map((l) => {
          const active = loc.pathname === l.to;
          return (
            <Link
              key={l.to}
              to={l.to}
              className={[
                "font-pixel text-[0.55rem] px-2.5 py-1.5 border-4",
                active ? "bg-meadow text-cream border-meadow-deep" : "border-ink/40 text-ink",
              ].join(" ")}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
