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

## Sound (`src/audio/`)

- `cues.ts` is pure. `cuesFor(story, events)` maps engine events to named cues. `ambienceFor(dread, phase)` returns hum loudness, air noise, detune wobble and the heartbeat period.
- `synth.ts` builds every cue from oscillators and filtered noise (WebAudio). No audio files. The AudioContext is created on the first click; while sound is off the master gain is 0 and no cue plays.

Properties (`tests/audio.property.test.ts`):

- **A1 Ambience follows dread**: as dread rises, hum, noise and wobble never drop, and the heartbeat never slows. (R10.3)
- **A2 Quiet ending**: once an ending shows, the ambience is silent.

## Your Ledger (`src/ledger/`)

- `analyze(input)` is pure. It returns clause cards, risk flags, a score, a rating and an email draft. Nothing is stored or sent. (R8)
- Flags and weights: no date (empty "when"), vague date ("when" has no digit, month, weekday, today, tonight or tomorrow), vague condition (phrase list), soft words in "what" (phrase list), spoken only, no witness (spoken only and nobody else heard), asks you to sign (weight 2). All others weigh 1.
- Rating: score 0 is Solid, 1 to 2 is Shaky, 3 or more is Hollow.

Properties (`tests/yourLedger.property.test.ts`):

- **L1 Rating bands**: the rating always matches the score bands, and the score is the sum of the flag weights.
- **L2 Risk never helps**: making any answer riskier never lowers the score or the rating.
- **L3 Email quotes the promise**: the draft always asks for written confirmation and contains the promise text.
- **L4 Consistent flags**: flag ids are unique; "no date" and "vague date" never both appear; "no witness" implies "spoken only"; the same input gives the same result.

## Languages (R11)

- `src/lang.ts`: `Lang = 'en' | 'zh'`. English is the default and the contest language.
- `src/content/story.zh.ts` holds the Chinese `Story`. `tests/story.zh.test.ts` checks that it has the same skeleton as the English story (every id, link, kind, voice, stamp, minute, dread value, leverage, variant key and the password are equal, and every block has the same parts in the same places; only text differs), and runs the same integrity checks. A Chinese document stays under 260 characters, the counterpart of 120 English words.
- `src/ui/strings.ts` holds one table of UI strings per language. The Chinese table has the English table's type, so a missing string fails the type check.
- A Preact context gives every screen `{ lang, story, t }`. The language changes only on the title screen and is saved with the settings in `src/ui/storage.ts`; `?lang=` in the address wins on load.
- Chinese has no spaces, so text decay at high dread works on 2-character chunks.
- No web fonts: Chinese uses the system's own fonts (PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC).
- Clock: English shows "11:42 PM", Chinese shows "23:42", in the UI and in the story alike.
- Your Ledger: `analyze(input, lang)` uses Chinese word lists for dates (月, 日, 号, 周一 to 周日, 星期, 今天, 明天), vague conditions and soft words, and drafts the email in Chinese. L1 to L4 hold in both languages.

## Art direction (`src/ui/Crane.tsx`)

Changed after review on 2026-12-01: the first build drew Crane as a cartoon face (glowing eyes, painted smile, big red tie), and it read as cheap. A faceless silhouette replaced it, but the entrant said a masked boss was fine and only that drawing was crude. On 2026-12-02 four masks were drafted in the real scene, each after references (The Lady in Little Nightmares, No-Face in Spirited Away, the Lethal Company masks, the Buckshot Roulette dealer, a museum Noh mask). The entrant picked D, the real Noh mask, as the scariest.

- Crane wears a real Noh mask: Japan, 1336 to 1573, from The Met's public-domain collection, cut from its backdrop (`src/assets/noh-mask.png`). It is the only photo in the game. Everything around it is drawn: short hair over the mask's top edge, ears and a sliver of jaw in the desk light, a suit with a small dark tie. He sits against floor-to-ceiling venetian blinds at a desk with a brass nameplate and his pen.
- The desk light is below him: the mask throws its shadow upward onto his face, and its forehead is darker than its chin.
- A Noh mask seems to change its expression as the head tilts. His mask tips down and clouds over at leverage 3+, and further when a counter lands. His pose also carries the mood: leaning in at leverage 3+, a glitch and a light stutter when countered, closer at panic. During the final offer the agreement lies on his desk.
- Never a drawn cartoon face: no painted features, glowing eyes or oversized props. A head drawn as one dark blob around a mask read as a hood, so hair, ears, jaw and neck are separate parts. Glowing outlines read as a sticker; keep the edge light to the window's own bloom.
- On the desktop he appears only in the screen's reflection. From the dread band the blinds reflect in the glass. At panic someone stands between you and that window: the stripes and a soft glow of the window stop at his outline, his pale mask shows over your shoulder, and every few seconds the reflection surges so he is plain to see for a moment. Stripes alone broke his outline into dashes over busy windows; the glow keeps it one shape. A reflection only adds light, so his body is missing light and only the mask is bright. "Reduce effects" keeps the reflection steady.
- The light behind him is `--room-light`, which follows the dread band from cold white to red. Only the light source flickers in the meeting, so his lines stay readable.
- Mood never costs the controls. At panic, waiting buttons are outlined rather than faded, the room confirm keeps white text on dark red, and the vignette leaves the top bar alone. `npm run e2e` checks a 4.5:1 contrast on the Pin button and the room confirm at panic.
- `npm run e2e` checks the mask in the scene and that its photo loads, the mask tipping down after a counter, the agreement on the desk, the window glow at dread, the figure, the mask and the surge at panic, and his closer pose.
