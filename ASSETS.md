# Assets, dependencies and prior work

PROMISE.EXE ships its images as files in `src/assets/` and no audio, font or video files. Images carry no text; the game draws all text itself, in English and Chinese.

| Asset | Source | License |
|---|---|---|
| Story, characters, all game text (English and Chinese), the red flag cards and the checker's rules | Written for this project during the Kiroween 2026 submission period | MIT (this repository) |
| Chapter 1 scenes, `src/assets/ch1/*.jpg` (desk, CCTV, Ava, Mark, prologue) | Placeholders drawn in code (SVG) from the approved style mock-ups and rendered to JPEG. They will be replaced by photos the entrant generates with ChatGPT image generation from the prompts in [docs/art-prompts.md](docs/art-prompts.md); this row will then name them. | MIT (this repository) |
| The face-swap app's icon and the face under Ava's on day 4, `src/assets/noh-mask.png` | Noh mask, Japan, Nanbokuchō to Muromachi period (1336–1573), lacquered wood. The Metropolitan Museum of Art, Rogers Fund, 1917, accession 17.175.58 ([object page](https://www.metmuseum.org/art/collection/search/60220)). For this game the photo was cut from its backdrop and scaled to 300×530. | Public domain: The Met Open Access, CC0 (the Met API marks the object `isPublicDomain: true`) |
| The workstation, the supervisor's shadow and reflection, the CCTV overlay, icons | Drawn in code (SVG and CSS) in `src/ui/` and `src/styles/` | MIT (this repository) |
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

## Sources for the facts in the debrief and the README

The debrief's advice and the red flags follow public guidance from the FTC (ReportFraud.ftc.gov, consumer alerts on romance, investment and job scams) and the FBI (IC3 annual reports and public service announcements). The statistics in the README link to their sources.

## Prior work

PROMISE.EXE began in this repository, inside the submission period, as an office horror puzzle (spec in `.kiro/specs/promise-exe/`, still in the `main` history). Chapter 1 replaced it on 2026-12-03. It keeps the Noh mask and a reworked version of that game's sound synthesizer, not its story or screens.

In October 2026, before the submission period, the author made an unrelated browser toy, [The Frozen Promise](https://github.com/feifeida57/the-frozen-promise): a Chinese-language arcade game about dodging a boss's empty promises. PROMISE.EXE shares only the word "promise". It uses no code, text, art or sound from it.
