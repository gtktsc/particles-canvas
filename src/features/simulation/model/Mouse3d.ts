import { Particle } from "@/features/simulation/model/Particle";
import { Vector3 } from "@/features/simulation/model/Vector3";
import { Box3D } from "@/features/simulation/model/Box3d";
import {
  WORLD_HEIGHT,
  WORLD_WIDTH,
  WORLD_Z,
} from "@/features/simulation/model/controlConfig";
import type { ViewMode } from "@/features/simulation/model/SimulationSettingsContext";
import {
  createBoxDrawModel,
} from "@/features/simulation/renderer/world";
import { projectPoint } from "@/features/simulation/renderer/projection";
import { getCanvasSize } from "@/features/simulation/renderer/canvasSize";
import { canvasPalette } from "@/features/simulation/renderer/palette";

/**
 * The 3D selection box under the pointer (mouse, touch or pen). Screen
 * coordinates are CSS pixels relative to the canvas; the canvas component
 * forwards pointer events and keyboard shortcuts to it.
 */
export class Mouse3D {
  zoom: number;
  position = new Vector3(0, 0, 0);
  z = 0;
  size = Math.max(WORLD_WIDTH, WORLD_HEIGHT, WORLD_Z);
  speed = 20;

  private canvas: HTMLCanvasElement;
  private fov: number;
  private camera: Vector3;
  /** Last pointer position in CSS pixels; `null` until a pointer arrives (then: canvas center). */
  private lastScreenX: number | null = null;
  private lastScreenY: number | null = null;
  private dragStartTime = 0;

  private isDragging = false;
  private dragStart?: Vector3;
  private dragEnd?: Vector3;
  private draggedParticles: Particle[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    zoom: number,
    fov: number,
    camera: Vector3
  ) {
    this.canvas = canvas;

    this.zoom = zoom;
    this.fov = fov;
    this.camera = camera.clone();
  }

  destroy() {
    this.draggedParticles = [];
    this.isDragging = false;
  }

  updateView(zoom: number, fov: number, camera: Vector3) {
    this.zoom = zoom;
    this.fov = fov;
    this.camera.copyFrom(camera);
    this.position = this.screenToWorldAtPointer();
  }

  /**
   * World position under the last pointer. Before the first pointer event
   * the box sits at the canvas center, measured now (the canvas is resized
   * after this object is created).
   */
  private screenToWorldAtPointer(): Vector3 {
    const { width, height } = getCanvasSize(this.canvas);

    return this.screenToWorld(
      this.lastScreenX ?? width / 2,
      this.lastScreenY ?? height / 2,
      this.z
    );
  }

  private screenToWorld(screenX: number, screenY: number, z: number): Vector3 {
    const { width, height } = getCanvasSize(this.canvas);
    const relativeZ = z - this.camera.z;
    const scale = this.fov / (this.fov + relativeZ);

    const adjustedX =
      this.camera.x + (screenX - width / 2) / (scale * this.zoom);
    const adjustedY =
      this.camera.y + (screenY - height / 2) / (scale * this.zoom);

    return new Vector3(adjustedX, adjustedY, z);
  }

  contains(point: Vector3): boolean {
    const box = new Box3D(
      this.position,
      new Vector3(this.size, this.size, this.size)
    );
    return box.contains(point);
  }

  /** Pointer position in CSS pixels relative to the canvas. */
  setScreenPosition(screenX: number, screenY: number) {
    this.lastScreenX = screenX;
    this.lastScreenY = screenY;
    this.position = this.screenToWorld(screenX, screenY, this.z);
  }

  /**
   * No pointer over the canvas any more (a finger or pen lifted, the mouse
   * left): the box goes back to the canvas centre instead of staying where
   * the pointer was (R2-070). Ignored during a drag.
   */
  clearScreenPosition() {
    if (this.isDragging) return;

    this.lastScreenX = null;
    this.lastScreenY = null;
    this.position = this.screenToWorldAtPointer();
  }

  /** Moves the selection box along the view axis (positive: away). */
  moveDepth(steps: number) {
    this.z += steps * this.speed;
    this.position = this.screenToWorldAtPointer();
  }

  /** Grows (positive) or shrinks the selection box. */
  resize(steps: number) {
    this.size = Math.max(10, this.size + steps * 10);
  }

  cancelDrag() {
    this.isDragging = false;
    this.dragStart = undefined;
    this.draggedParticles = [];
  }

  startDrag(allParticles: Particle[]) {
    this.isDragging = true;
    this.dragStart = this.position.clone();
    this.dragStartTime = Date.now();
    this.draggedParticles = allParticles.filter((p) =>
      this.contains(p.position)
    );
  }

  endDrag(): { force: Vector3; targets: Particle[] } | null {
    if (this.isDragging && this.dragStart) {
      this.dragEnd = this.position.clone();
      const dragVector = this.dragEnd.clone().sub(this.dragStart);
      const duration = (Date.now() - this.dragStartTime) / 1000;
      const force = dragVector.scale(0.2 * duration);
      const targets = this.draggedParticles;
      this.draggedParticles = [];
      this.isDragging = false;
      return { force, targets };
    }

    this.isDragging = false;
    return null;
  }

  render(
    ctx: CanvasRenderingContext2D,
    fov: number,
    camera: Vector3,
    viewMode: ViewMode = "front"
  ) {
    const { width, height } = getCanvasSize(ctx.canvas);
    const box = new Box3D(
      this.position,
      new Vector3(this.size, this.size, this.size)
    );
    const model = createBoxDrawModel({
      box,
      camera,
      canvasHeight: height,
      canvasWidth: width,
      fov,
      viewMode,
    });

    if (model) {
      for (const face of model.faces) {
        ctx.beginPath();
        ctx.moveTo(face.points[0].x, face.points[0].y);
        for (const point of face.points.slice(1)) {
          ctx.lineTo(point.x, point.y);
        }
        ctx.closePath();
        ctx.fillStyle = this.draggedParticles.length > 0
          ? canvasPalette.dragSelectionActive
          : canvasPalette.dragSelectionIdle;
        ctx.fill();
      }

      ctx.strokeStyle = canvasPalette.selectionFrame;
      ctx.lineWidth = 1.2;
      for (const edge of model.edges) {
        const a = model.projected[edge.a];
        const b = model.projected[edge.b];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (this.isDragging && this.dragStart) {
      const start = projectPoint({
        camera,
        canvasHeight: height,
        canvasWidth: width,
        fov,
        point: this.dragStart,
        viewMode,
      });
      const end = projectPoint({
        camera,
        canvasHeight: height,
        canvasWidth: width,
        fov,
        point: this.position,
        viewMode,
      });

      if (!start || !end) return;

      const angle = Math.atan2(end.y - start.y, end.x - start.x);
      const headLength = 8;

      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.lineTo(
        end.x - headLength * Math.cos(angle - Math.PI / 7),
        end.y - headLength * Math.sin(angle - Math.PI / 7)
      );
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(
        end.x - headLength * Math.cos(angle + Math.PI / 7),
        end.y - headLength * Math.sin(angle + Math.PI / 7)
      );
      ctx.strokeStyle = canvasPalette.dragVector;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}
