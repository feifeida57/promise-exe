# How PROMISE.EXE was built with Kiro

The entrant directed the work in Chinese chat in the Kiro Crew desktop app. Kiro researched, wrote the specs, the code, the tests, the English and Chinese scripts and these documents, and ran the game in a real browser. The entrant decided the topic, the target groups, the style and the art, and playtested.

## 1. Spec first, twice

The entry started as an office horror puzzle. Its spec is still in `.kiro/specs/promise-exe/`, and that build (101 unit tests, 47 browser checks, English and Chinese) is on the `main` history.

On 2026-12-03 the entrant played it twice and said it was boring: no sense of what to do next, nothing that grabs you, and no social value. Kiro read the live contest rules, diagnosed a slow start and no next-step guidance, and offered three directions. The entrant chose a new topic: an anti-scam game about the scams that hit Americans, told from inside a Southeast Asian scam compound, in chapters. Kiro researched public FTC, FBI, BBB, AARP and UN sources for the scams that target older people, job seekers and people looking for love, proposed one chapter per group, and the entrant picked the romance-investment ("pig butchering") chapter first.

The new spec is `.kiro/specs/chapter-1/`:

- `requirements.md`: R1 to R10 in WHEN / THE SYSTEM SHALL form, with a glossary (step, choice, suspicion, doubt, watch, red flag card).
- `design.md`: the pure engine and its one entry point `step(chapter, state, action)`, the order of one answer, the skeleton that must be equal in every language, the checker's risk rule, the screens, and eight correctness properties C1 to C8.
- `tasks.md`: eleven tasks, each ticked only after its tests passed.

The spec moved with the evidence. When the property tests showed that the timeout fee is added before suspicion is clamped, C6 and C8 were reworded to say exactly that (from 0 suspicion a timeout gives 3, not 8, and the fee alone can get you caught). When the checker's examples settled the risk rule, the rule went into the design.

## 2. Steering

`.kiro/steering/` is loaded into every session for this project:

- `product.md`: the story frame and its limits. Static site only (judges must be able to play free and offline). Every person, company and app in the story is fictional. Only tactics already public in government warnings and news, never operational detail. Horror is pressure and traces (a handprint on the quota board, a bandaged hand, sounds upstairs), never violence on screen. Every horror effect is driven by the supervisor's suspicion or a story event, and "Reduce effects" turns them off.
- `writing.md`: how Mark, Ava and the supervisor sound; a hint must read as normal chat to the supervisor and still carry a real red flag; the same numbers in every language; the fixed Chinese terms (话术本, 组长, 照着发, 偷偷提醒, 明着警告 and more).
- `tech.md`: the engine and the checker stay pure (no DOM, no `Math.random`, no `Date`), so property tests can replay thousands of random games; no `any`; `import type`; every property test is named after its id.
- `structure.md`: where everything lives.

## 3. Property-based tests

The chapter is a reducer, so fast-check can play it thousands of times with random answers, random answer times and timeouts. Fifteen properties:

| Id | Property |
|---|---|
| C1 | Suspicion and doubt stay in 0..100; the step index stays inside the chapter |
| C2 | The same actions give the same state and events |
| C3 | Caught is final: after an ending every action is rejected and changes nothing |
| C4 | An answered "Send it" never raises suspicion or doubt |
| C5 | Closer costs more: for a hint or warning, added suspicion behind ≥ near ≥ far |
| C6 | Each step's red flag unlocks once, in order |
| C7 | Money only moves while Mark's doubt is under 60, and the total is the sum of the transfers |
| C8 | A timeout is a "Send it" at the clock's end plus an 8-point fee |
| K1 | The checker gives the same output for the same input; the score is the sum of the signal weights |
| K2 | Adding a known risky phrase never lowers the score or the risk |
| K3 | Blank input is low risk with no signals |
| K4 | Every quoted match is a real part of the input |
| A1 | The room's ambience follows suspicion: never quieter, never back in tune |
| A2 | No ambience in the prologue or after an ending |
| A3 | Footsteps only while he comes closer, never quieter as he arrives |

