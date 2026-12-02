# Assets, dependencies and prior work

PROMISE.EXE ships one image file and no audio, font or video files.

| Asset | Source | License |
|---|---|---|
| Story, characters, all game text (English and Chinese) | Written for this project during the Kiroween 2026 submission period | MIT (this repository) |
| Ellis Crane's mask, `src/assets/noh-mask.png` | Noh mask, Japan, Nanbokuchō to Muromachi period (1336–1573), lacquered wood. The Metropolitan Museum of Art, Rogers Fund, 1917, accession 17.175.58 ([object page](https://www.metmuseum.org/art/collection/search/60220)). For this game the photo was cut from its backdrop and scaled to 300×530. | Public domain: The Met Open Access, CC0 (the Met API marks the object `isPublicDomain: true`) |
| Room 13B scene, the rest of Ellis Crane, icons, stamps | Drawn in code (SVG and CSS) in `src/ui/` and `src/styles/` | MIT (this repository) |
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
