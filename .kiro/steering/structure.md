---
inclusion: always
name: structure
description: Where things live in the PROMISE.EXE repository
---

# Structure

- `src/chapter/`: the chapter engine. `types.ts` (content and state types), `rules.ts` (every number), `step.ts` (`createChapterRun()`, the pure reducer `step()`), `select.ts` (derived values: where the supervisor is, mood band). Pure TypeScript.
- `src/content/ch1.ts`: Chapter 1 as one typed `Chapter` object. `ch1.zh.ts` is the Chinese chapter with the same skeleton.
- `src/checker/`: "Check a message", the real-life scam checker. `check.ts` is pure (`checkMessage(text, lang)`).
- `src/lang.ts`: the `Lang` type (`en`, `zh`).
- `src/ui/`: Preact components, one file per screen. `strings.ts` holds the UI words per language; `i18n.ts` gives every screen `{ lang, chapter, t }`.
- `src/assets/`: binary images (see `ASSETS.md`). `src/assets/ch1/` holds the chapter's photos.
- `src/styles/`: CSS. Theme tokens live in `tokens.css`; mood bands switch tokens through `data-dread` on the root element.
- `src/audio/`: `cues.ts` (pure event-to-cue and mood-to-ambience mapping) and `synth.ts` (WebAudio synthesis).
- `scripts/`: `run-e2e.mjs` runs `e2e-ego.mjs` in Ego Lite against a fresh build (`npm run e2e`).
- `tests/`: vitest and fast-check. `*.property.test.ts` holds properties.
- `.kiro/specs/chapter-1/`: requirements, design, tasks. Tick a task only after its tests pass.
- `docs/`: submission material (Kiro usage write-up, outline, art prompts, playtest notes, screenshots).
