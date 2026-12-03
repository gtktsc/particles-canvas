import type { ForceScalarSettingKey } from "@/features/simulation/model/forceTypes";

/**
 * Toy units shown next to readouts: u is the length unit of the world box,
 * m the mass of a negative particle, s seconds of simulated time.
 */
export const UNITS = {
  acceleration: "u/s²",
  angularMomentum: "m·u²/s",
  energy: "m·u²/s²",
  frameRate: "fps",
  length: "u",
  momentum: "m·u/s",
  speed: "u/s",
  zoom: "×",
} as const;

/**
 * Units for force constants that have a plain physical dimension. Strengths
 * and coefficients are toy-model constants and stay unitless.
 */
export const FORCE_SLIDER_UNITS: Partial<Record<ForceScalarSettingKey, string>> = {
  buoyancyStrength: UNITS.acceleration,
  centralGravitySoftening: UNITS.length,
  chargeRange: UNITS.length,
  chargeSoftening: UNITS.length,
  defaultElectronRadius: UNITS.length,
  fluidSurfaceY: UNITS.length,
  gravityRange: UNITS.length,
  gravitySoftening: UNITS.length,
  lennardJonesRadius: UNITS.length,
  lennardJonesRange: UNITS.length,
  mediumVelocityX: UNITS.speed,
  mediumVelocityY: UNITS.speed,
  mediumVelocityZ: UNITS.speed,
  nuclearRange: UNITS.length,
  pairSpringRange: UNITS.length,
  pairSpringRestLength: UNITS.length,
  pointChargeSoftening: UNITS.length,
  uniformFieldX: UNITS.acceleration,
  uniformFieldY: UNITS.acceleration,
  uniformFieldZ: UNITS.acceleration,
};
