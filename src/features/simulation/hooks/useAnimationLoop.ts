import { CanvasRefs } from "@/features/simulation/hooks/useSimulationRefs";
import { getPhysicsFrameSteps } from "@/features/simulation/model/frameStep";
import { DT_SECONDS } from "@/features/simulation/model/physicsConstants";
import { pushSimulationHistory } from "@/features/simulation/model/simulationHistory";
import { calculateSimulationStats } from "@/features/simulation/model/simulationStats";
import {
  STATS_PUBLISH_INTERVAL_MS,
  type StatsStore,
} from "@/features/simulation/model/statsStore";
import {
  getCanvasPixelRatio,
  getCanvasSize,
} from "@/features/simulation/renderer/canvasSize";
import { drawFps, calculateFps, getFpsWindowMs } from "@/features/simulation/renderer/fps";
import { drawSimulationOverlays } from "@/features/simulation/renderer/overlays";
import {
  createParticleDrawGroups,
  drawParticleTrails,
  drawParticleVectors,
  drawParticleGroups,
  sortParticlesByDepth,
} from "@/features/simulation/renderer/particles";
import { drawProbe } from "@/features/simulation/renderer/world";
import { canvasPalette } from "@/features/simulation/renderer/palette";
import { getSceneFitScale } from "@/features/simulation/renderer/sceneFit";
import { useCallback } from "react";

type useAnimationLoopProps = {
  refs: CanvasRefs;
  initialize: (_canvas: HTMLCanvasElement) => void;
  statsStore: StatsStore;
};

