import { describe, expect, it } from "vitest";
import { Mouse3D } from "@/features/simulation/model/Mouse3d";
import { Vector3 } from "@/features/simulation/model/Vector3";

// A 200 × 100 canvas (CSS pixels at ratio 1), camera straight in front.
function createMouse() {
  const canvas = { height: 100, width: 200 } as unknown as HTMLCanvasElement;

  return new Mouse3D(canvas, 1, 400, new Vector3(0, 0, -400));
}

describe("Mouse3D selection box", () => {
  it("follows the pointer", () => {
    const mouse = createMouse();
    mouse.setScreenPosition(150, 20);

    expect(mouse.position.x).toBeGreaterThan(0);
    expect(mouse.position.y).toBeLessThan(0);
  });

  it("goes back to the canvas centre when the pointer leaves (R2-070)", () => {
    const mouse = createMouse();
    mouse.setScreenPosition(150, 20);
    mouse.clearScreenPosition();

    expect(mouse.position.x).toBeCloseTo(0);
    expect(mouse.position.y).toBeCloseTo(0);

    // the next move still puts it under the pointer
    mouse.setScreenPosition(150, 20);
    expect(mouse.position.x).toBeGreaterThan(0);
  });

  it("stays under the pointer during a drag", () => {
    const mouse = createMouse();
    mouse.setScreenPosition(150, 20);
    const position = mouse.position.clone();

    mouse.startDrag([]);
    mouse.clearScreenPosition();
    expect(mouse.position).toEqual(position);

    mouse.endDrag();
    mouse.clearScreenPosition();
    expect(mouse.position.x).toBeCloseTo(0);
  });
});
