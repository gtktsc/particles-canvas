import { useCallback, useEffect } from "react";
import {
  useSimulationSettings,
  useSimulationStatsStore,
} from "@/features/simulation/model/SimulationSettingsContext";
import { useSimulationRefs, type CanvasRefs } from "@/features/simulation/hooks/useSimulationRefs";
import { usePointerHandlers } from "@/features/simulation/hooks/usePointerHandlers";
import { useSimulationInitializer } from "@/features/simulation/hooks/useSimulationInitializer";
import { useAnimationLoop } from "@/features/simulation/hooks/useAnimationLoop";
import { createParticles } from "@/features/simulation/model/particles";

type Animate = (_ctx: CanvasRenderingContext2D) => void;

/** The tab is in the background: no frames until it comes back (`resume`). */
const isHidden = () => document.visibilityState === "hidden";

/**
 * Schedules a frame when none is pending: restarts the loop after the tab comes back, and
 * draws on demand while paused (the loop stops then). No catch-up burst of physics steps.
 */
function scheduleFrame(refs: CanvasRefs, animate: Animate, resetTimers: () => void) {
  const ctx = refs.contextRef.current;
  if (!ctx || refs.requestRef.current !== 0 || isHidden()) return;

  resetTimers();
  refs.requestRef.current = requestAnimationFrame(() => animate(ctx));
}

/** Draws one frame now (a resize or a theme change clears or recolours the canvas). */
function drawFrameNow(refs: CanvasRefs, animate: Animate) {
  const ctx = refs.contextRef.current;
  if (!ctx || isHidden()) return;

  cancelAnimationFrame(refs.requestRef.current);
  refs.requestRef.current = 0;
  animate(ctx);
}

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

  const wake = useCallback(
    () => scheduleFrame(refs, animate, resetTimers),
    [animate, refs, resetTimers]
  );

  const redraw = useCallback(() => drawFrameNow(refs, animate), [animate, refs]);

  // Every settings change (Play, Step, Restart, any control) gets a frame, also while paused.
  useEffect(() => {
    wake();
  }, [settings, wake]);

  const moveSelectionDepth = useCallback(
    (steps: number) => {
      refs.mouseRef.current?.moveDepth(steps);
      wake();
    },
    [refs, wake]
  );

  const resizeSelection = useCallback(
    (steps: number) => {
      refs.mouseRef.current?.resize(steps);
      wake();
    },
    [refs, wake]
  );

  return {
    moveSelectionDepth,
    redraw,
    resizeSelection,
    resume: wake,
    start,
    stop,
    suspend,
    wake,
  };
}
