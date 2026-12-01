# Playtest 1: blind run by a fresh Kiro subagent

Date: 2026-12-01. Tester: a new Kiro subagent with no project memory, no spec and no source access. It served `dist/` on 127.0.0.1, played in Ego Lite at 1440x900 with sound off, and read only the screen.

## Result

- Two nights, two endings: FULFILLED: 0 (45 of 60 minutes, 0 wrong pins) and KEPT (7 wrong pins, silent meeting, signed).
- Verdict: fair and readable, no blockers. Night 1 was solvable from the evidence alone. The password hint pointed cleanly to the right chat line.

## Findings and what changed

| # | Finding | Change | Guard |
|---|---|---|---|
| B1 | The unlocked log still said "System file · locked" | Story meta no longer states the lock; the UI adds "locked" or "unlocked" | `story.test.ts`, e2e R2.5 |
| B2 | The meeting column jumped between beats | The talk column is top-aligned | e2e "top row stays put" |
| B3 | At panic, the waiting Pin button and the room confirm were unreadable | Waiting buttons are outlined instead of faded; the confirm is dark red with white text; the vignette leaves the top bar alone | e2e contrast check (4.5:1) |
| B4 | A toast can cover the last promise heading for a few seconds | Not changed: toasts are short and clicks pass through them | none |
| B5 | The sidebar note wrapped "Room / 13B" | Three short lines that never wrap | e2e "keeps each line whole" |
| C1 | The meter read "DREAD ▬ DREAD" | The third band is called "Afraid" | e2e band label check |
| C2 | Breathe and high-dread scrambling were not explained | How to play says both, with the numbers from `RULES` | none (text) |
| C3 | The room confirm did not say what happens | "Go now? Click again", with a tooltip about cards | none (text) |
| C4 | KEPT made sense only after reading the log | A new line: a message goes out under your name, in the copies' lowercase voice | none (text) |
| W1 | "Collecting." had no object | "Collecting from E. Crane." | none (text) |
| W2 | "both agreement cards" was used nowhere else | "both cards from The Agreement" | e2e R6.2 |
| W3 | "in Room 13B, with a pen" | Comma removed in game and README | none (text) |
| A1 | Nothing readable in the panic reflection | A soft window glow behind him, so his outline reads as one shape; the surge every 5.5 s makes it plain | e2e glow check |

Every new e2e check failed on the previous commit (daf91ea) for the expected reason and passes now.

## Not covered by this run

Breathe, Walk out, Put it in writing, a wrong card, the 100-dread auto-sign, Reduce effects, sound, keyboard-only play, other viewports. The e2e run covers Walk out and Reduce effects. `tests/routes.test.ts` covers Put it in writing and the wrong-card auto-sign. Sound still needs a human ear.