export function useAnimationLoop({
  refs,
  initialize,
  statsStore,
}: useAnimationLoopProps) {
  const animate = useCallback((ctx: CanvasRenderingContext2D) => {
    const settings = refs.settingsRef.current;
    if (!settings) return;

    const { width, height } = getCanvasSize(ctx.canvas);
    const pixelRatio = getCanvasPixelRatio(ctx.canvas);

    if (
      !refs.particlesRef.current ||
      !refs.physicsRef.current ||
      !refs.mouseRef.current ||
      !refs.worldRef.current
    ) {
      initialize(ctx.canvas);
    }

    const particles = refs.particlesRef.current ?? [];
    const physics = refs.physicsRef.current;
    const mouse = refs.mouseRef.current;
    const world = refs.worldRef.current;
    if (!physics || !mouse || !world) return;

    physics.settings = settings;
    // The user's zoom times the canvas fit, so the scene fills large canvases.
    const zoom = settings.zoom * getSceneFitScale(width, height);
    mouse.updateView(zoom, settings.fov, settings.cameraPosition);

    // Draw in CSS pixels on a device-pixel backing store.
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.fillStyle = canvasPalette.canvasBackground;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);

    const now = performance.now();
    const delta = now - refs.lastFpsTime.current;
    if (delta >= getFpsWindowMs(refs.smoothedFps.current)) {
      refs.smoothedFps.current = calculateFps(refs.frameCount.current, delta);
      refs.frameCount.current = 0;
      refs.lastFpsTime.current = now;
    }

    const center = settings.forceCenterPoint;

    refs.frameCount.current++;

    drawSimulationOverlays({ ctx, physics, settings, world });

    const singleStepRequested =
      settings.stepSignal !== refs.lastStepSignal.current;
    if (singleStepRequested) {
      refs.lastStepSignal.current = settings.stepSignal;
    }

    const runPhysicsStep = () => {
      physics.step({
        bounds: {
          width: settings.worldWidth,
          height: settings.worldHeight,
          depth: settings.worldZ,
        },
        center,
        dtSeconds: DT_SECONDS,
        particles,
      });
    };

    const physicsFrame = getPhysicsFrameSteps({
      accumulator: refs.physicsAccumulator.current,
      isPaused: settings.isPaused,
      lastTime: refs.lastPhysicsTime.current,
      now,
      singleStepRequested,
    });
    refs.physicsAccumulator.current = physicsFrame.accumulator;
    refs.lastPhysicsTime.current = physicsFrame.lastTime;

    for (let i = 0; i < physicsFrame.steps; i++) {
      runPhysicsStep();
    }

    if (
      refs.frameCount.current % 4 === 0 ||
      refs.sortedParticlesRef.current.length !== particles.length
    ) {
      refs.sortedParticlesRef.current = sortParticlesByDepth(
        particles,
        settings.cameraPosition,
        settings.viewMode
      );
    }

    if (settings.showTrails && settings.trailLength > 0) {
      drawParticleTrails({
        cameraPosition: settings.cameraPosition,
        ctx,
        fov: settings.fov,
        height,
        particles,
        trailHistory: refs.trailHistoryRef.current,
        trailLength: settings.trailLength,
        viewMode: settings.viewMode,
        width,
      });
    } else {
      refs.trailHistoryRef.current.clear();
    }

    drawParticleGroups(
      ctx,
      createParticleDrawGroups({
        cameraPosition: settings.cameraPosition,
        fov: settings.fov,
        height,
        particles: refs.sortedParticlesRef.current,
        showDepthShading: settings.showDepthShading,
        showLabels: settings.showParticleLabels,
        viewMode: settings.viewMode,
        width,
      })
    );

    if (settings.showVelocityVectors) {
      drawParticleVectors({
        cameraPosition: settings.cameraPosition,
        color: canvasPalette.velocityVector,
        ctx,
        fov: settings.fov,
        height,
        particles: refs.sortedParticlesRef.current,
        scale: 0.12,
        viewMode: settings.viewMode,
        vector: (particle) => particle.velocity,
        width,
      });
    }

    if (settings.showForceVectors) {
      drawParticleVectors({
        cameraPosition: settings.cameraPosition,
        color: canvasPalette.forceVector,
        ctx,
        fov: settings.fov,
        height,
        particles: refs.sortedParticlesRef.current,
        scale: 0.02,
        viewMode: settings.viewMode,
        vector: (particle) => particle.lastAcceleration,
        width,
      });
    }

    if (settings.probeEnabled) {
      drawProbe({
        camera: settings.cameraPosition,
        ctx,
        fov: settings.fov,
        physics,
        point: settings.probePoint,
        testParticleType: settings.probeParticleType,
        viewMode: settings.viewMode,
      });
    }

    mouse.render(ctx, settings.fov, settings.cameraPosition, settings.viewMode);
    ctx.restore();

    // Paused, the loop stops after this frame: nothing moves until a setting, the size, the
    // theme or the pointer changes, and those draw a frame on demand (`wake` / `redraw`).
    const idle = settings.isPaused;
    if (idle) {
      refs.requestRef.current = 0;
      // no frame rate while no frames run: the readout shows a dash, the canvas nothing
      refs.smoothedFps.current = 0;
      refs.frameCount.current = 0;
    } else {
      refs.requestRef.current = requestAnimationFrame(() => animate(ctx));
    }

    drawFps(ctx, refs.smoothedFps.current);

    // Readouts are React state: publish them a few times a second, never per frame, and
    // once more when the loop stops, so they show the last state (after Step, for example).
    if (idle || now - refs.lastStatsTime.current >= STATS_PUBLISH_INTERVAL_MS) {
      refs.lastStatsTime.current = now;
      const potentialEnergy = physics.estimatePotentialEnergy(particles);
      const probeAcceleration = physics.sampleAccelerationAt(
        settings.probePoint,
        settings.probeParticleType
      );
      const probePotential = physics.samplePotentialAt(
        settings.probePoint,
        settings.probeParticleType
      );
      const nextStats = calculateSimulationStats({
        fps: refs.smoothedFps.current,
        particles,
        potentialEnergy,
        probeAcceleration,
        probePotential,
        settings,
      });
      const history = pushSimulationHistory(refs.statsHistoryRef.current, {
        angularMomentum: nextStats.angularMomentum,
        averageSpeed: nextStats.averageSpeed,
        kineticEnergy: nextStats.kineticEnergy,
        momentum: nextStats.momentum,
        potentialEnergy: nextStats.potentialEnergy,
        time: now / 1000,
        totalEnergy: nextStats.totalEnergy,
      });
      refs.statsHistoryRef.current = history;
      statsStore.publish({ ...nextStats, history });
    }
  }, [initialize, refs, statsStore]);

  return { animate };
}
