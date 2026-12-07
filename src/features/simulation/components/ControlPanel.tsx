"use client";

import {
  Accordion,
  Button,
  Code,
  DescriptionList,
  FormField,
  Heading,
  RadioCard,
  SegmentedControl,
  Select,
  Switch,
  Text,
} from "@pixxl-tools/components";
import { ResetIcon } from "@pixxl-tools/components/icons";
import { useId, useMemo, type ReactNode } from "react";
import { ForceCard } from "@/features/simulation/components/ForceCard";
import { LiveReadouts } from "@/features/simulation/components/LiveReadouts";
import { MeasurementsPanel } from "@/features/simulation/components/MeasurementsPanel";
import { ValueSlider } from "@/features/simulation/components/ValueSlider";
import {
  createDefaultSettings,
  type ExampleLayoutId,
  type SimulationSettings,
  type ViewMode,
  useSimulationSettings,
} from "@/features/simulation/model/SimulationSettingsContext";
import { Vector3 } from "@/features/simulation/model/Vector3";
import {
  CONTROL_CONFIG,
  type ScalarControl,
  type VectorControl,
} from "@/features/simulation/model/controlConfig";
import { FORCE_DEFINITIONS } from "@/features/simulation/model/forceDefinitions";
import {
  createAllForcesDefaultPatch,
  createAllForcesDisabledPatch,
  createForceDefaultPatch,
} from "@/features/simulation/model/forcePatches";
import { FORCE_PRESETS, type ForcePreset } from "@/features/simulation/model/forcePresets";
import type {
  ForceCategory,
  ForceDefinition,
  ForceSlider,
} from "@/features/simulation/model/forceTypes";
import type { ParticleType } from "@/features/simulation/model/Particle";
import { getActiveForceTitles } from "@/features/simulation/model/sceneDescription";
import {
  createBooleanSettingPatch,
  createForceScalarSettingPatch,
  createScalarSettingPatch,
  createVectorSettingPatch,
  type BooleanSettingKey,
} from "@/features/simulation/model/settingsPatch";
import { messages } from "@/i18n/messages";

type SliderConfig = ScalarControl | VectorControl;

const panel = messages.simulation.panel;
const controls = messages.simulation.controls;
const forceLab = messages.simulation.forceLab;

const listFormat = new Intl.ListFormat("en-US", { style: "long", type: "conjunction" });

const FORCE_GROUPS = [
  "fields",
  "pairForces",
  "constraints",
  "contacts",
] as const satisfies readonly ForceCategory[];

const VIEW_MODES = ["front", "top", "side", "iso"] as const satisfies readonly ViewMode[];

const INITIAL_LAYOUTS = [
  "random",
  "beam",
  "ringOrbit",
  "twoBody",
  "springLine",
  "gasBox",
  "fallingColumn",
] as const satisfies readonly ExampleLayoutId[];

const PROBE_TYPES = ["proton", "electron", "neutron"] as const satisfies readonly ParticleType[];

const VIEW_OVERLAYS = [
  "showAxes",
  "showGrid",
  "showDepthShading",
  "showFieldVectors",
  "showPotentialHeatmap",
  "showVelocityVectors",
  "showForceVectors",
  "showParticleLabels",
  "showTrails",
] as const satisfies readonly BooleanSettingKey[];

function ControlGroup({ children, title }: { children: ReactNode; title: string }) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="site-control-group">
      <Heading as="h3" className="site-control-group-title" id={id} size="xs">
        {title}
      </Heading>
      {children}
    </section>
  );
}

function ResetButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <Button
      className="site-reset-button"
      leading={<ResetIcon aria-hidden size="sm" />}
      onClick={onClick}
      size="sm"
      variant="outline"
    >
      {children}
    </Button>
  );
}

