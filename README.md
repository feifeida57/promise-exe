# PROMISE.EXE

*Your boss made you promises. The system kept the receipts.*

A workplace horror puzzle for **Kiroween 2026** (Costume Contest). It is 11:00 PM on floor 13 of Hollowmere. At midnight your director, Ellis Crane, wants you in Room 13B with a pen. You have one hour to read the office, prove which of his promises were lies, and decide what to do with that pen.

**Play:** https://feifeida57.github.io/promise-exe/ (desktop browser, about 10 minutes, no sign-up, works offline once loaded). English or 简体中文: pick on the title screen, or add `?lang=zh` to the address.

## How it plays

1. **Read** mail, chat, files and calendar. Opening something new costs in-game minutes.
2. **Clip** the faintly glowing lines. They go to your evidence board.
3. **Pin** evidence to the clauses of Crane's promises in the Ledger. A correct pin stamps the clause MET, FALSE, BROKEN or RECYCLED and gives you a counter card. A wrong pin costs time and raises dread.
4. **Counter** him at midnight. Answer each of his five lines with the right card, or with silence.
5. **Choose** what to do with the agreement he slides across the table. There are four endings; one hides behind the fine print.

Dread is both the horror and the rules. As it rises, the OS turns red, text decays, the window shakes, the office hum drifts out of tune, a heartbeat starts, opening files gets slower, and at panic you are no longer alone in the reflection of your screen. At 100, your hand signs for you. "Reduce effects" (or your system's reduced-motion setting) turns off flicker, shake and flashes.

Three former colleagues are still "online" tonight. They are not quite who they were. Play again, and they remember what you did last night.

Crane wears a real Noh mask, a 14th to 16th century piece from The Met's public-domain collection; everything around it is drawn in code. Noh masks seem to change expression as the head tilts. His tips down when you corner him.

## Your Ledger

After an ending, **Your Ledger** checks one promise from your real job. Type who promised what, when and on what condition. It splits the promise into clauses, flags the risks (no date, vague date, vague condition, soft words, spoken only, no witness, asks you to sign), rates it Solid, Shaky or Hollow, and drafts a polite email that asks for it in writing. It runs entirely in your browser: nothing is saved or sent. It is a thinking aid, not legal advice.

## Why this story

The game is fiction: no real company, person or law appears in it. It grew out of two 2026 news threads: layoffs that companies tie to AI (see trackers such as [this one](https://www.aiexposure.org/analysis/company-ai-layoff-announcements-2026)), and new rules about AI "digital replicas" of real people (for example, [reporting on California's SB 1111](https://www.recordinglaw.com/news/california-sb-1111-digital-replica-likeness/)). PROMISE.EXE asks what it means when a company keeps its promises to your copy instead of to you. Outside the game the lesson is plain: get promises in writing, with a date and a condition, and read what you sign.

## Built with Kiro

PROMISE.EXE was built with the Kiro Crew desktop app, spec first.

- **Spec-driven development.** `.kiro/specs/promise-exe/` holds the requirements (WHEN / THE SYSTEM SHALL), the design with its correctness properties, and the task list. Code was written against the spec, and a task was ticked only after its tests passed.
- **Steering.** `.kiro/steering/` holds the product, tech, structure and writing rules, such as "the engine stays pure" and "no real company names in game text". Kiro Crew loads them into every session for this project.
- **Property-based testing.** fast-check checks 15 properties: dread stays in bounds, every stamp needs clipped evidence, nothing counts twice, every state can still reach an ending, the soundscape follows dread, Your Ledger never rates a riskier promise as safer, and more.
- **Agent hook.** `.kiro/hooks/stop-quality-gate.sh` is a Kiro Crew Stop hook. When the agent ends a turn with changed code, it runs the typecheck and the tests, and sends the agent back to work if either fails.
- **MCP tools.** Kiro Crew's own MCP tools kept the product document versioned as an artifact, kept a work ledger across days, and raised a notification whenever a command needed approval.
- **Browser testing.** `npm run e2e` plays the real build in a real browser (Ego Lite) for three nights and checks 27 things the unit tests cannot see: themes, reduced effects, Your Ledger, the audio engine, network requests and page errors. The latest report is in `docs/e2e-last-run.txt`.

## Run it locally

Requires Node 24.

```bash
npm ci
npm run dev     # http://127.0.0.1:5173
npm test        # unit and property tests
npm run build   # static site in dist/
```

`npm run e2e` is optional and needs the Ego Lite browser CLI (`ego-browser`).

## Project layout

| Path | What it holds |
|---|---|
| `src/engine/` | Pure game rules: `step(story, state, action)` |
| `src/content/story.ts` | The whole night as data |
| `src/ui/` | Preact screens |
| `src/audio/` | Event-to-sound mapping and the WebAudio synthesizer |
| `src/ledger/` | Your Ledger analysis (pure) |
| `tests/` | vitest and fast-check tests |
| `scripts/` | The Ego Lite end-to-end run |
| `.kiro/` | Specs, steering and the hook |

## Credits and license

Made for Kiroween 2026 during the submission period. See [ASSETS.md](ASSETS.md) for assets, dependencies and prior work. Released under the [MIT license](LICENSE).
