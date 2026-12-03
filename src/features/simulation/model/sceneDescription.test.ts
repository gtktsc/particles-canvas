import { describe, expect, it } from "vitest";
import { createDefaultSettings } from "@/features/simulation/model/SimulationSettingsContext";
import { FORCE_DEFINITIONS } from "@/features/simulation/model/forceDefinitions";
import { describeScene, getActiveForceTitles } from "@/features/simulation/model/sceneDescription";
import { DEFAULT_MESSAGES } from "@/i18n/messages";

describe("canvas text alternative", () => {
  it("describes the box, the particle counts, the forces and the state", () => {
    const settings = {
      ...createDefaultSettings(),
      electrons: 12,
      isPaused: true,
      neutrons: 0,
      protons: 1200,
      viewMode: "top" as const,
      worldHeight: 300,
      worldWidth: 400,
      worldZ: 200,
    };
    const text = describeScene(settings, DEFAULT_MESSAGES);

    expect(text).toContain("400 × 300 × 200 box with 1,212 particles");
    expect(text).toContain("1,200 positive, 12 negative and 0 neutral");
    expect(text).toContain(DEFAULT_MESSAGES.simulation.canvas.paused);
    expect(text).not.toMatch(/\{\w+\}/);
  });

  it("names the active forces and says when none are on", () => {
    const allOff = Object.fromEntries(
      FORCE_DEFINITIONS.map((force) => [force.enabledKey, false])
    );
    const settings = { ...createDefaultSettings(), ...allOff };

    expect(getActiveForceTitles(settings, DEFAULT_MESSAGES)).toEqual([]);
    expect(describeScene(settings, DEFAULT_MESSAGES)).toContain(
      DEFAULT_MESSAGES.simulation.canvas.noForces
    );

    const [first, second] = FORCE_DEFINITIONS;
    const twoOn = { ...settings, [first.enabledKey]: true, [second.enabledKey]: true };

    expect(getActiveForceTitles(twoOn, DEFAULT_MESSAGES)).toHaveLength(2);
    expect(describeScene(twoOn, DEFAULT_MESSAGES)).toContain(" and ");
  });
});
