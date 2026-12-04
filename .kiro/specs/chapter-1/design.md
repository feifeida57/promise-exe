# Design: PROMISE.EXE, Chapter 1

## Architecture

```
UI (Preact) --dispatch(action)--> step(chapter, state, action) --> { state, events }
     ^                                                                 |
     +----------- render(state), play(events), timers <---------------+
```

- `src/chapter/types.ts`: content types (`Chapter`, `Step`, `Choice`, `Transfer`, `RedFlag`, `Ending`, `Slide`) and state (`ChapterState`, `ChapterAction`, `ChapterEvent`).
- `src/chapter/rules.ts`: start suspicion 10, caught at 100, stop doubt 60, answer clock 12 s, timeout +8 suspicion, watch factor far 0.5 / near 1 / behind 2 (on added suspicion only), quota $150,000.
- `src/chapter/step.ts`: `createChapterRun()` and `step()`. Actions: `begin`, `answer { choice, elapsedMs }`, `timeout`. The UI owns the clock and passes the elapsed time; the engine looks the supervisor's position up in the step's patrol table.
- `src/chapter/select.ts`: `watchAt(step, ms)`, `nextMove(step, ms)`, `band(suspicion)`, `suspicionChange(raw, watch)`.
- `src/content/ch1.ts` and `ch1.zh.ts`: the chapter in each language.
- `src/checker/check.ts`: `checkMessage(text, lang): CheckResult`. Rules and texts in `src/checker/rules.ts`; English and Chinese rules both run on every message, the language only picks the words. Risk: no signal is low; a score of 4 or more, or any weight-3 signal (pay to withdraw, pay to work, a "safe account", gift cards, crypto ATMs, a gold courier), is high; anything else is medium. Properties K1-K4 in `tests/checker.property.test.ts`.

## Order of one answer

1. Timeout only: the supervisor's timeout line.
2. Ava's line. Suspicion += change × watch factor (when positive) (+8 on a timeout); doubt += change. Both clamp to 0..100.
3. If a hint or warning while he is behind you: his watched line.
4. Mark's reply. The step's red flag unlocks (once).
5. Suspicion ≥ 100: "caught".
6. A transfer step: doubt ≥ 60 → Mark's refusal, "hangup". Otherwise he sends the amount (`taken` grows; d7 sets `bigTransferSent`).
7. Last step done: "harvest". Otherwise the next step opens with its room line and Mark's messages.

## Skeleton (equal in every language)

| Step | Patrol (ms → where) | Hint doubt | Transfer |
|---|---|---|---|
| d1 | 0 far | 15 | |
| d2 | 0 far, 7000 near | 15 | |
| d3 | 0 near, 4000 far, 9000 near | 15 | |
| d4 | 0 behind, 5000 near, 8000 far | 25 | |
| d5 | 0 far, 3000 near, 6000 behind | 15 | |
| d6 | 0 behind, 6000 far | 15 | $700 |
| d7 | 0 near, 3000 behind, 7000 near, 10000 far | 20 | $186,000 (big) |
| d8 | 0 behind | 20 | $37,200 |

Every follow is suspicion −5, doubt −3; every hint suspicion +12; every warn suspicion +35, doubt +30.

## Correctness properties (`tests/chapter.property.test.ts`)

- **C1 Bounds**: for any action sequence, suspicion and doubt stay within 0..100 and the step index within the chapter.
- **C2 Deterministic**: the same actions give the same state.
- **C3 Caught is final**: once the ending is set, every further action is rejected and the state does not change.
- **C4 Following calms**: an answered follow never raises suspicion or doubt.
- **C5 Closer costs more**: for the same step and a hint or warn, the suspicion added behind ≥ near ≥ far.
- **C6 Flags once**: a step's flag is unlocked exactly once, in step order; while playing, the number of flags equals the step index; when a run ends during step i (0-based), it has i + 1 flags.
- **C7 Money only flows below the stop line**: every transfer happens with doubt < 60; `taken` is the sum of the transfers that happened.
- **C8 Timeout is a follow plus a fee**: a timeout gives the result of a follow answered at the clock's end, except that the 8-point fee is added before clamping (so from 0 suspicion a timeout gives 3, not 8), the fee alone can get you caught, `timeouts` grows by one and the timeout line comes first.

## Content checks (`tests/ch1.content.test.ts`, `tests/ch1.zh.test.ts`)

- Ids unique; every step's flag exists; choices are follow, hint, warn in that order; patrol starts at 0, is sorted and stays inside the clock; `bigTransferStep` names a step with a transfer; endings cover harvest, hangup (with `lostLines`) and caught.
- The Chinese chapter has the English skeleton: equal ids, kinds, numbers, patrol, transfers, images, flags, line counts and speakers; only text differs. No leftover English words except names and the allowlist.
- Line lengths: a chat line at most 160 characters in English, 80 in Chinese.

## Screens and look (`src/ui/`)

- **Title**: logo PROMISE.EXE, tagline "They promised you a job. Now you make the promises.", chapter list (Chapter 1 playable; 2 and 3 locked "Coming soon"), "Check a message", settings, language switch.
- **Prologue**: full-bleed photos with captions, Skip.
- **Desk (style B)**: the desk photo fills the screen. The live workstation sits inside the monitor's screen rectangle (a per-image constant in `src/ui/scene.ts`, in percent). Inside: top bar (system name, your number 41, the face-swap app with the Noh mask icon, day and time, quota taken / $150,000, the supervisor's suspicion), Mark's chat with his doubt meter, the script column (order, clock ring, three choices labeled 照着发/偷偷提醒/明着警告 in Chinese, keys 1-3), and the red flag strip (the newest flag by name, older ones by number, your goal at the right). Around the monitor: his shadow on the desk grows near → behind; his reflection darkens the screen glass when he is behind you; footsteps.
- **CCTV cut-in (style C)**: when he arrives behind you, about 1.5 s of the CCTV photo (`cctvBehind`) with REC, a timestamp and a red box on desk 41; `cctvWalk` when he starts walking toward you. Off with "Reduce effects".
- **Day card**: "Day 4 · 9:30 PM", the room line, one second.
- **Ending**: title, lines, then the debrief.
- **Check a message**: text area, signals with highlights, risk, advice, report links. Nothing stored.

## Assets

`src/assets/ch1/`: desk, cctvEmpty, cctvWalk, cctvBehind, ava, mark, proPhone, proVan, proRiver, proPassport (JPEG). They are the entrant's photos, cropped and edited as listed in `ASSETS.md`; `src/ui/scene.ts` holds where the monitor's screen and desk 41 sit in them. `src/assets/noh-mask.png` is the face-swap app's icon and the face that flickers through when the face-swap slips on d4.
