# Design: PROMISE.EXE

## Architecture

```
UI (Preact) --dispatch(action)--> step(story, state, action) --> { state, events }
     ^                                                               |
     +---------------- render(state), play(events) <-----------------+
```

- `src/engine/types.ts`: story and state types.
- `src/engine/rules.ts`: every number the rules use (costs, thresholds).
- `src/engine/step.ts`: `createRun()` and the pure reducer `step()`.
- `src/engine/select.ts`: derived values (leverage, cards, dread band, clock text).
- `src/content/story.ts`: the `Story` object.
- `src/ui/`: screens. Text scrambling at high dread is a pure function of text and a seed, so it never needs `Math.random`.
- `localStorage` (settings, night count, endings found) is read and validated in `src/ui/storage.ts` only.

## Phases

```
investigate --(minute 60 | dread 100 | go early)--> meeting
meeting --(5 lines answered)--> final
meeting --(dread 100)--> ending KEPT
final --(choice)--> ending
ending --(play again)--> new run (night + 1, lastEnding set)
```

The title screen and Your Ledger are UI screens outside the engine.

## Data model

- `Story`: documents, evidence, promises (each with clauses; each clause lists its valid evidence with stamp and card text), meeting lines (each lists the clause ids whose cards counter it), the final offer, timed events (with optional variants by last ending), endings, the password and the locked document id.
- `GameState`: phase, minute, dread, opened, clipped, unlocked, stamps (clause id to evidence id), triedWrong (pair keys), breaths, firedEvents, feed (fired event messages), line, countered (line ids), wrongPins, wrongCards, ending, panicked, night, lastEnding.
- Lists in state are arrays of ids with no duplicates; the reducer always returns new objects.

## Correctness properties

Each property is a fast-check test in `tests/engine.property.test.ts` over random action sequences drawn from every action type, including unknown ids.

- **P1 Bounds**: after any step, 0 <= dread <= 100 and 0 <= minute <= 60. (R4.1)
- **P2 Evidence gate**: a clause is stamped only with evidence that was clipped before the pin and is listed as valid for that clause. (R3.2, R3.5)
- **P3 No double counting**: repeating a clip, a valid pin or a reopen leaves the state unchanged; a meeting line adds leverage at most once. (R2.3, R2.4, R3.6, R5.5)
- **P4 Wrong pins cost once**: each invalid clause and evidence pair is charged at most once per run. (R3.3, R3.4)
- **P5 Liveness**: from any reachable state, go to the meeting, stay silent until the final offer, then walk out, and the run reaches an ending. (no dead ends)
- **P6 Choice gate**: "writing" is accepted only with leverage >= 3; "fine print" only with leverage >= 4 and both agreement clauses stamped. (R6.2)
- **P7 Determinism**: the same action sequence from the same start gives the same state. (testability)
- **P8 Events once**: each timed event fires at most once per run. (R4.3)
- **P9 Progress never shrinks**: opened, clipped, unlocked and stamps only grow during a run. (R2, R3)

## Story integrity checks (`tests/story.test.ts`)

- Ids are unique, and every referenced id exists.
- Every clause has at least one valid evidence line inside a document.
- The password appears in some readable document, and the locked document's evidence can be reached.
- Every meeting line can be countered by an obtainable card.
- Reading all documents and stamping all clauses costs at most 45 minutes.
- Each document stays under 120 words.

## Route tests (`tests/routes.test.ts`)

One scripted route per ending (FULFILLED: 0, WRITTEN DOWN, EXIT INTERVIEW, KEPT) plus the panic route, and a replay-memory check that a later night swaps an AI-copy line.
