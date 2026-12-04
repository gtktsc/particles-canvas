# particles-canvas

Interactive 3D particle forces sandbox: turn force laws on and off, change their constants and watch particles respond. Live at [particles-canvas.gtktsc.com](https://particles-canvas.gtktsc.com).

It runs entirely in the browser with the Canvas 2D API. Units are toy units and the model is simplified on purpose: it is stable and honest about its limits, not a calibrated atomic, molecular or orbital simulator.

## Using it

- **Experiments** – pick a preset (free motion, electric field deflection, orbit attempt, Lennard-Jones gas, …). The panel shows its formula, what to notice and which sliders to try.
- **Controls** – a side panel on wide screens and a resizable bottom sheet on phones, also in landscape (open it with **Controls** in the toolbar; it opens at 65 % of the screen and remembers the height you drag it to; the canvas stays live and usable while it is open). Sections: Experiments, View, Measurements, Particles, World and camera, Forces.
- **Pointer** – press and drag on the canvas with a mouse, finger or pen to fling the particles inside the green selection box; it returns to the centre when the pointer leaves or the finger lifts. With the probe on, a press places the probe instead. On touch screens the canvas takes at most 58 % of the screen height, so a swipe beside or below it scrolls the page.
- **Scene size** – the scene scales with the canvas (the box fills most of it at any size); the Zoom slider multiplies that.
- **Live readouts** – particles, active forces, frame rate, average speed, kinetic energy, total energy and momentum, refreshed four times a second.
- **Measurements** – live graphs of total energy, average speed, momentum and angular momentum, plus a probe that reports position, acceleration and potential energy for a chosen test particle.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| <kbd>Space</kbd> or <kbd>K</kbd> | Play or pause |
| <kbd>.</kbd> | Advance one frame |
| <kbd>R</kbd> | Restart the experiment |
| <kbd>↑</kbd> <kbd>↓</kbd> | Move the selection box along the depth axis (canvas focused) |
| <kbd>W</kbd> <kbd>S</kbd> | Grow or shrink the selection box (canvas focused) |

Shortcuts are ignored while focus is in a control (sliders, switches, selects, buttons, the controls sheet), so they never fight with typing or slider arrows.

### Accessibility and motion

- The canvas is focusable, has an accessible name and a text alternative that describes the box, the particle counts, the experiment, the active forces and whether the simulation is running.
- If the system asks for reduced motion, the simulation starts paused and says so; it moves only when you press Play or Step.
- The simulation pauses while the tab is hidden.
- Light and dark themes (or follow the system); the canvas colors come from the same design tokens as the page.

### Units

| Quantity | Unit |
| --- | --- |
| Length | u |
| Mass | m (a negative particle has mass 1, positive 1,836, neutral 1,839) |
| Speed | u/s |
| Acceleration | u/s² |
| Energy | m·u²/s² |
| Momentum | m·u/s |
| Angular momentum | m·u²/s |

### Color legend

- Red particles carry a positive charge, blue a negative charge, gray are neutral.
- The X, Y and Z axes are red, green and blue.
- Amber arrows show velocity; violet arrows show acceleration.
- In the potential heatmap, orange is positive and blue is negative potential.

## Forces

| Force | Formula | What it shows |
| --- | --- | --- |
| Uniform acceleration | `F = ma` | The same acceleration for every mass. |
| Electric field | `F = qE` | Positive and negative particles accelerate in opposite directions. |
| Magnetic field | `F = q(v × B)` | The force is perpendicular to the velocity. |
| Central inverse-square force | `F = −kmr / (r² + ε²)^(3/2)` | Softened, orbit-like attraction to the center. |
| Point charge field | `F = qkQr / (r² + ε²)^(3/2)` | A charge at the center attracts or repels by sign. |
| Center spring | `F = −kx` | The restoring force grows with displacement. |
| Drag | `F = −cv` | The force opposes motion and removes energy. |
| Charge | `F = kq₁q₂ / (r² + ε²)` | Like charges repel, opposite charges attract. |
| Gravity | `F = Gm₁m₂ / (r² + ε²)` | Masses attract within a cutoff range. |
| Lennard-Jones | `F = 24ε/r · (2(σ/r)¹² − (σ/r)⁶)` | Short-range repulsion, medium-range attraction. |
| Pair spring | `F = −k(r − L₀) − c·Δv` | Nearby particles form damped Hooke springs. |
| Nuclear | `F = k(1 − r/R)` | Short-range attraction between positive and neutral particles. |
| Shell constraint | `F = −k(r − R)` | A visual radial constraint, not quantum mechanics. |
| Fluid drag | `F = −c₁(v − u) − c₂\|v − u\|(v − u)` | Particles approach the medium's velocity. |
| Buoyancy | `F = ρVg` | A toy upward force below a fluid surface. |
| Collisions | `J = −(1 + e)vₙ / (1/m₁ + 1/m₂)` | Contact impulses with restitution. |

ε is the softening length: it keeps inverse-square forces finite at zero distance.

## Physics model

Fixed-step semi-implicit Euler (`dt = 1/60 s`): clear accelerations, index particles in a spatial grid, apply field forces, pair forces and constraints, clamp acceleration and speed, integrate, resolve boundaries and collisions. Large frame gaps are capped, so a background tab does not blow the simulation up.

Softening, cutoff ranges, clamps and restitution keep it stable and fast on the CPU. They also mean energy and momentum are not exactly conserved: potential energy is an estimate for comparison, and it does not apply to velocity-dependent forces such as drag or the magnetic force.

Known limits: toy units, no SI calibration, no quantum effects, radiation, thermodynamics or chemistry; a Canvas 2D projection rather than a 3D engine; range-limited pair forces.

## Development

Requires Node 22.18 or newer (`.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # lint, typecheck, tests, production build
npm run test:e2e # Playwright against `next start` on :3428 (build first)
```

Quality gates: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e` (desktop, phone and phone-landscape projects in the installed Google Chrome).

### Stack

- Next.js 16 (App Router) and React 19, TypeScript, Vitest, Playwright, ESLint 9 flat config.
- [`@pixxl-tools/components`](https://www.npmjs.com/package/@pixxl-tools/components) 0.3 (pixxl) for the shell, controls, theme and design tokens. Only the CSS groups the site renders are imported (`css/core`, `forms`, `data`, `site`, `inspector`, `document`; see `src/app/layout.tsx`).
- The shell follows the gtktsc.com house rules: the default header with the Light/Dark/System control, one page gutter (header, workspace, About and footer share a left edge), titles from the library's `createTitleTemplate` ("Page – particles-canvas"), the FooterBar credit/licence/source/support preset and the library 404 and `GlobalErrorPage` (`app/global-error.tsx`); the library's share card (`OgCard`, 1200×630, its bundled Geist via `loadOgCardFonts`) and security headers (the `createSecurityHeaderRoutes` recipe from `@pixxl-tools/components/security` in `next.config.ts`); the theme cookie shared across gtktsc.com (`cookieDomain={{ shared: ".gtktsc.com" }}`).
- Canvas 2D for the scene, with a device-pixel-ratio-aware backing store.

### Layout

- `src/app` – routes, metadata, manifest, Open Graph image (library `OgCard`), robots, sitemap, not-found and error pages.
- `public` – app icons: `icon.svg` (the white mark on the violet accent tile, also the header logo) and the `favicon.ico`, PNG and maskable sizes rendered from it.
- `src/components` – site shell (header, footer) and the about section.
- `src/features/simulation/model` – settings, force definitions, particles, physics, presets, stats, keyboard shortcuts.
- `src/features/simulation/renderer` – projection, scene fit, world frame, particles, vectors, frame rate, canvas palette and backing store.
- `src/features/simulation/components` – workspace, toolbar, canvas host, controls panel, force cards, readouts.
- `src/features/simulation/hooks` – animation loop, pointer input, shortcuts, theme palette.
- `e2e` – Playwright tests of the production build (shell, phone scrolling, controls sheet, landscape).

The animation loop never re-renders React per frame: readouts and graphs are published to a small external store four times a second and only the components that show them subscribe. While the simulation is paused (or the tab is hidden) the loop stops; a settings change, a resize, a theme change or the pointer draws one frame on demand.

The `vite` override in `package.json` pins vitest's Vite to 7.x, which works around an npm 10 install crash with Vite 8's peer dependencies.

<!-- pixxl-local-install:start -->
### pixxl tarballs

Until pixxl 0.3.0 is on npm, `package.json` installs `@pixxl-tools/*` from local tarballs (`file:../pixxl/.release/…`) through `overrides`. Those paths only exist next to a pixxl checkout, so CI installs fail until the dependency points at the registry.
<!-- pixxl-local-install:end -->

## License

Released under the [MIT License](LICENSE).
