# Devpost submission draft (Kiroween 2026)

Category: **Costume Contest**. The registration draft once said Frankenstein; switch it before submitting.

## Project name

PROMISE.EXE

## Elevator pitch (under 200 characters)

Trafficked into a scam compound, you must run a romance-crypto scam on a lonely widower in Ohio. Send the script, slip him a hint, or warn him, while the supervisor walks behind you.

## Links

- Play: https://feifeida57.github.io/promise-exe/ (desktop browser, 5 to 10 minutes, free, no sign-up)
- Code: https://github.com/feifeida57/promise-exe (MIT, `.kiro/` included)
- Video: (YouTube link, under 3 minutes)

## Inspiration

Americans reported about $16 billion in fraud losses to the FTC in 2025, a record. The FBI's IC3 counted $20.9 billion, with cryptocurrency investment fraud the single costliest type at $7.2 billion, and people over 60 carried 37% of the losses. Many of the people typing those messages are victims too: the UN estimates 300,000 people are held in scam compounds in Southeast Asia, lured there by fake job offers.

Most anti-scam advice is a list of rules that is easy to nod at and forget. We wanted players to learn the red flags from the side of the chat where they are written: as lines you are ordered to type, by someone standing behind your chair.

## What it does

**Chapter 1, "Wrong Number"** puts you at desk 41 in Silver Lotus Tech Park, a fictional compound on a river border. You came for a $1,500-a-month customer service job. They took your passport and gave you a persona, "Ava Lin", and a target: Mark Dawson, 54, a retired science teacher in Columbus, Ohio, widowed two years ago.

For eight days the script orders the next move of a pig-butchering scam: the wrong-number text, the switch to another app, love that comes too fast, a face-swapped video call, an "auntie's" trading app, a small win, the big transfer, the "tax" to withdraw. Each day you have 12 seconds to:

1. **Send it**: the script's line.
2. **Slip a hint**: a line that looks normal to the supervisor but carries a real red flag Mark can notice (a "morning coffee" photo with a wall clock at 10:05 PM; a trading app whose logo is misspelled "AURIUM TRDAE"; "the first withdrawal always goes through").
3. **Warn him**: "This is a scam. Don't send it."

Every hint and warning raises Mark's doubt and the supervisor's suspicion. The supervisor patrols the aisle on a fixed schedule per day: his footsteps get louder, his shadow falls across your desk, and when he is right behind you his reflection darkens your screen and the CCTV view cuts in. A hint costs half while he is far away and double while he stands behind you. Run out of time and he sends the script line himself.

Three endings: **Harvest** (Mark loses $223,900, his savings and his 401(k)), **Hang Up** (Mark's doubt reaches 60, he stops paying and reports the account), and **Building C** (suspicion reaches 100).

After any ending, the **debrief** shows the eight red flags from the inside, what to do, and where to report (FTC ReportFraud, FBI IC3). Then **Check a message** lets you paste a real text you received: it lists the scam signals it finds with the matched words and why they matter, rates the risk, and says what to do. It runs in the browser and never stores or sends what you paste.

The whole game is also in Simplified Chinese, under the same rules and numbers.

## The costume

The interface is the costume. You wear Ava's face through a face-swap app whose icon is a centuries-old Noh mask from The Met's public-domain collection; on day 4, if you let the face slip, the mask flickers through. The horror is pressure, not gore: a handprint on the quota board, an empty chair at desk 37, a bandaged hand the next day, a heavy thud upstairs, and the man who walks the aisle. As suspicion rises the room darkens and reddens, the ambience tightens, and text trembles, but the choice buttons stay steady and readable (4.5:1 contrast in every mood). "Reduce effects" and the system's reduced-motion setting turn off flicker, shake, flashes and the CCTV cut-ins.

## How we built it

With Kiro, spec first. Details in `docs/KIRO_USAGE.md`.

- **Spec-driven development.** The entry began as an office horror puzzle with its own spec. When the entrant played it and found it boring, Kiro diagnosed why (a slow start, no next-step guidance), researched US scam data, and the entry pivoted in one day to this game with a new spec: requirements R1 to R10, a design with eight correctness properties, and tasks ticked only after their tests passed.
- **Steering.** Product, writing, tech and structure rules: a pure engine, no real brands in story text, horror as traces, the same numbers in every language, and how Ava, Mark and the supervisor talk.
- **Parallel subagents.** Five Kiro subagents worked at once in separate git worktrees (English script, Chinese script, message checker, UI, properties), then the parent merged and re-tested each branch.
- **Property-based testing.** 15 fast-check properties over a pure reducer, such as "caught is final", "closer costs more" and "money only moves while doubt is under 60". 83 tests in total.
- **Hooks.** A Stop hook runs the typecheck and tests and sends failures back to the agent; file-save hooks run the chapter text checks and keep the Chinese chapter in step with the English.
- **Real-browser testing.** An Ego Lite script plays the built game to all three endings and checks 39 things unit tests cannot see, including the layout on every day in both languages. Each layout bug found in its screenshots got a check that fails without the fix.

Stack: TypeScript, Preact, Vite, the Web Audio API (every sound is synthesized), fast-check, vitest. A static site with no backend, no analytics and no runtime AI calls, so it stays free to play offline.

## Challenges

- **Making a hint feel like a choice, not a password.** Each hint had to pass as normal chat to the supervisor and still carry a real-world red flag Mark could plausibly catch. The writing rules in steering made that a checkable standard for every line.
- **Fear without gore.** The steering file sets the line: traces, sounds and the supervisor's presence, never violence on screen.
- **Never a scam manual.** The game only uses tactics already described in public FTC, FBI and UN material, and never shows how to run them.
- **Two languages, one game.** Content tests force the Chinese chapter to match the English skeleton exactly: steps, choices, numbers, patrol times, transfers.

## Accomplishments

- A complete, replayable chapter with three endings that teaches eight real red flags in 5 to 10 minutes.
- A message checker that turns the lesson into something you can use on your own phone tonight.
- A pivot from a finished game to a better one in a day, with the spec, the tests and the browser checks moving together.

## What we learned

A rule you read is easy to forget. A rule you were forced to break, with someone behind your chair, sticks.

## What's next

- **Chapter 2, "The Recruiter"**: a task scam on a job seeker ("$300 a day to rate apps from your couch, just reply YES"), where the player now writes the job offers.
- **Chapter 3, "Grandma's Phone"**: a phantom-hacker scam on an older woman: first "her bank", then "the FBI", then a courier at the door for her gold.
- More languages, starting with Japanese.

## How to test

Open the play link in a desktop browser (1280×720 or larger) and choose Play Chapter 1. Sound is on by default; the toggle is on the title screen.

- **Harvest**: press 1 every day.
- **Hang Up**: slip hints (2) while the supervisor is far away, until Mark's doubt reaches 60 before day 6.
- **Building C**: warn him (3) while the supervisor stands behind you.
- **Check a message**: from the title screen, try an example or paste your own text.
