"use client";

import { Accordion, Button, Code, Switch, Text } from "@pixxl-tools/components";
import { formatMessage } from "@pixxl-tools/components/server";
import { ValueSlider } from "@/features/simulation/components/ValueSlider";
import type {
  ForceDefinition,
  ForceEnabledKey,
  ForceScalarSettingKey,
  ForceSlider,
} from "@/features/simulation/model/forceTypes";
import type { SimulationSettings } from "@/features/simulation/model/SimulationSettingsContext";
import { FORCE_SLIDER_UNITS } from "@/features/simulation/model/units";
import { messages } from "@/i18n/messages";

type ForceCardProps = {
  force: ForceDefinition;
  onReset: (_force: ForceDefinition) => void;
  onScalarChange: (_key: ForceScalarSettingKey, _value: number) => void;
  onToggle: (_key: ForceEnabledKey, _enabled: boolean) => void;
  settings: SimulationSettings;
};

const forceLab = messages.simulation.forceLab;

export function ForceCard({
  force,
  onReset,
  onScalarChange,
  onToggle,
  settings,
}: ForceCardProps) {
  const forceCopy = forceLab.forces[force.id];
  const enabled = Boolean(settings[force.enabledKey]);
  const primarySliders = force.sliders.filter((slider) => !slider.advanced);
  const advancedSliders = force.sliders.filter((slider) => slider.advanced);
  const renderSlider = (slider: ForceSlider) => (
    <ValueSlider
      disabled={!enabled}
      key={slider.key}
      label={forceLab.sliderLabels[slider.key]}
      max={slider.max}
      min={slider.min}
      onValueChange={(value) => onScalarChange(slider.key, value)}
      step={slider.step}
      unit={FORCE_SLIDER_UNITS[slider.key]}
      value={Number(settings[slider.key])}
    />
  );

  return (
    <article className="site-force-card" data-enabled={enabled || undefined}>
      <div className="site-force-card-header">
        <Switch
          checked={enabled}
          label={forceCopy.title}
          onCheckedChange={(checked) => onToggle(force.enabledKey, checked)}
        />
        <Button
          aria-label={formatMessage(forceLab.forceCard.resetLabel, {
            force: forceCopy.title,
          })}
          onClick={() => onReset(force)}
          size="sm"
          variant="ghost"
        >
          {forceLab.forceCard.reset}
        </Button>
      </div>
      <Code className="site-formula">{forceCopy.formula}</Code>
      <Text size="sm" tone="muted">
        {forceCopy.description}
      </Text>
      {primarySliders.map(renderSlider)}
      {advancedSliders.length > 0 ? (
        <Accordion
          className="site-advanced"
          headingLevel={4}
          title={forceLab.forceCard.advanced}
        >
          <div className="site-control-stack">{advancedSliders.map(renderSlider)}</div>
        </Accordion>
      ) : null}
    </article>
  );
}
