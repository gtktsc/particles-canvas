"use client";

import { Badge, Button, IconButton, Text, Tooltip } from "@pixxl-tools/components";
import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SettingsIcon,
  StepForwardIcon,
} from "@pixxl-tools/components/icons";
import { useSimulationActions } from "@/features/simulation/hooks/useSimulationActions";
import { useSimulationSettings } from "@/features/simulation/model/SimulationSettingsContext";
import { messages } from "@/i18n/messages";

const toolbar = messages.simulation.toolbar;

type SimulationToolbarProps = {
  controlsId?: string;
  controlsOpen: boolean;
  onOpenControls: () => void;
};

export function SimulationToolbar({
  controlsId,
  controlsOpen,
  onOpenControls,
}: SimulationToolbarProps) {
  const [settings] = useSimulationSettings();
  const { isPaused, restart, step, togglePause } = useSimulationActions();
  const experiment = messages.simulation.forceLab.examples[settings.activeExampleId].title;

  return (
    <div aria-label={toolbar.label} className="site-toolbar" role="group">
      <div className="site-toolbar-actions">
        <Tooltip content={toolbar.playPauseHint}>
          <Button
            aria-keyshortcuts="Space"
            className="site-play-button"
            leading={
              isPaused ? <PlayIcon aria-hidden size="sm" /> : <PauseIcon aria-hidden size="sm" />
            }
            onClick={togglePause}
            tone="primary"
          >
            {isPaused ? toolbar.play : toolbar.pause}
          </Button>
        </Tooltip>
        <Tooltip content={toolbar.stepHint}>
          <IconButton aria-keyshortcuts="." label={toolbar.step} onClick={step} variant="outline">
            {/* Frame step "▶|" (R2-070), the library's media icon next to Play / Pause. */}
            <StepForwardIcon aria-hidden size="sm" />
          </IconButton>
        </Tooltip>
        <Tooltip content={toolbar.restartHint}>
          <IconButton aria-keyshortcuts="R" label={toolbar.restart} onClick={restart} variant="outline">
            <RotateCcwIcon aria-hidden size="sm" />
          </IconButton>
        </Tooltip>
      </div>
      <div className="site-toolbar-status">
        <Badge size="sm" tone={isPaused ? "neutral" : "success"} variant="soft">
          {isPaused ? toolbar.paused : toolbar.running}
        </Badge>
        <Text as="span" className="site-toolbar-experiment" size="sm" tone="muted" truncate>
          {experiment}
        </Text>
      </div>
      <Button
        aria-controls={controlsOpen ? controlsId : undefined}
        aria-expanded={controlsOpen}
        aria-haspopup="dialog"
        className="site-controls-trigger"
        leading={<SettingsIcon aria-hidden size="sm" />}
        onClick={onOpenControls}
        variant="outline"
      >
        {toolbar.controls}
      </Button>
    </div>
  );
}
