---
inclusion: always
name: structure
description: Where things live in the PROMISE.EXE repository
---

# Structure

- `src/engine/`: types, rules constants, `createRun()`, `step()`, selectors. Pure TypeScript.
- `src/content/story.ts`: the whole story as one typed `Story` object (documents, evidence, promises, meeting lines, events, endings). `story.zh.ts` is the Chinese story with the same skeleton.
- `src/lang.ts`: the `Lang` type (`en`, `zh`), shared by the UI and Your Ledger.
- `src/ui/`: Preact components, one file per screen or window. `strings.ts` holds the UI words per language.
- `src/assets/`: the one binary image, Crane's mask (see `ASSETS.md`).
- `src/styles/`: CSS. Theme tokens live in `tokens.css`; dread bands switch tokens through `data-dread` on the root element.
- `src/audio/`: `cues.ts` (pure event-to-cue and dread-to-ambience mapping) and `synth.ts` (WebAudio synthesis).
- `src/ledger/`: Your Ledger, the real-life promise checker. `analyze.ts` is pure.
- `scripts/`: `run-e2e.mjs` runs `e2e-ego.mjs` in Ego Lite against a fresh build (`npm run e2e`).
- `tests/`: vitest and fast-check. `*.property.test.ts` holds properties, `story.test.ts` checks content integrity, `routes.test.ts` replays one route per ending.
- `.kiro/specs/promise-exe/`: requirements, design, tasks. Tick a task only after its tests pass.
- `docs/`: submission material (Kiro usage write-up, playtest notes, screenshots).
