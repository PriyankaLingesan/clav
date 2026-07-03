import { useEffect, useRef } from "react";
import { useSave } from "@/context/SaveContext";
import { computeGrowth, STAGES } from "@/data/growth";
import { load, save } from "@/engine/storage";

const SEEN_KEY = "treeStageSeen:v1";

/**
 * Watches the Growth Tree and celebrates when it reaches a new stage. Mounted once
 * near the app root so milestones fire wherever the player happens to be.
 */
export function useGrowthMilestones() {
  const { data, pushToast } = useSave();
  const seen = useRef<number>(load<number>(SEEN_KEY, -1));

  useEffect(() => {
    const { stageIndex } = computeGrowth(data);
    if (seen.current < 0) {
      // First ever run: adopt the current stage silently.
      seen.current = stageIndex;
      save(SEEN_KEY, stageIndex);
      return;
    }
    if (stageIndex > seen.current) {
      for (let i = seen.current + 1; i <= stageIndex; i++) {
        pushToast({
          kind: "level",
          title: `Your tree grew!`,
          desc: `${STAGES[i].name} — ${STAGES[i].blurb}`,
          emoji: "🌳",
        });
      }
      seen.current = stageIndex;
      save(SEEN_KEY, stageIndex);
    }
  }, [data, pushToast]);
}
