import { describe, expect, it } from "vitest";
import { Box3D } from "@/features/simulation/model/Box3d";
import { createDefaultSettings } from "@/features/simulation/model/SimulationSettingsContext";
import { Physics } from "@/features/simulation/model/Physics";
import { Vector3 } from "@/features/simulation/model/Vector3";
import { projectPoint } from "@/features/simulation/renderer/projection";
import { createBoxDrawModel, placeLabel } from "@/features/simulation/renderer/world";

describe("world renderer model", () => {
  it("culls points behind the camera plane", () => {
    expect(
      projectPoint({
        camera: new Vector3(0, 0, 0),
        canvasHeight: 100,
        canvasWidth: 100,
        fov: 400,
        point: new Vector3(0, 0, -500),
        viewMode: "front",
      })
    ).toBeNull();
  });

  it("builds ordered box faces and all twelve edges", () => {
    const model = createBoxDrawModel({
      box: new Box3D(new Vector3(0, 0, 0), new Vector3(100, 100, 100)),
      camera: new Vector3(0, 0, -400),
      canvasHeight: 500,
      canvasWidth: 500,
      fov: 400,
      viewMode: "front",
    });

    expect(model?.edges).toHaveLength(12);
    expect(model?.faces).toHaveLength(6);
    expect(model?.faces[0].depth).toBeGreaterThanOrEqual(model?.faces[1].depth ?? 0);
  });

  it("projects probe points across view modes", () => {
    for (const viewMode of ["front", "top", "side", "iso"] as const) {
      expect(
        projectPoint({
          camera: new Vector3(0, 0, -400),
          canvasHeight: 500,
          canvasWidth: 500,
          fov: 400,
          point: new Vector3(20, 30, 40),
          viewMode,
        })
      ).not.toBeNull();
    }
  });

  it("keeps potential heatmap samples finite", () => {
    const settings = createDefaultSettings();
    settings.centerSpringEnabled = true;
    settings.centralGravityEnabled = true;
    settings.pointChargeFieldEnabled = true;
    const physics = new Physics(settings);

    expect(
      Number.isFinite(physics.samplePotentialAt(new Vector3(0.01, 0, 0), "proton"))
    ).toBe(true);
  });

  it("puts a label below right of its marker, or the next free spot around it", () => {
    const label = { anchor: { x: 100, y: 100 }, gap: 8, height: 12, width: 40 };
    expect(placeLabel({ ...label, avoid: [] })).toEqual({ height: 12, width: 40, x: 108, y: 108 });

    // an axis name right below the marker: the label moves to the left
    const below = { height: 12, width: 10, x: 110, y: 112 };
    expect(placeLabel({ ...label, avoid: [below] })).toMatchObject({ x: 52, y: 108 });

    // every spot taken: below right
    const everywhere = { height: 200, width: 200, x: 0, y: 0 };
    expect(placeLabel({ ...label, avoid: [everywhere] })).toMatchObject({ x: 108, y: 108 });
  });
});
