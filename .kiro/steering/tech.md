---
inclusion: always
name: tech
description: Stack, commands and coding rules for PROMISE.EXE
---

# Tech

Stack: Vite 8, TypeScript 7 (strict), Preact 11, vitest 5, fast-check 4, Node 24.

## Commands

- `npm test` runs every unit and property test once.
- `npm run typecheck` runs `tsc --noEmit`.
- `npm run build` typechecks, then builds static files into `dist/`.
- `npm run dev` serves on 127.0.0.1 only.

## Rules

- `src/chapter/` and `src/checker/` are pure: no DOM, no `window`, no `Math.random`, no `Date`. Every rule goes through `step(chapter, state, action)`; the UI passes the answer clock in as `elapsedMs`. Reason: property tests replay thousands of random action sequences and must be deterministic.
- `src/content/` holds chapter data only. It imports chapter types and nothing else.
- `src/ui/` reads state and dispatches actions. It never mutates state and never decides a game rule. Timers live in the UI; the engine only sees `answer` (with `elapsedMs`) and `timeout`.
- No `any`. Avoid `as`; at a trust boundary such as `localStorage`, validate the parsed shape instead of casting.
- Use `import type` for type-only imports (`verbatimModuleSyntax` is on).
- Each correctness property in `.kiro/specs/chapter-1/design.md` has a fast-check test whose name starts with its id, for example `C3 caught is final`.
- A new rule or a fixed bug comes with a test that fails without the change.
