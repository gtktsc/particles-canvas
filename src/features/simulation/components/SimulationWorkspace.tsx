"use client";

import {
  Alert,
  Button,
  Container,
  Link,
  ResponsiveInspectorPanel,
} from "@pixxl-tools/components";
import { ArrowDownIcon } from "@pixxl-tools/components/icons";
import { useState } from "react";
import { ControlPanel } from "@/features/simulation/components/ControlPanel";
import { ParticleCanvas } from "@/features/simulation/components/ParticleCanvas";
import { SimulationToolbar } from "@/features/simulation/components/SimulationToolbar";
import {
  useSimulationSettings,
  useStartedPausedForReducedMotion,
} from "@/features/simulation/model/SimulationSettingsContext";
import { messages } from "@/i18n/messages";

function ReducedMotionNotice() {
  const startedPaused = useStartedPausedForReducedMotion();
  const [settings] = useSimulationSettings();
  const [dismissed, setDismissed] = useState(false);
  const copy = messages.simulation.reducedMotion;

  // Shown until the visitor starts the simulation or dismisses the note.
  if (!startedPaused || dismissed || !settings.isPaused) {
    return null;
  }

  return (
    <Alert
      actions={
        <Button onClick={() => setDismissed(true)} size="sm" variant="ghost">
          {copy.dismiss}
        </Button>
      }
      className="site-motion-notice"
      live
      title={copy.title}
      tone="info"
    >
      {copy.body}
    </Alert>
  );
}

/**
 * Toolbar and canvas on the left; controls in a side panel from 768 px and,
 * below that or on a phone in landscape, in the library's bottom sheet
 * (opened from the toolbar). The sheet's defaults suit this page: it opens at
 * 65 % and remembers the height picked (R2-017), and it is non-modal, so the
 * canvas and toolbar stay usable and touching them does not close it
 * (R2-074).
 *
 * In sheet mode the canvas is capped below the screen height (globals.css)
 * so a swipe beside or below it scrolls the page (R2-018), and a link leads
 * past it to the About section.
 */
export function SimulationWorkspace() {
  const [controlsOpen, setControlsOpen] = useState(false);
  const panel = messages.simulation.panel;

  return (
    <Container className="site-workspace" gutter maxWidth="full" padding="none">
      <div className="site-stage-column">
        <SimulationToolbar
          controlsOpen={controlsOpen}
          onOpenControls={() => setControlsOpen(true)}
        />
        <ReducedMotionNotice />
        <div className="site-stage">
          <ParticleCanvas />
        </div>
        <Link className="site-about-link" href="#about">
          {messages.shell.aboutSandbox}
          <ArrowDownIcon aria-hidden size="sm" />
        </Link>
      </div>
      <ResponsiveInspectorPanel
        aria-label={panel.title}
        className="site-inspector"
        onOpenChange={setControlsOpen}
        open={controlsOpen}
        padding="none"
        title={panel.title}
        trigger={null}
      >
        <ControlPanel />
      </ResponsiveInspectorPanel>
    </Container>
  );
}
