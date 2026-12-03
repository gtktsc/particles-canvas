export { SimulationWorkspace } from "@/features/simulation/components/SimulationWorkspace";
export {
  SimulationSettingsProvider,
  useSimulationSettings,
  useSimulationStats,
} from "@/features/simulation/model/SimulationSettingsContext";
export type { SimulationSettings } from "@/features/simulation/model/SimulationSettingsContext";
export type {
  ControlConfig,
  ScalarControl,
  VectorAxis,
  VectorControl,
  VectorSettingKey,
} from "@/features/simulation/model/controlConfig";
export type {
  ForceEnabledKey,
  ForcePresetId,
  ForceScalarSettingKey,
} from "@/features/simulation/model/forceTypes";
