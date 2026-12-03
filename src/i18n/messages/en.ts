import { simulationForceLabMessages } from "@/i18n/messages/forceLab";

export const enMessages = {
  shell: {
    navLabel: "Main navigation",
    about: "About",
    /** 404 secondary action and the phone "jump below the canvas" link. */
    aboutSandbox: "About this sandbox",
    source: "Source code",
    footerLinksLabel: "More",
  },
  about: {
    title: "About particles-canvas",
    intro:
      "particles-canvas is a sandbox for building intuition about force laws. Pick an experiment, turn forces on and off, change their constants and watch the particles respond in 3D. Everything runs on your device with the Canvas 2D API; nothing is uploaded.",
    honesty:
      "Units are toy units and the model is simplified on purpose: it is stable and honest about its limits, not a calibrated atomic, molecular or orbital simulator.",
    pointerTitle: "Mouse, touch and pen",
    pointer: {
      drag: "Press and drag on the canvas to fling the particles inside the green selection box.",
      probe:
        "With the probe on, a press places the probe instead; its readings appear under Measurements.",
      phone:
        "On a phone, open Controls for the settings and resize the sheet with its handle.",
    },
    keyboardTitle: "Keyboard shortcuts",
    keyboardNote:
      "Shortcuts work while focus is not in a control. The arrow keys and W/S act when the canvas has focus.",
    shortcuts: {
      togglePause: "Play or pause",
      step: "Advance one frame",
      reset: "Restart the experiment",
      depth: "Move the selection box along the depth axis",
      size: "Grow or shrink the selection box",
    },
    motionTitle: "Reduced motion",
    motion:
      "If your system asks for reduced motion, the simulation starts paused and moves only when you press Play or Step.",
    legendTitle: "Color legend",
    legend: {
      positive: "Red particles carry a positive charge.",
      negative: "Blue particles carry a negative charge.",
      neutral: "Gray particles are neutral.",
      axes: "The X, Y and Z axes are red, green and blue.",
      vectors: "Amber arrows show velocity; violet arrows show acceleration.",
      heatmap: "In the potential heatmap, orange is positive and blue is negative potential.",
    },
  },
  simulation: {
    heading: "Particle forces sandbox",
    canvas: {
      label: "Particle simulation",
      description:
        "{view} view of a {width} × {height} × {depth} box with {count} particles: {positive} positive, {negative} negative and {neutral} neutral. Experiment: {experiment}. Active forces: {forces}. {state}",
      running: "The simulation is running.",
      paused: "The simulation is paused.",
      noForces: "none",
    },
    toolbar: {
      label: "Simulation",
      play: "Play",
      pause: "Pause",
      playPauseHint: "Play or pause (Space)",
      step: "Step",
      stepHint: "Advance one frame (.)",
      restart: "Restart",
      restartHint: "Restart the experiment (R)",
      controls: "Controls",
      running: "Running",
      paused: "Paused",
    },
    reducedMotion: {
      title: "Paused for reduced motion",
      body: "Your system asks for reduced motion, so the simulation starts paused. Press Play when you are ready, or Step to advance one frame at a time.",
      dismiss: "Dismiss",
    },
    panel: {
      title: "Controls",
      experiment: "Current experiment",
      readouts: "Live readouts",
      readoutsNote:
        "Updated four times a second. Toy units: u is a length and m the mass of a negative particle.",
    },
    controls: {
      sections: {
        experiments: "Experiments",
        view: "View",
        measurements: "Measurements",
        particles: "Particles",
        world: "World and camera",
        box: "Box size",
        center: "Force center",
        camera: "Camera position",
        physics: "Forces",
      },
      actions: {
        resetWorld: "Reset box",
        resetCenter: "Reset force center",
        resetCamera: "Reset camera",
        resetParticles: "Reset particles",
        resetView: "Reset view",
        resetForces: "Reset all forces",
      },
      fields: {
        width: "Width",
        height: "Height",
        depth: "Depth",
        fov: "Field of view",
        zoom: "Zoom",
        x: "X",
        y: "Y",
        z: "Z",
        electrons: "Negative",
        protons: "Positive",
        neutrons: "Neutral",
      },
      viewMode: "View direction",
      overlays: "Overlays",
    },
    forceLab: simulationForceLabMessages,
  },
} as const;