function ExperimentSummary({ settings }: { settings: SimulationSettings }) {
  const headingId = useId();
  const preset =
    FORCE_PRESETS.find((candidate) => candidate.id === settings.activeExampleId) ??
    FORCE_PRESETS[0];
  const copy = forceLab.examples[preset.id];
  const activeForces = getActiveForceTitles(settings, messages);
  const presetForceIds = new Set<string>(preset.activeForces);
  const suggestedSliders = FORCE_DEFINITIONS.filter((force) => presetForceIds.has(force.id))
    .flatMap((force) =>
      (force.sliders as readonly ForceSlider[]).filter((slider) => !slider.advanced)
    )
    .map((slider) => forceLab.sliderLabels[slider.key])
    .filter((label, index, all) => all.indexOf(label) === index)
    .slice(0, 4);

  return (
    <section aria-labelledby={headingId} className="site-experiment">
      <Text as="span" className="site-eyebrow" size="sm" tone="muted">
        {panel.experiment}
      </Text>
      <Heading as="h2" id={headingId} size="sm">
        {copy.title}
      </Heading>
      <Code className="site-formula">{copy.formula}</Code>
      <Text size="sm">{copy.whatToNotice}</Text>
      <DescriptionList
        className="site-experiment-meta"
        items={[
          {
            id: "active",
            label: forceLab.currentExample.active,
            value:
              activeForces.length > 0
                ? listFormat.format(activeForces)
                : forceLab.currentExample.none,
          },
          {
            id: "try",
            label: forceLab.currentExample.try,
            value:
              suggestedSliders.length > 0
                ? listFormat.format(suggestedSliders)
                : forceLab.currentExample.fallbackSliders,
          },
        ]}
      />
    </section>
  );
}

