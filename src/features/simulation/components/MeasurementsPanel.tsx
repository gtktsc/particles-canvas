"use client";

import { Code, DescriptionList, Text } from "@pixxl-tools/components";
import { useEffect, useRef } from "react";
import { useCanvasPalette } from "@/features/simulation/hooks/useCanvasPalette";
import {
  useSimulationSettings,
  useSimulationStats,
} from "@/features/simulation/model/SimulationSettingsContext";
import type { SimulationHistorySample } from "@/features/simulation/model/simulationHistory";
import {
  getCanvasPixelRatio,
  resizeCanvas,
} from "@/features/simulation/renderer/canvasSize";
import {
  canvasPalette,
  type CanvasPalette,
} from "@/features/simulation/renderer/palette";
import { formatMeasurement, formatVector, withUnit } from "@/lib/format";
import { UNITS } from "@/features/simulation/model/units";
import { messages } from "@/i18n/messages";

const labels = messages.simulation.forceLab.measurements;

const SERIES = [
  { colorKey: "graphTotalEnergy", key: "totalEnergy" },
  { colorKey: "graphAverageSpeed", key: "averageSpeed" },
  { colorKey: "graphMomentum", key: "momentum" },
  { colorKey: "graphAngularMomentum", key: "angularMomentum" },
] as const satisfies readonly {
  colorKey: keyof CanvasPalette;
  key: keyof typeof labels.series & keyof SimulationHistorySample;
}[];

const GRAPH_HEIGHT = 168;

function drawGraphs(
  ctx: CanvasRenderingContext2D,
  history: SimulationHistorySample[],
  width: number,
  height: number,
  pixelRatio: number
) {
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = canvasPalette.graphBackground;
  ctx.fillRect(0, 0, width, height);

  const rowHeight = height / SERIES.length;

  SERIES.forEach((series, row) => {
    const top = row * rowHeight;
    const middle = top + rowHeight / 2;

    ctx.strokeStyle = canvasPalette.graphGridLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, middle);
    ctx.lineTo(width, middle);
    ctx.stroke();

    if (history.length < 2) return;

    const values = history.map((sample) => sample[series.key]);
    const max = Math.max(...values.map((value) => Math.abs(value)), 1);

    ctx.strokeStyle = canvasPalette[series.colorKey];
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    values.forEach((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = middle - (value / max) * (rowHeight * 0.42);

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();
  });
}

function LiveGraphs() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stats = useSimulationStats();
  const paletteKey = useCanvasPalette();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const width = canvas.clientWidth;
    if (width === 0) return;

    resizeCanvas(canvas, width, GRAPH_HEIGHT, window.devicePixelRatio);
    drawGraphs(ctx, stats.history, width, GRAPH_HEIGHT, getCanvasPixelRatio(canvas));
  }, [paletteKey, stats.history]);

  return (
    <figure className="site-graphs">
      <canvas
        aria-label={labels.graphLabel}
        className="site-graphs-canvas"
        height={GRAPH_HEIGHT}
        ref={canvasRef}
        role="img"
      />
      <figcaption>
        <ul className="site-graph-legend" role="list">
          {SERIES.map((series) => (
            <li data-series={series.key} key={series.key}>
              {labels.series[series.key]}
            </li>
          ))}
        </ul>
        {stats.history.length < 2 ? (
          <Text size="sm" tone="muted">
            {labels.graphEmpty}
          </Text>
        ) : null}
      </figcaption>
    </figure>
  );
}

/** Energy, momentum and probe readings (4 Hz); only this subtree re-renders. */
export function MeasurementsPanel() {
  const [settings] = useSimulationSettings();
  const stats = useSimulationStats();

  const items = [
    {
      id: "potential",
      label: labels.potential,
      value: withUnit(formatMeasurement(stats.potentialEnergy, 1), UNITS.energy),
    },
    {
      id: "total",
      label: labels.totalEnergy,
      value: withUnit(formatMeasurement(stats.totalEnergy, 1), UNITS.energy),
    },
    {
      id: "momentum",
      label: labels.momentum,
      value: withUnit(formatMeasurement(stats.momentum, 1), UNITS.momentum),
    },
    {
      id: "angular",
      label: labels.angularMomentum,
      value: withUnit(
        formatMeasurement(stats.angularMomentum, 1),
        UNITS.angularMomentum
      ),
    },
  ];

  const probeItems = settings.probeEnabled
    ? [
        {
          id: "probe-position",
          label: labels.probePoint,
          value: <Code>{withUnit(formatVector(settings.probePoint, 0), UNITS.length)}</Code>,
        },
        {
          id: "probe-acceleration",
          label: labels.probeAcceleration,
          value: (
            <Code>
              {withUnit(formatVector(stats.probeAcceleration, 1), UNITS.acceleration)}
            </Code>
          ),
        },
        {
          id: "probe-potential",
          label: labels.probePotential,
          value: withUnit(formatMeasurement(stats.probePotential, 1), UNITS.energy),
        },
      ]
    : [];

  return (
    <div className="site-measurements">
      {settings.showGraphs ? <LiveGraphs /> : null}
      <DescriptionList className="site-numbers" items={[...items, ...probeItems]} />
      {settings.probeEnabled ? (
        <Text size="sm" tone="muted">
          {labels.probeHint}
        </Text>
      ) : null}
    </div>
  );
}
