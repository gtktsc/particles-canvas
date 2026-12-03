import { CanvasRefs } from "@/features/simulation/hooks/useSimulationRefs";
import type { SimulationSettings } from "@/features/simulation/model/SimulationSettingsContext";
import { useCallback } from "react";

/** Impulse per unit of drag vector (scaled by particle mass). */
const FORCE_SCALE = 2;

type PointerHandlers = {
  handlePointerCancel: (_event: PointerEvent) => void;
  handlePointerDown: (_event: PointerEvent) => void;
  handlePointerLeave: (_event: PointerEvent) => void;
  handlePointerMove: (_event: PointerEvent) => void;
  handlePointerUp: (_event: PointerEvent) => void;
};

type UsePointerHandlersProps = {
  refs: CanvasRefs;
  setSettings: (_values: Partial<SimulationSettings>) => void;
};

function toCanvasPoint(event: PointerEvent, canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect();

  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

/**
 * Mouse, touch and pen: press and drag to fling the particles inside the
 * selection box; with the probe on, a press places the probe instead.
 * Pointer capture keeps the drag alive when the pointer leaves the canvas.
 */
export function usePointerHandlers({
  refs,
  setSettings,
}: UsePointerHandlersProps): PointerHandlers {
  const handlePointerMove = useCallback(
    (event: PointerEvent) => {
      const canvas = refs.canvasRef.current;
      const mouse = refs.mouseRef.current;
      if (!canvas || !mouse) return;

      const point = toCanvasPoint(event, canvas);
      mouse.setScreenPosition(point.x, point.y);
    },
    [refs]
  );

  const handlePointerDown = useCallback(
    (event: PointerEvent) => {
      const canvas = refs.canvasRef.current;
      const mouse = refs.mouseRef.current;
      const particles = refs.particlesRef.current;
      const settings = refs.settingsRef.current;
      if (!canvas || !mouse || event.button > 0) return;

      const point = toCanvasPoint(event, canvas);
      mouse.setScreenPosition(point.x, point.y);

      if (settings?.probeEnabled) {
        setSettings({ probePoint: mouse.position.clone() });
        return;
      }

      if (particles) {
        canvas.setPointerCapture?.(event.pointerId);
        mouse.startDrag(particles);
      }
    },
    [refs, setSettings]
  );

  const handlePointerUp = useCallback(
    (event: PointerEvent) => {
      const canvas = refs.canvasRef.current;
      const mouse = refs.mouseRef.current;
      if (!canvas || !mouse) return;

      const point = toCanvasPoint(event, canvas);
      mouse.setScreenPosition(point.x, point.y);

      if (canvas.hasPointerCapture?.(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }

      const result = mouse.endDrag();
      if (!result) return;

      for (const particle of result.targets) {
        particle.applyImpulse(
          result.force.clone().scale(particle.mass * FORCE_SCALE)
        );
      }
    },
    [refs]
  );

  const handlePointerCancel = useCallback(
    (event: PointerEvent) => {
      const canvas = refs.canvasRef.current;
      if (canvas?.hasPointerCapture?.(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      refs.mouseRef.current?.cancelDrag();
      refs.mouseRef.current?.clearScreenPosition();
    },
    [refs]
  );

  // Fires after a touch or pen lifts and when the mouse leaves (also after
  // a drag released outside the canvas, once the capture is gone).
  const handlePointerLeave = useCallback(
    () => refs.mouseRef.current?.clearScreenPosition(),
    [refs]
  );

  return {
    handlePointerCancel,
    handlePointerDown,
    handlePointerLeave,
    handlePointerMove,
    handlePointerUp,
  };
}