export function ControlPanel() {
  const [settings, setSettings] = useSimulationSettings();
  const defaults = useMemo(() => createDefaultSettings(), []);
  const readoutsId = useId();

  const setBoolean = (key: BooleanSettingKey, value: boolean) =>
    setSettings(createBooleanSettingPatch(key, value));

  const renderSlider = (config: SliderConfig) => {
    const value =
      config.kind === "scalar" ? settings[config.key] : settings[config.key][config.axis];

    return (
      <ValueSlider
        key={`${config.key}-${config.kind === "vector" ? config.axis : ""}`}
        label={controls.fields[config.labelKey]}
        max={config.max}
        min={config.min}
        onValueChange={(next) =>
          setSettings(
            config.kind === "scalar"
              ? createScalarSettingPatch(config.key, next)
              : createVectorSettingPatch(settings, config.key, config.axis, next)
          )
        }
        step={config.step}
        unit={config.unit}
        value={value}
      />
    );
  };

  const applyPreset = (preset: ForcePreset) => {
    setSettings({
      ...createAllForcesDisabledPatch(),
      ...preset.settings,
      activeExampleId: preset.id,
      resetSignal: settings.resetSignal + 1,
    });
  };

  const resetForce = (force: ForceDefinition) =>
    setSettings(createForceDefaultPatch(force, defaults));

  const setViewMode = (viewMode: ViewMode) => {
    const distance = settings.fov;
    const cameraPosition =
      viewMode === "front"
        ? new Vector3(0, 0, -distance)
        : viewMode === "top"
          ? new Vector3(0, -distance, 0)
          : viewMode === "side"
            ? new Vector3(-distance, 0, 0)
            : new Vector3(0, 0, 0);

    setSettings({ cameraPosition, viewMode });
  };

  const items = [
    {
      id: "experiments",
      title: controls.sections.experiments,
      content: (
        <div
          aria-label={controls.sections.experiments}
          className="site-experiments"
          role="radiogroup"
        >
          {FORCE_PRESETS.map((preset) => {
            const copy = forceLab.examples[preset.id];

            return (
              <RadioCard
                checked={settings.activeExampleId === preset.id}
                description={copy.description}
                key={preset.id}
                name="experiment"
                onValueChange={() => applyPreset(preset)}
                size="sm"
                title={copy.title}
                value={preset.id}
              />
            );
          })}
        </div>
      ),
    },
    {
      id: "view",
      title: controls.sections.view,
      content: (
        <div className="site-control-stack">
          <FormField label={controls.viewMode}>
            <SegmentedControl
              className="site-view-modes"
              items={VIEW_MODES.map((id) => ({ id, label: forceLab.viewModes[id] }))}
              onValueChange={(value) => setViewMode(value as ViewMode)}
              size="sm"
              value={settings.viewMode}
            />
          </FormField>
          <ControlGroup title={controls.overlays}>
            <div className="site-switch-grid">
              {VIEW_OVERLAYS.map((key) => (
                <Switch
                  checked={settings[key]}
                  key={key}
                  label={forceLab.overlays[key]}
                  onCheckedChange={(checked) => setBoolean(key, checked)}
                />
              ))}
            </div>
          </ControlGroup>
          <ValueSlider
            disabled={!settings.showTrails}
            label={forceLab.fields.trailLength}
            max={180}
            min={0}
            onValueChange={(value) => setSettings({ trailLength: value })}
            step={5}
            unit={forceLab.fields.trailUnit}
            value={settings.trailLength}
          />
          <ResetButton
            onClick={() =>
              setSettings({
                cameraPosition: defaults.cameraPosition,
                fov: defaults.fov,
                viewMode: defaults.viewMode,
                zoom: defaults.zoom,
              })
            }
          >
            {controls.actions.resetView}
          </ResetButton>
        </div>
      ),
    },
    {
      id: "measurements",
      title: controls.sections.measurements,
      content: (
        <div className="site-control-stack">
          <div className="site-switch-grid">
            <Switch
              checked={settings.showGraphs}
              label={forceLab.overlays.showGraphs}
              onCheckedChange={(checked) => setBoolean("showGraphs", checked)}
            />
            <Switch
              checked={settings.probeEnabled}
              label={forceLab.overlays.probeEnabled}
              onCheckedChange={(checked) => setBoolean("probeEnabled", checked)}
            />
          </div>
          <FormField label={forceLab.selects.probeType}>
            <Select
              disabled={!settings.probeEnabled}
              onValueChange={(value) => setSettings({ probeParticleType: value })}
              options={PROBE_TYPES.map((value) => ({
                label: forceLab.probeTypes[value],
                value,
              }))}
              value={settings.probeParticleType}
            />
          </FormField>
          <MeasurementsPanel />
        </div>
      ),
    },
    {
      id: "particles",
      title: controls.sections.particles,
      content: (
        <div className="site-control-stack">
          <FormField label={forceLab.selects.initialLayout}>
            <Select
              onValueChange={(value) =>
                setSettings({
                  initialLayout: value,
                  resetSignal: settings.resetSignal + 1,
                })
              }
              options={INITIAL_LAYOUTS.map((value) => ({
                label: forceLab.initialLayouts[value],
                value,
              }))}
              value={settings.initialLayout}
            />
          </FormField>
          {CONTROL_CONFIG.particles.map(renderSlider)}
          <ResetButton
            onClick={() =>
              setSettings({
                electrons: defaults.electrons,
                neutrons: defaults.neutrons,
                protons: defaults.protons,
                resetSignal: settings.resetSignal + 1,
              })
            }
          >
            {controls.actions.resetParticles}
          </ResetButton>
        </div>
      ),
    },
    {
      id: "world",
      title: controls.sections.world,
      content: (
        <div className="site-control-stack">
          <ControlGroup title={controls.sections.box}>
            {CONTROL_CONFIG.world.map(renderSlider)}
            <ResetButton
              onClick={() =>
                setSettings({
                  fov: defaults.fov,
                  worldHeight: defaults.worldHeight,
                  worldWidth: defaults.worldWidth,
                  worldZ: defaults.worldZ,
                  zoom: defaults.zoom,
                })
              }
            >
              {controls.actions.resetWorld}
            </ResetButton>
          </ControlGroup>
          <ControlGroup title={controls.sections.center}>
            {CONTROL_CONFIG.center.map(renderSlider)}
            <ResetButton onClick={() => setSettings({ forceCenterPoint: new Vector3(0, 0, 0) })}>
              {controls.actions.resetCenter}
            </ResetButton>
          </ControlGroup>
          <ControlGroup title={controls.sections.camera}>
            {CONTROL_CONFIG.camera.map(renderSlider)}
            <ResetButton onClick={() => setSettings({ cameraPosition: defaults.cameraPosition })}>
              {controls.actions.resetCamera}
            </ResetButton>
          </ControlGroup>
        </div>
      ),
    },
    {
      id: "forces",
      title: controls.sections.physics,
      content: (
        <div className="site-control-stack">
          <ResetButton onClick={() => setSettings(createAllForcesDefaultPatch(defaults))}>
            {controls.actions.resetForces}
          </ResetButton>
          {FORCE_GROUPS.map((group) => (
            <ControlGroup key={group} title={forceLab.forceGroups[group]}>
              {FORCE_DEFINITIONS.filter((force) => force.category === group).map((force) => (
                <ForceCard
                  force={force}
                  key={force.id}
                  onReset={resetForce}
                  onScalarChange={(key, value) =>
                    setSettings(createForceScalarSettingPatch(key, value))
                  }
                  onToggle={setBoolean}
                  settings={settings}
                />
              ))}
            </ControlGroup>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="site-panel-content">
      <ExperimentSummary settings={settings} />
      <section aria-labelledby={readoutsId} className="site-readouts-section">
        <Heading as="h2" id={readoutsId} size="xs">
          {panel.readouts}
        </Heading>
        <LiveReadouts />
        <Text size="sm" tone="muted">
          {panel.readoutsNote}
        </Text>
      </section>
      <Accordion
        className="site-sections"
        defaultValue={["experiments"]}
        headingLevel={2}
        items={items}
        multiple
      />
    </div>
  );
}

