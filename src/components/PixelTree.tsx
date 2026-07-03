import { useMemo } from "react";
import { Bird, Butterfly } from "./sprites";
import type { GrowthState } from "@/data/growth";
import type { TreeStyle } from "@/data/growth";

interface Props {
  stageIndex: number;
  style: TreeStyle;
  unlocked: GrowthState["unlocked"];
  size?: number;
  /** disables idle sway/flutter (used in tiny widgets) */
  still?: boolean;
}

const crisp = { shapeRendering: "crispEdges" as const };

/**
 * A single pixel-art tree that visibly grows with the player's stage and takes on
 * the chosen style's colors, sprouting flowers, fruit, butterflies and birds as
 * milestones unlock. Pure presentation — it's told its stage, it doesn't compute it.
 */
export function PixelTree({ stageIndex, style, unlocked, size = 200, still = false }: Props) {
  const blossoms = useMemo(
    () => [
      [12, 12], [20, 11], [16, 8], [9, 15], [23, 14], [18, 16],
    ],
    []
  );
  const fruits = useMemo(() => [[11, 16], [21, 15], [16, 13], [14, 18]], []);

  return (
    <div className="relative inline-block" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 32 34" width={size} height={size} {...crisp}>
        {/* soft ground */}
        <rect x="2" y="31" width="28" height="3" fill="#6aa85a" />
        <rect x="2" y="31" width="28" height="1" fill="#8ed178" />

        {stageIndex === 0 && (
          <>
            <rect x="11" y="29" width="10" height="3" fill="#8a6244" />
            <rect x="11" y="29" width="10" height="1" fill="#a07d4f" />
            <rect x="15" y="27" width="2" height="2" fill="#5c4433" />
          </>
        )}

        {stageIndex === 1 && (
          <>
            <rect x="15" y="22" width="2" height="9" fill="#4f8a44" />
            <rect x="11" y="22" width="4" height="2" fill={style.leaf} />
            <rect x="17" y="20" width="4" height="2" fill={style.leafLight} />
            <rect x="14" y="18" width="3" height="3" fill={style.leaf} />
          </>
        )}

        {stageIndex >= 2 && (
          <Tree stageIndex={stageIndex} style={style} still={still} unlocked={unlocked} blossoms={blossoms} fruits={fruits} />
        )}
      </svg>

      {/* lively overlay sprites */}
      {unlocked.butterflies && !still && (
        <div
          data-anim
          className="absolute"
          style={{ left: "8%", top: "30%", animation: "clav-flutter 7s ease-in-out infinite" }}
        >
          <Butterfly />
        </div>
      )}
      {unlocked.birds && !still && (
        <div
          data-anim
          className="absolute"
          style={{ right: "6%", top: "16%", animation: "clav-float 4s ease-in-out infinite" }}
        >
          <Bird className="animate-flap" />
        </div>
      )}
      {unlocked.decorations &&
        !still &&
        [
          ["22%", "34%"],
          ["40%", "26%"],
          ["62%", "32%"],
        ].map(([l, t], i) => (
          <span
            key={i}
            data-anim
            className="absolute w-1.5 h-1.5 bg-sun rounded-full"
            style={{ left: l, top: t, animation: `clav-twinkle ${1.6 + i * 0.4}s ease-in-out ${i * 0.3}s infinite` }}
          />
        ))}
    </div>
  );
}

function Tree({
  stageIndex,
  style,
  still,
  unlocked,
  blossoms,
  fruits,
}: {
  stageIndex: number;
  style: TreeStyle;
  still: boolean;
  unlocked: GrowthState["unlocked"];
  blossoms: number[][];
  fruits: number[][];
}) {
  const t = stageIndex - 2; // 0..5
  const r = 6 + t * 1.1; // crown radius
  const cx = 16;
  const trunkTop = 22 - t; // higher stage = taller trunk
  const crownCy = trunkTop - 1;
  const crownTop = crownCy - r;

  return (
    <>
      {/* trunk */}
      <rect x={cx - 2} y={trunkTop} width="4" height={31 - trunkTop} fill="#8a6244" />
      <rect x={cx - 2} y={trunkTop} width="1" height={31 - trunkTop} fill="#5c4433" />
      {/* a couple of roots/branches at higher stages */}
      {t >= 3 && <rect x={cx - 5} y={trunkTop + 2} width="3" height="1" fill="#5c4433" />}
      {t >= 3 && <rect x={cx + 2} y={trunkTop + 1} width="3" height="1" fill="#5c4433" />}

      {/* crown — three stacked rows, swaying gently */}
      <g
        data-anim
        style={
          still
            ? undefined
            : { transformOrigin: `${cx}px 31px`, animation: "clav-grass 8s ease-in-out infinite" }
        }
      >
        <rect x={cx - r * 0.55} y={crownTop} width={r * 1.1} height={r * 0.6} fill={style.leafLight} />
        <rect x={cx - r} y={crownTop + r * 0.45} width={r * 2} height={r * 0.8} fill={style.leaf} />
        <rect x={cx - r * 0.8} y={crownTop + r * 1.05} width={r * 1.6} height={r * 0.55} fill={style.leafDark} />

        {unlocked.flowers &&
          blossoms.map(([bx, by], i) => (
            <rect key={"b" + i} x={bx} y={by} width="1.5" height="1.5" fill={style.blossom ?? "#fff8e8"} />
          ))}
        {unlocked.fruits &&
          fruits.map(([fx, fy], i) => (
            <rect key={"f" + i} x={fx} y={fy} width="2" height="2" fill={i % 2 ? "#d96c8b" : "#f5a97f"} />
          ))}
      </g>
    </>
  );
}
