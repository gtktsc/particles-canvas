import { useCallback, useEffect } from "react";
import {
  useSimulationSettings,
  useSimulationStatsStore,
} from "@/features/simulation/model/SimulationSettingsContext";
import { useSimulationRefs } from "@/features/simulation/hooks/useSimulationRefs";
import { usePointerHandlers } from "@/features/simulation/hooks/usePointerHandlers";
import { useSimulationInitializer } from "@/features/simulation/hooks/useSimulationInitializer";
import { useAnimationLoop } from "@/features/simulation/hooks/useAnimationLoop";
import { createParticles } from "@/features/simulation/model/particles";

export function useSimulationCanvasController() {
  const refs = useSimulationRefs();
  const [settings, setSettings] = useSimulationSettings();
  const statsStore = useSimulationStatsStore();
  refs.settingsRef.current = settings;

  const pointer = usePointerHandlers({ refs, setSettings });
  const { initialize, cleanup } = useSimulationInitializer({ refs, pointer });
  const { animate } = useAnimationLoop({ refs, initialize, statsStore });

  useEffect(() => cleanup, [cleanup]);

  useEffect(() => {
    if (refs.particlesRef.current) {
      const latestSettings = refs.settingsRef.current;
      if (!latestSettings) return;

      refs.particlesRef.current = createParticles(latestSettings);
      refs.sortedParticlesRef.current = [];
      refs.trailHistoryRef.current.clear();
      refs.statsHistoryRef.current = [];
    }
  }, [
    settings.electrons,
    settings.protons,
    settings.neutrons,
    settings.initialLayout,
    settings.resetSignal,
    refs,
  ]);

  const resetTimers = useCallback(() => {
    refs.lastFpsTime.current = performance.now();
    refs.lastPhysicsTime.current = 0;
    refs.physicsAccumulator.current = 0;
    refs.lastStatsTime.current = 0;
    refs.frameCount.current = 0;
  }, [refs]);

  const start = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      cleanup();
      initialize(ctx.canvas);
      resetTimers();
      refs.contextRef.current = ctx;
      refs.requestRef.current = requestAnimationFrame(() => animate(ctx));
    },
    [animate, initialize, cleanup, refs, resetTimers]
  );

  const stop = useCallback(() => {
    refs.contextRef.current = null;
    cleanup();
  }, [cleanup, refs]);

  /** Stops the frame loop while the tab is hidden; state is kept. */
  const suspend = useCallback(() => {
    cancelAnimationFrame(refs.requestRef.current);
    refs.requestRef.current = 0;
  }, [refs]);

  /** Restarts the frame loop without a catch-up burst of physics steps. */
  const resume = useCallback(() => {
    const ctx = refs.contextRef.current;
    if (!ctx || refs.requestRef.current !== 0) return;

    resetTimers();
    refs.requestRef.current = requestAnimationFrame(() => animate(ctx));
  }, [animate, refs, resetTimers]);

  /** Draws one frame now (after a resize clears the canvas while paused). */
  const redraw = useCallback(() => {
    const ctx = refs.contextRef.current;
    if (!ctx || refs.requestRef.current === 0) return;

    cancelAnimationFrame(refs.requestRef.current);
    animate(ctx);
  }, [animate, refs]);

  const moveSelectionDepth = useCallback(
    (steps: number) => refs.mouseRef.current?.moveDepth(steps),
    [refs]
  );

  const resizeSelection = useCallback(
    (steps: number) => refs.mouseRef.current?.resize(steps),
    [refs]
  );

  return {
    moveSelectionDepth,
    redraw,
    resizeSelection,
    resume,
    start,
    stop,
    suspend,
  };
}
