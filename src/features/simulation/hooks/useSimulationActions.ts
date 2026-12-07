"use client";

import { useMemo } from "react";
import { useSimulationSettings } from "@/features/simulation/model/SimulationSettingsContext";

/** Play/pause, single step and restart, shared by the toolbar and the keyboard shortcuts. */
export function useSimulationActions() {
  const [settings, setSettings] = useSimulationSettings();
  const { isPaused, resetSignal, stepSignal } = settings;

  return useMemo(
    () => ({
      isPaused,
      restart: () => setSettings({ resetSignal: resetSignal + 1 }),
      step: () => setSettings({ isPaused: true, stepSignal: stepSignal + 1 }),
      togglePause: () => setSettings({ isPaused: !isPaused }),
    }),
    [isPaused, resetSignal, setSettings, stepSignal]
  );
}
