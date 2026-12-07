"use client";

import { Stat } from "@pixxl-tools/components";
import { useSimulationStats } from "@/features/simulation/model/SimulationSettingsContext";
import { UNITS } from "@/features/simulation/model/units";
import { formatFixed, formatMeasurement } from "@/lib/format";
import { messages } from "@/i18n/messages";

const labels = messages.simulation.forceLab.stats;

function Value({ unit, value }: { unit?: string; value: string }) {
  return (
    <>
      {value}
      {unit ? <span className="site-unit">{unit}</span> : null}
    </>
  );
}

/**
 * Throttled readouts: the frame loop publishes stats at 4 Hz and only this
 * component subscribes, so the rest of the panel does not re-render.
 */
export function LiveReadouts() {
  const stats = useSimulationStats();

  const items = [
    { id: "particles", label: labels.particles, value: formatFixed(stats.particleCount) },
    { id: "forces", label: labels.forces, value: formatFixed(stats.activeForces) },
    {
      id: "fps",
      label: labels.fps,
      unit: UNITS.frameRate,
      // No reading yet (the first comes after a quarter second): a dash, not "0".
      value: stats.fps > 0 ? formatFixed(stats.fps) : "–",
    },
    {
      id: "speed",
      label: labels.averageSpeed,
      unit: UNITS.speed,
      value: formatMeasurement(stats.averageSpeed, 1),
    },
    {
      id: "kinetic",
      label: labels.kinetic,
      unit: UNITS.energy,
      value: formatMeasurement(stats.kineticEnergy, 1),
    },
    {
      id: "total",
      label: labels.totalEnergy,
      unit: UNITS.energy,
      value: formatMeasurement(stats.totalEnergy, 1),
    },
    {
      id: "momentum",
      label: labels.momentum,
      unit: UNITS.momentum,
      value: formatMeasurement(stats.momentum, 1),
    },
  ];

  return (
    <div className="site-readouts">
      {items.map((item) => (
        <Stat
          key={item.id}
          label={item.label}
          value={<Value unit={item.unit} value={item.value} />}
        />
      ))}
    </div>
  );
}