Together with route tests (one scripted run per ending), content checks (both languages have the same skeleton) and checker examples (including 18 ordinary messages that must stay low risk), there are 83 tests in 9 files.

## 4. Five subagents at once, in git worktrees

Once the spec, steering and engine were committed, Kiro started five subagents in parallel, each in its own git worktree and branch, so they could not overwrite each other:

| Branch | Task |
|---|---|
| `ch1-en` | Chapter 1 in natural US English: texts, emojis, the supervisor's orders, the room lines |
| `ch1-zh` | Chapter 1 in Chinese on the same skeleton |
| `ch1-checker` | Check a message: English and Chinese signals, K1 to K4, 27 examples |
| `ch1-ui` | All screens, the supervisor's shadow and reflection, CCTV cut-ins, sound |
| `ch1-props` | Properties C1 to C8 |

The parent session merged each branch as it finished, re-ran the typecheck, the tests and the build after every merge, and brought the Chinese script in line with the polished English. The whole wave used about 98 credits. The entrant approved the budget before it started.

## 5. Hooks

`.kiro/hooks/` holds three hooks in Kiro's v1 hook format:

- `stop-quality-gate.json` (Stop): when the agent ends a turn with changes under `src/` or `tests/`, run the typecheck and the tests. A failure goes back to the agent as `{"decision":"block","reason":...}` with the last 30 lines of output, so it keeps working instead of stopping on red tests.
- `chapter-text.json` (PostFileSave on a chapter file): run the chapter content tests, and remind the agent that a change to the English chapter needs the same change in the Chinese one.

## 6. A real browser, every run

`npm run e2e` builds the game and plays it in Ego Lite, a real Chromium browser driven by script, at 1440×900. It plays to all three endings in English and to Harvest in Chinese, and checks 39 things the unit tests cannot see: the prologue, the answer clock and its timeout, both CCTV cut-ins, the shadow and reflection, the mood bands, choice contrast (4.5:1) under every mood, reduced effects, the debrief's report links, the checker, Chinese with no English left on screen, audio start, no network requests, no page errors, and the layout on every day of the chapter.

The layout checks came from reading the run's screenshots. Each bug got a check that fails without its fix:

- Each choice's effect line used the class name `fx`, which belongs to the full-screen effects layer, so the lines were drawn on top of each other at the top-left of the window.
- Mark's newest message was hidden under "Mark is waiting for your reply…".
- On four English days the script column hid 18 px; from day 6 the red flag strip overflowed.
- The prologue caption's fade-in animation replaced its centering transform, so the text ran off the right edge.

The latest report is `docs/e2e-last-run.txt`.

## 7. Research and judgment

Kiro used web search for every number in the README and the debrief, and preferred government sources (FTC, FBI IC3, UN). Some calls it made along the way:

- The fake job's pay changed from $2,800 to $1,500 a month (against $300 at home), after a UN migration agency survivor story put a real offer at $1,200.
- Reddit was blocked by the browser's administrator policy. Kiro reported it and used other sources instead of working around the block.
- The entrant generated the ten photos with ChatGPT from Kiro's prompts, and Kiro checked each one before use. It measured the monitor's screen with pixel scans, confirmed with a difference image that the three CCTV frames share one camera, and found two problems: the phone in the first prologue photo showed a recognizable real skyline under a caption about Bangkok, and the passport cover carried a word. It covered the word with a texture patch. For the phone it blurred the picture as a stopgap and wrote an edit prompt; the entrant's edited image then replaced the blurred one.

## 8. Memory across a long night

Kiro Crew's work ledger kept the goal, the phase, the next step and the artifacts across several context compactions, and its lessons kept the entrant's corrections (for example: lead with a hook and next-step guidance, because the first build bored the entrant).
