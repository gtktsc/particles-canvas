import { describe, expect, it, vi } from "vitest";
import { createStatsStore, STATS_PUBLISH_INTERVAL_MS } from "@/features/simulation/model/statsStore";
import { createInitialSimulationStats } from "@/features/simulation/model/simulationStats";

describe("stats store", () => {
  it("throttles readouts to between 4 and 10 updates per second", () => {
    const perSecond = 1000 / STATS_PUBLISH_INTERVAL_MS;

    expect(perSecond).toBeGreaterThanOrEqual(4);
    expect(perSecond).toBeLessThanOrEqual(10);
  });

  it("publishes snapshots to subscribers until they unsubscribe", () => {
    const store = createStatsStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    const next = { ...createInitialSimulationStats(), fps: 60 };

    store.publish(next);
    expect(store.getSnapshot()).toBe(next);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.reset();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot()).toEqual(createInitialSimulationStats());
  });

  it("keeps the same snapshot between publishes", () => {
    const store = createStatsStore();

    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });
});
