import { formatMessage } from "@pixxl-tools/components/server";
import { FORCE_DEFINITIONS } from "@/features/simulation/model/forceDefinitions";
import type { SimulationSettings } from "@/features/simulation/model/SimulationSettingsContext";
import { formatFixed } from "@/lib/format";
import { SITE_LOCALE } from "@/lib/site";
import type { AppMessages } from "@/i18n/types";

type SceneSettings = Pick<
  SimulationSettings,
  | "activeExampleId"
  | "electrons"
  | "isPaused"
  | "neutrons"
  | "protons"
  | "viewMode"
  | "worldHeight"
  | "worldWidth"
  | "worldZ"
> &
  Partial<SimulationSettings>;

const listFormat = new Intl.ListFormat(SITE_LOCALE, {
  style: "long",
  type: "conjunction",
});

/** Names of the forces that are switched on, in panel order. */
export function getActiveForceTitles(
  settings: Partial<SimulationSettings>,
  messages: AppMessages
): string[] {
  const forceLab = messages.simulation.forceLab;

  return FORCE_DEFINITIONS.filter((force) => settings[force.enabledKey]).map(
    (force) => forceLab.forces[force.id].title
  );
}

/**
 * Text alternative for the canvas: what is on screen, in one paragraph.
 * It changes with the settings, not with every frame.
 */
export function describeScene(settings: SceneSettings, messages: AppMessages): string {
  const canvas = messages.simulation.canvas;
  const forceLab = messages.simulation.forceLab;
  const forces = getActiveForceTitles(settings, messages);
  const count = settings.electrons + settings.protons + settings.neutrons;

  return formatMessage(
    canvas.description,
    {
      count: formatFixed(count),
      depth: formatFixed(settings.worldZ),
      experiment: forceLab.examples[settings.activeExampleId].title,
      forces: forces.length > 0 ? listFormat.format(forces) : canvas.noForces,
      height: formatFixed(settings.worldHeight),
      negative: formatFixed(settings.electrons),
      neutral: formatFixed(settings.neutrons),
      positive: formatFixed(settings.protons),
      state: settings.isPaused ? canvas.paused : canvas.running,
      view: forceLab.viewModes[settings.viewMode],
      width: formatFixed(settings.worldWidth),
    },
    SITE_LOCALE
  );
}
