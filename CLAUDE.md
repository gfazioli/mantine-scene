# CLAUDE.md

## Project
`@gfazioli/mantine-scene` — A Mantine component that renders animated decorative backgrounds (aurora, star fields, snow, waves, a globe and more) from 16 sub-scenes, in CSS and SVG, with mouse tracking. Only `Scene.Globe` draws on a canvas.
This repo (`mantine-scene`) was created from the **GitHub template** `mantine-base-component`, like every Mantine Extensions component repository. Shared files (Shell, Footer, scripts, configs) change in the template first and are propagated by hand to the component repos.

## Commands
| Command | Purpose |
|---------|---------|
| `yarn build` | Build the npm package via Rollup |
| `yarn dev` | Start the Next.js docs dev server (port 9281) |
| `yarn test` | Full test suite (syncpack + oxfmt + typecheck + lint + jest) |
| `yarn jest` | Run only Jest unit tests |
| `yarn docgen` | Generate component API docs (docgen.json) |
| `yarn docs:build` | Build the Next.js docs site for production |
| `yarn docs:deploy` | Build and deploy docs to GitHub Pages |
| `yarn lint` | Run oxlint + Stylelint |
| `yarn format:write` | Format all files with oxfmt |
| `yarn storybook` | Start Storybook dev server |
| `yarn clean` | Remove build artifacts |
| `yarn release:patch` | Bump patch version and deploy docs |
| `diny yolo` | AI-assisted commit (stage all, generate message, commit + push); it needs a TTY, so from Claude Code commit with `git commit` + `git push` |

> **Important**: After changing the public API, always run `yarn clean && yarn build` before `yarn test`.

## Architecture

### Workspace Layout
Yarn workspaces monorepo with two workspaces: `package/` (npm package) and `docs/` (Next.js 16 documentation site).

### Package Source (`package/src/`)
- `Scene.tsx` — Main component (Factory pattern, not polymorphic). Renders a container with layered sub-scene children, tracks mouse position via context, and manages canvas refs.
- `Scene.context.ts` — React context providing mouse position (`SceneMousePosition`) to sub-scenes via `useSceneContext`.
- `Scene.module.css` — CSS module with custom properties for all dynamic values.
- `use-responsive-value.ts` — Custom hook (`useResponsiveValue`) for responsive prop values; exports `ResponsiveValue` type.
- `prng.ts` — Deterministic pseudo-random number generator: the same `seed` places the same particles, on the server and in the browser.
- `index.ts` — Public API barrel file exporting `Scene`, all prop types, context hook, and `ResponsiveValue`.
- 16 sub-scene directories, one component each; their styles are all in `Scene.module.css`:
  - Still or drifting: `SceneGradient`, `SceneGlow`, `SceneDotGrid`, `SceneMesh`, `SceneNoise`, `SceneAurora`, `SceneBeams`
  - `SceneWaves` — one SVG path per wave, back to front
  - `SceneStarField`, `SceneRadar` — elements with a CSS animation each
  - `SceneShootingStar`, `SceneSnow`, `SceneRain`, `SceneConfetti`, `SceneStarWarp` — moving elements, nothing at rest
  - `SceneGlobe` — WebGL through `cobe`, a regular dependency fetched on demand by `load-cobe.ts`, with a `requestAnimationFrame` loop of its own

### Build Pipeline
Rollup bundles to dual ESM/CJS with `'use client'` banner. CSS modules hashed with `hash-css-selector` (prefix `me`). TypeScript declarations via `rollup-plugin-dts`. CSS split into `styles.css` and `styles.layer.css`.

## Component Details
- **Compound component pattern**: Sub-scenes are registered as static properties on `Scene` (e.g., `Scene.Aurora`, `Scene.Snow`, `Scene.StarWarp`). Each sub-scene is a standalone component that reads mouse position from `SceneProvider` context.
- **Reduced motion**: the stylesheet turns every animation off, which leaves the layers that start from nothing empty. Each new layer needs an answer, in the `scene-still` mixin of `Scene.module.css` (used for `auto` under the media query, and for `always`): nothing to do, a still picture, or `display: none`. A layer driven by a script reads `reducedMotion` from the context, as `SceneGlobe` does. The story `ReducedMotion` shows all sixteen.
- **Waves**: the back wave (index 0) reaches furthest from the edge and each one in front stops shorter, or the front ones hide the rest. With shades of one palette only the back one is translucent: stacked translucent shades cancel out on a dark background.
- **StarField**: never add an `rng()` call per star, it would move every star of every existing `seed`.
- **Tests with `jest.mock`**: esbuild-jest then runs Babel first, which drops the React import if only JSX uses it and rejects imported types in annotations. Use `React.createElement` there.
- **Responsive hook**: `useResponsiveValue` allows any numeric prop to accept breakpoint-keyed objects (e.g., `{ base: 100, md: 200 }`), resolved at runtime via `ResponsiveValue<T>`.
- **Mouse tracking**: The root `Scene` component tracks mouse position and exposes it via context so sub-scenes (like `SceneGlow` and `SceneAurora`) can react to cursor movement.
- **Styles API names**: `root`, `gradient`, `dotGrid`, `glow`, `mesh`, `noise`, `shootingStar`, `starField`, `starWarp`, `snow`, `rain`, `confetti`, `aurora`, `waves`, `radar`, `beams`, `globe`, `globeCanvas`.

## Testing
Jest with `jsdom`, `esbuild-jest` transform, CSS mocked via `identity-obj-proxy`. Tests use `@mantine-tests/core` render helper.

## Ecosystem
This repo is part of the Mantine Extensions ecosystem, derived from the `mantine-base-component` template. See the workspace (the parent directory) for:
- Development checklist and cross-cutting patterns (compound components, responsive CSS, GitHub sync): the workspace's `.claude/rules/component-development.md`, which loads with this repo's files
- Update packages workflow: the workspace's `fleet-maintenance` skill
- Release process: the workspace's `/release` command
