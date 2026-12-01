# Assets, dependencies and prior work

PROMISE.EXE ships no image, audio, font or video files.

| Asset | Source | License |
|---|---|---|
| Story, characters, all game text | Written for this project during the Kiroween 2026 submission period | MIT (this repository) |
| Room 13B scene, Ellis Crane's silhouette, icons, stamps | Drawn in code (SVG and CSS) in `src/ui/` and `src/styles/` | MIT (this repository) |
| Sound | Synthesized at runtime with WebAudio in `src/audio/synth.ts` | MIT (this repository) |
| Noise texture | SVG `feTurbulence` filter inlined in `src/styles/app.css` | MIT (this repository) |
| Fonts | The player's own system UI and monospace fonts; none are bundled | n/a |

## Code dependencies

| Package | Version | License | Used for |
|---|---|---|---|
| preact | 11.2.0 | MIT | UI (the only runtime dependency) |
| vite | 8.4.0 | MIT | build (development only) |
| @preact/preset-vite | 2.10.6 | MIT | build (development only) |
| typescript | 7.0.2 | Apache-2.0 | type checking (development only) |
| vitest | 5.1.2 | MIT | tests (development only) |
| fast-check | 4.11.0 | MIT | property-based tests (development only) |

## Prior work

In October 2026, before the submission period, the author made an unrelated browser toy, [The Frozen Promise](https://github.com/feifeida57/the-frozen-promise): a Chinese-language arcade game about dodging a boss's empty promises. PROMISE.EXE shares only that theme. It uses no code, text, art or sound from it.
