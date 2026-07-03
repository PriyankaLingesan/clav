import { Link } from "react-router-dom";
import { useSave } from "@/context/SaveContext";
import { computeGrowth, TREE_STYLES } from "@/data/growth";
import { load } from "@/engine/storage";
import { PixelTree } from "./PixelTree";

const TREE_STYLE_KEY = "treeStyle:v1";

/** Resolve the player's chosen tree style, falling back to one they've unlocked. */
export function useTreeStyle(stageIndex: number) {
  const id = load<string>(TREE_STYLE_KEY, "oak");
  const found = TREE_STYLES.find((s) => s.id === id && stageIndex >= s.minStage);
  return found ?? TREE_STYLES[0];
}

export const TREE_STYLE_STORAGE = TREE_STYLE_KEY;

/** Compact tree + stage + progress, links to the full Growth Tree scene. */
export function GrowthTreeWidget({ size = 120 }: { size?: number }) {
  const { data } = useSave();
  const growth = computeGrowth(data);
  const style = useTreeStyle(growth.stageIndex);

  return (
    <Link
      to="/tree"
      className="group bg-cream border-4 border-ink shadow-pixel p-4 flex items-center gap-4 hover:-translate-y-1 transition-transform"
    >
      <div className="shrink-0 bg-sky-deep/10 border-2 border-ink/10" style={{ lineHeight: 0 }}>
        <PixelTree
          stageIndex={growth.stageIndex}
          style={style}
          unlocked={growth.unlocked}
          size={size}
          still
        />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-pixel text-[0.7rem] text-meadow-deep">Your Growth Tree</h3>
        <p className="font-pixel text-[0.55rem] mt-1">{growth.stage.name}</p>
        <div className="mt-2 h-4 bg-parchment border-4 border-ink overflow-hidden">
          <div className="h-full bg-meadow" style={{ width: `${Math.round(growth.progressToNext * 100)}%` }} />
        </div>
        <p className="text-base text-ink/65 mt-1">
          {growth.next
            ? `${growth.pointsToNext} pts to ${growth.next.name}`
            : "fully grown — magnificent 🌳"}
        </p>
        <span className="font-pixel text-[0.5rem] text-meadow-deep group-hover:underline">tend it →</span>
      </div>
    </Link>
  );
}
