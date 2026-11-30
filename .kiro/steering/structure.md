---
inclusion: always
name: structure
description: Where things live in the PROMISE.EXE repository
---

# Structure

- `src/engine/`: types, rules constants, `createRun()`, `step()`, selectors. Pure TypeScript.
- `src/content/story.ts`: the whole story as one typed `Story` object (documents, evidence, promises, meeting lines, events, endings).
- `src/ui/`: Preact components, one file per screen or window.
- `src/styles/`: CSS. Theme tokens live in `tokens.css`; dread bands switch tokens through `data-dread` on the root element.
- `src/audio/`: WebAudio cues.
- `tests/`: vitest and fast-check. `*.property.test.ts` holds properties, `story.test.ts` checks content integrity, `routes.test.ts` replays one route per ending.
- `.kiro/specs/promise-exe/`: requirements, design, tasks. Tick a task only after its tests pass.
- `docs/`: submission material (Kiro usage write-up, playtest notes, screenshots).
