"use client";

import { useEffect, type RefObject } from "react";
import {
  getShortcutAction,
  isInteractiveTarget,
} from "@/features/simulation/model/keyboard";

type ShortcutHandlers = {
  moveSelectionDepth: (_steps: number) => void;
  resizeSelection: (_steps: number) => void;
  restart: () => void;
  step: () => void;
  togglePause: () => void;
};

/**
 * Window-level shortcuts that never fire while focus is in a form control,
 * button, link or dialog, so typing, slider arrows and Space on buttons keep
 * their native meaning.
 */
export function useSimulationShortcuts(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  handlers: ShortcutHandlers
) {
  const { moveSelectionDepth, resizeSelection, restart, step, togglePause } =
    handlers;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      const onCanvas = event.target === canvasRef.current;
      const action = getShortcutAction(event, {
        inControl: !onCanvas && isInteractiveTarget(event.target),
        onCanvas,
      });
      if (!action) return;

      event.preventDefault();

      switch (action) {
        case "togglePause":
          togglePause();
          break;
        case "step":
          step();
          break;
        case "reset":
          restart();
          break;
        case "selectionNearer":
          moveSelectionDepth(-1);
          break;
        case "selectionFarther":
          moveSelectionDepth(1);
          break;
        case "selectionGrow":
          resizeSelection(1);
          break;
        case "selectionShrink":
          resizeSelection(-1);
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canvasRef, moveSelectionDepth, resizeSelection, restart, step, togglePause]);
}
