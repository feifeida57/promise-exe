# Tasks: PROMISE.EXE

Tick a task only after its tests pass. Requirement ids in brackets.

- [x] 1. Scaffold Vite, TypeScript, Preact, vitest and fast-check [R9.1]
- [x] 2. Engine types, rules constants and `createRun()` [R2-R6]
- [x] 3. `step()`: open, clip, unlock [R2]
- [x] 4. `step()`: pin, stamps, cards [R3]
- [x] 5. `step()`: clock, dread, breathe, timed events, automatic meeting [R4]
- [x] 6. `step()`: meeting lines, present, silent, panic ending [R5]
- [x] 7. `step()`: final choice and endings [R6]
- [x] 8. Story content: 18 documents, 14 evidence lines, 4 promises, 9 clauses, 5 lines, 4 endings [R2, R3, R5, R6]
- [x] 9. Property tests P1-P9, story integrity tests, route tests (34 tests passing, 2026-11-30)
- [x] 10. UI: title, desktop, document windows, ledger [R1-R4]
- [x] 11. UI: meeting, final choice, endings, play again [R5, R6]
- [x] 12. Dread bands and "Reduce effects" [R1.3, R4.5] (browser: OS setting and toggle both stop flicker and shake)
- [x] 13. Browser run with screenshots [R9] (`npm run e2e`: Ego Lite plays 3 nights, report in `docs/e2e-last-run.txt`)
- [x] 14. Replay memory [R7] (engine test + browser: night #2 swaps Dana's line)
- [x] 15. Your Ledger [R8] (properties L1-L4 + 6 examples; browser: SHAKY example, HOLLOW case, input not stored)
- [x] 16. WebAudio cues [R10] (properties A1-A2 + cue map; browser: audio engine runs after the first click. Still to do: a human listens)
- [x] 17. Independent playtest by a fresh Kiro subagent; fix findings (`docs/playtest-1.md`: 12 of 13 findings fixed, each new e2e check failed on the old build first; 49 unit tests, 37 e2e checks)
- [ ] 18. README, Kiro usage write-up, `ASSETS.md`, video, Devpost text
- [x] 19. Art pass after review: Crane becomes a silhouette against the blinds of Room 13B; the panic face becomes a reflection in the screen (design.md "Art direction"; `npm run e2e` checks both)
- [x] 20. Mask pass: the entrant picked option D of four rendered mask drafts. Crane wears a real Noh mask (public-domain photo from The Met); its pale face shows in the screen reflection at panic [design.md "Art direction"] (`npm run e2e`: 41 checks, 5 new for the mask)
- [x] 21. Chinese version: language switch, Chinese story with the same skeleton, Chinese UI strings, Chinese Your Ledger rules [R11] (101 unit tests; `npm run e2e`: 47 checks, the Chinese pass opens `?lang=zh`, plays into the meeting, runs Your Ledger and finds no leftover English)
