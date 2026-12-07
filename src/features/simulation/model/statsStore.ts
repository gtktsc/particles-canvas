import {
  createInitialSimulationStats,
  type SimulationStats,
} from "@/features/simulation/model/simulationStats";

/** Readouts refresh at 4 Hz: often enough to follow, cheap enough for React. */
export const STATS_PUBLISH_INTERVAL_MS = 250;

/**
 * External store for the live readouts. The animation loop publishes into
 * it; only the components that read it (via `useSyncExternalStore`)
 * re-render, so the controls and the canvas host stay untouched.
 */
export type StatsStore = {
  getSnapshot: () => SimulationStats;
  publish: (stats: SimulationStats) => void;
  reset: () => void;
  subscribe: (listener: () => void) => () => void;
};

export function createStatsStore(
  initial: SimulationStats = createInitialSimulationStats(),
): StatsStore {
  let snapshot = initial;
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const listener of listeners) listener();
  };

  return {
    getSnapshot: () => snapshot,
    publish: (stats) => {
      snapshot = stats;
      notify();
    },
    reset: () => {
      snapshot = createInitialSimulationStats();
      notify();
    },
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
}
