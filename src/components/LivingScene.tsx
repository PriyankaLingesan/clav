import { useMemo } from "react";
import { useSettings } from "@/context/SettingsContext";
import { Bird, Bush, Butterfly, Cloud, Flower, Moon, Sun, Tree } from "./sprites";

/**
 * The breathing pixel landscape behind everything: layered sky bands, a drifting
 * sun or moon, clouds, flapping birds, fluttering butterflies, parallax hills,
 * trees and a row of swaying grass. Pure CSS animation — cheap and always alive.
 */
export function LivingScene() {
  const { time } = useSettings();
  const night = time === "night";

  // Stable random fields so they don't reshuffle every render.
  const stars = useMemo(
    () =>
      Array.from({ length: 36 }, () => ({
        x: Math.random() * 100,
        y: Math.random() * 52,
        d: Math.random() * 3,
        s: 2 + Math.round(Math.random() * 2),
      })),
    []
  );
  const grass = useMemo(
    () =>
      Array.from({ length: 64 }, (_, i) => ({
        x: (i / 64) * 100,
        h: 14 + Math.random() * 16,
        d: Math.random() * 2,
        c: ["#4f8a44", "#7bb661", "#356b34"][i % 3],
      })),
    []
  );
  const flowers = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        x: 4 + Math.random() * 92,
        c: ["#d96c8b", "#f5a97f", "#f7d36b", "#b98ec7"][i % 4],
        d: Math.random() * 3,
      })),
    []
  );

  const sky = night
    ? ["#1a1730", "#26224a", "#3a3566"]
    : ["#7ec6e6", "#9bd3e8", "#c7e9f2"];

  return (
    <div className="fixed inset-0 -z-0 overflow-hidden" aria-hidden>
      {/* Sky bands (solid colors, no gradients) */}
      <div className="absolute inset-0 flex flex-col">
        <div className="flex-1" style={{ background: sky[0] }} />
        <div className="h-[22%]" style={{ background: sky[1] }} />
        <div className="h-[14%]" style={{ background: sky[2] }} />
      </div>

      {/* Stars at night */}
      {night &&
        stars.map((s, i) => (
          <div
            key={i}
            data-anim
            className="absolute"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.s,
              height: s.s,
              background: "#cfd8ff",
              animation: `clav-twinkle ${2 + s.d}s ease-in-out ${s.d}s infinite`,
            }}
          />
        ))}

      {/* Aurora hint on night */}
      {night && (
        <div
          className="absolute top-0 left-0 right-0 h-1/3 opacity-30"
          style={{
            background:
              "repeating-linear-gradient(90deg,#4f8a44 0 40px,#5fa9d6 40px 80px,#b98ec7 80px 120px)",
            maskImage: "linear-gradient(#000,transparent)",
            WebkitMaskImage: "linear-gradient(#000,transparent)",
          }}
        />
      )}

      {/* Sun or moon */}
      <div
        data-anim
        className="absolute"
        style={{ top: "10%", right: "12%", animation: "clav-float 6s ease-in-out infinite" }}
      >
        {night ? <Moon /> : <Sun />}
      </div>

      {/* Clouds */}
      {[
        { top: "12%", dur: 70, scale: 1.4, delay: 0 },
        { top: "22%", dur: 95, scale: 1, delay: -30 },
        { top: "32%", dur: 120, scale: 0.8, delay: -60 },
        { top: "18%", dur: 110, scale: 1.1, delay: -85 },
      ].map((c, i) => (
        <div
          key={i}
          data-anim
          className="absolute left-0"
          style={{
            top: c.top,
            transform: `scale(${c.scale})`,
            animation: `clav-drift ${c.dur}s linear ${c.delay}s infinite`,
            opacity: night ? 0.5 : 0.95,
          }}
        >
          <Cloud />
        </div>
      ))}

      {/* Birds (day only) */}
      {!night &&
        [
          { top: "16%", dur: 26, delay: 0 },
          { top: "20%", dur: 34, delay: -10 },
          { top: "13%", dur: 30, delay: -20 },
        ].map((b, i) => (
          <div
            key={i}
            data-anim
            className="absolute left-0"
            style={{ top: b.top, animation: `clav-bird ${b.dur}s linear ${b.delay}s infinite` }}
          >
            <Bird className="animate-flap" />
          </div>
        ))}

      {/* Parallax hills */}
      <div className="absolute bottom-[18%] left-0 right-0 h-[26%]" style={{ background: night ? "#2f4a2c" : "#6aa85a" }} />
      <div
        className="absolute bottom-[16%] left-[-5%] w-[55%] h-[22%] rounded-t-[50%]"
        style={{ background: night ? "#28402a" : "#5b9a4d" }}
      />
      <div
        className="absolute bottom-[16%] right-[-5%] w-[55%] h-[26%] rounded-t-[50%]"
        style={{ background: night ? "#223a26" : "#4f8a44" }}
      />

      {/* Ground */}
      <div className="absolute bottom-0 left-0 right-0 h-[18%]" style={{ background: night ? "#1d3320" : "#3f7a3a" }} />
      <div className="absolute bottom-[18%] left-0 right-0 h-[3px]" style={{ background: night ? "#3a5a36" : "#8ed178" }} />

      {/* Trees */}
      <div className="absolute bottom-[16%] left-[6%]" data-anim style={{ animation: "clav-grass 7s ease-in-out infinite", transformOrigin: "bottom" }}>
        <Tree size={120} style={{ opacity: night ? 0.85 : 1 }} />
      </div>
      <div className="absolute bottom-[16%] right-[10%]" data-anim style={{ animation: "clav-grass 8s ease-in-out infinite", transformOrigin: "bottom" }}>
        <Tree size={88} style={{ opacity: night ? 0.85 : 1 }} />
      </div>
      <div className="absolute bottom-[16%] left-[38%]">
        <Bush />
      </div>

      {/* Flowers */}
      {flowers.map((f, i) => (
        <div
          key={i}
          data-anim
          className="absolute bottom-[15%]"
          style={{ left: `${f.x}%`, animation: `clav-grass ${5 + f.d}s ease-in-out ${f.d}s infinite`, transformOrigin: "bottom" }}
        >
          <Flower color={f.c} />
        </div>
      ))}

      {/* Butterflies (day) */}
      {!night &&
        [
          { left: "24%", bottom: "30%", dur: 7 },
          { left: "68%", bottom: "26%", dur: 9 },
        ].map((b, i) => (
          <div
            key={i}
            data-anim
            className="absolute"
            style={{ left: b.left, bottom: b.bottom, animation: `clav-flutter ${b.dur}s ease-in-out infinite` }}
          >
            <Butterfly />
          </div>
        ))}

      {/* Swaying grass blades along the very bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[18%]">
        {grass.map((g, i) => (
          <div
            key={i}
            data-anim
            className="absolute bottom-0"
            style={{
              left: `${g.x}%`,
              width: 3,
              height: g.h,
              background: g.c,
              transformOrigin: "bottom",
              animation: `clav-grass ${3 + g.d}s ease-in-out ${g.d}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Soft night dim */}
      {night && <div className="absolute inset-0 bg-night-deep/30" />}
    </div>
  );
}
