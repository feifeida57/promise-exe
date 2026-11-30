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

- `src/engine/` is pure: no DOM, no `window`, no `Math.random`, no `Date`. Every rule goes through `step(story, state, action)`. Reason: property tests replay thousands of random action sequences and must be deterministic.
- `src/content/` holds story data only. It imports engine types and nothing else.
- `src/ui/` reads state and dispatches actions. It never mutates state and never decides a game rule.
- No `any`. Avoid `as`; at a trust boundary such as `localStorage`, validate the parsed shape instead of casting.
- Use `import type` for type-only imports (`verbatimModuleSyntax` is on).
- Each correctness property in `.kiro/specs/promise-exe/design.md` has a fast-check test whose name starts with its id, for example `P3 no double counting`.
- A new rule or a fixed bug comes with a test that fails without the change.
