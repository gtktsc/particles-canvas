"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { useCanvasPalette } from "@/features/simulation/hooks/useCanvasPalette";
import { useSimulationActions } from "@/features/simulation/hooks/useSimulationActions";
import { useSimulationCanvasController } from "@/features/simulation/hooks/useSimulationCanvasController";
import { useSimulationShortcuts } from "@/features/simulation/hooks/useSimulationShortcuts";
import { useSimulationSettings } from "@/features/simulation/model/SimulationSettingsContext";
import { describeScene } from "@/features/simulation/model/sceneDescription";
import { resizeCanvas } from "@/features/simulation/renderer/canvasSize";
import { messages } from "@/i18n/messages";

const KEY_SHORTCUTS = "Space K Period R ArrowUp ArrowDown W S";

/**
 * The simulation canvas: a device-pixel backing store sized to its box,
 * pointer input (mouse, touch, pen), shortcuts, a text alternative, and a
 * frame loop that stops while the tab is hidden or the simulation is paused
 * (then frames are drawn on demand).
 */
export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const descriptionId = useId();
  const [settings] = useSimulationSettings();
  const actions = useSimulationActions();
  const controller = useSimulationCanvasController();
  const { moveSelectionDepth, redraw, resizeSelection, resume, start, stop, suspend, wake } =
    controller;

  const paletteKey = useCanvasPalette();

  useSimulationShortcuts(canvasRef, {
    moveSelectionDepth,
    resizeSelection,
    restart: actions.restart,
    step: actions.step,
    togglePause: actions.togglePause,
  });

  // Backing store = CSS size × devicePixelRatio, kept in step with the box and the ratio.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cssWidth = canvas.clientWidth;
    let cssHeight = canvas.clientHeight;
    let ratioQuery: MediaQueryList | null = null;

    const apply = () => {
      if (resizeCanvas(canvas, cssWidth, cssHeight, window.devicePixelRatio)) {
        redraw();
      }
    };

    const watchRatio = () => {
      ratioQuery?.removeEventListener("change", onRatioChange);
      ratioQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      ratioQuery.addEventListener("change", onRatioChange);
    };

    function onRatioChange() {
      apply();
      watchRatio();
    }

    const observer = new ResizeObserver(([entry]) => {
      cssWidth = entry.contentRect.width;
      cssHeight = entry.contentRect.height;
      apply();
    });

    apply();
    watchRatio();
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      ratioQuery?.removeEventListener("change", onRatioChange);
    };
  }, [redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    resizeCanvas(canvas, canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio);
    start(ctx);

    return () => stop();
  }, [start, stop]);

  // A new theme or accent: recolour the frame (the loop may be stopped while paused).
  useEffect(() => {
    redraw();
  }, [paletteKey, redraw]);

  // The selection box follows the pointer, also while paused: one frame per change.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const events = ["pointerdown", "pointermove", "pointerup", "pointercancel", "pointerleave"];
    for (const type of events) canvas.addEventListener(type, wake);

    return () => {
      for (const type of events) canvas.removeEventListener(type, wake);
    };
  }, [wake]);

  // No frames (and no physics catch-up) while the tab is in the background.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        suspend();
      } else {
        resume();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [resume, suspend]);

  const description = useMemo(
    () => describeScene(settings, messages),
    [settings]
  );

  return (
    <>
      <canvas
        aria-describedby={descriptionId}
        aria-keyshortcuts={KEY_SHORTCUTS}
        aria-label={messages.simulation.canvas.label}
        className="site-canvas"
        data-probe={settings.probeEnabled || undefined}
        ref={canvasRef}
        role="img"
        tabIndex={0}
      />
      <p className="pixxl-visually-hidden" id={descriptionId}>
        {description}
      </p>
    </>
  );
}
