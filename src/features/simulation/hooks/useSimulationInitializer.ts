import { CanvasRefs } from "@/features/simulation/hooks/useSimulationRefs";
import { Mouse3D } from "@/features/simulation/model/Mouse3d";
import { Physics } from "@/features/simulation/model/Physics";
import { World } from "@/features/simulation/model/World";
import { createParticles } from "@/features/simulation/model/particles";
import { useCallback } from "react";

type SimulationInitializer = {
  initialize: (_canvas: HTMLCanvasElement) => void;
  cleanup: () => void;
};

type PointerListeners = {
  handlePointerCancel: (_event: PointerEvent) => void;
  handlePointerDown: (_event: PointerEvent) => void;
  handlePointerLeave: (_event: PointerEvent) => void;
  handlePointerMove: (_event: PointerEvent) => void;
  handlePointerUp: (_event: PointerEvent) => void;
};

type UseSimulationInitializerProps = {
  refs: CanvasRefs;
  pointer: PointerListeners;
};

export function useSimulationInitializer({
  refs,
  pointer,
}: UseSimulationInitializerProps): SimulationInitializer {
  const {
    handlePointerCancel,
    handlePointerDown,
    handlePointerLeave,
    handlePointerMove,
    handlePointerUp,
  } = pointer;

  const removeListeners = useCallback(() => {
    const canvas = refs.canvasRef.current;
    if (!canvas) return;

    canvas.removeEventListener("pointerdown", handlePointerDown);
    canvas.removeEventListener("pointermove", handlePointerMove);
    canvas.removeEventListener("pointerup", handlePointerUp);
    canvas.removeEventListener("pointercancel", handlePointerCancel);
    canvas.removeEventListener("pointerleave", handlePointerLeave);
  }, [
    handlePointerCancel,
    handlePointerDown,
    handlePointerLeave,
    handlePointerMove,
    handlePointerUp,
    refs,
  ]);

  const initialize = useCallback((canvas: HTMLCanvasElement): void => {
    const settings = refs.settingsRef.current;
    if (!settings) return;

    removeListeners();
    refs.canvasRef.current = canvas;

    refs.physicsRef.current = new Physics(settings);
    refs.mouseRef.current = new Mouse3D(
      canvas,
      settings.zoom,
      settings.fov,
      settings.cameraPosition
    );
    refs.worldRef.current = new World(
      settings.worldWidth,
      settings.worldHeight,
      settings.worldZ
    );
    refs.particlesRef.current ??= createParticles(settings);
    refs.lastPhysicsTime.current = 0;
    refs.physicsAccumulator.current = 0;

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerCancel);
    canvas.addEventListener("pointerleave", handlePointerLeave);
  }, [
    handlePointerCancel,
    handlePointerDown,
    handlePointerLeave,
    handlePointerMove,
    handlePointerUp,
    refs,
    removeListeners,
  ]);

  const cleanup = useCallback((): void => {
    cancelAnimationFrame(refs.requestRef.current);
    refs.mouseRef.current?.destroy();
    removeListeners();
    refs.requestRef.current = 0;
    refs.lastPhysicsTime.current = 0;
    refs.physicsAccumulator.current = 0;
    refs.mouseRef.current = null;
    refs.physicsRef.current = null;
    refs.worldRef.current = null;
  }, [refs, removeListeners]);

  return { initialize, cleanup };
}
