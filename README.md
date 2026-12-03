# PROMISE.EXE

*They promised you a job. Now you make the promises.*

An anti-scam horror game for **Kiroween 2026** (Costume Contest), told in chapters. You answered a job ad: customer service in Bangkok, $1,500 a month. Now you sit at desk 41 in a guarded scam compound on a river border. They took your passport. They gave you a fake face, a script and a target in Ohio. The supervisor walks the aisle behind you.

**Play:** https://feifeida57.github.io/promise-exe/ (desktop browser, 5 to 10 minutes, no sign-up, works offline once loaded). English or 简体中文: pick on the title screen, or add `?lang=zh` to the address.

## Chapter 1: Wrong Number

You must be "Ava Lin", a flower-shop owner in San Francisco who does not exist. You must scam Mark Dawson, 54, a retired science teacher in Columbus, Ohio, who lost his wife two years ago. The script is a pig-butchering scam: a text to the wrong number, a move to another chat app, love that comes too fast, a face-swapped video call, an "aunt" with a crypto app, a small win, the big transfer, and a "tax" to withdraw.

Each of the eight days the script gives you an order and 12 seconds. You choose:

| Key | Choice | What it does |
|---|---|---|
| 1 | **Send it** | The script's line. Mark trusts you more. The supervisor relaxes. |
| 2 | **Slip a hint** | A line that reads like normal chat but carries a real red flag Mark could notice: a "morning coffee" photo with a wall clock at 10:05 PM, a typo in the trading app's logo, "the first withdrawal always goes through". |
| 3 | **Warn him** | "This is a scam. Don't send it." Mark's doubt jumps. So does the supervisor's suspicion. |

The supervisor is the clock you cannot see. His footsteps grow louder, his shadow falls across your desk, and when he stands right behind you his reflection darkens your screen and the CCTV cuts in. A hint costs half while he is far away, and double while he is behind you. If your clock runs out, he sends the script line himself.

Three endings:

- **Harvest**: Mark loses $223,900, his savings and his 401(k). Your quota is met.
- **Hang Up**: Mark's doubt reaches 60 before a transfer. He stops, reports the account, and the chapter sets up the next one.
- **Building C**: the supervisor's suspicion reaches 100. "Tomorrow you go to Building C."

After any ending, the debrief shows the eight red flags you saw from the inside, what to do, and where to report (FTC ReportFraud, FBI IC3). Chapter 2 "The Recruiter" (a task scam on a job seeker) and Chapter 3 "Grandma's Phone" (a phantom-hacker scam on an older woman) are locked teasers.

## Check a message

The title screen and the debrief open **Check a message**. Paste a text you got from a stranger and it lists the scam signals it finds, quotes the words that matched, explains why each one matters, rates the risk low, medium or high, and says what to do. It knows the patterns from the game and from public FTC and FBI warnings: wrong-number openers, moving to another app, investment tips from an online friend, "pay a tax to withdraw", pay-to-work tasks, "move your money to a safe account", gift cards, crypto ATMs, gold couriers. It works in English and Chinese, runs entirely in your browser, and never stores or sends what you paste. It is a thinking aid, not a guarantee.

## Why this story

- Americans reported losing about **$16 billion** to fraud in 2025, the highest on record and about 25% more than in 2024 ([FTC, June 2026](https://www.ftc.gov/news-events/news/press-releases/2026/06/ftc-data-show-people-reported-losing-3-point-5-billion-imposter-scams-2025)).
- The FBI's Internet Crime Complaint Center logged **$20.9 billion** in losses in 2025, up 26%. Investment fraud was the costliest type at $8.6 billion, and cryptocurrency investment fraud alone caused $7.2 billion ([IC3 2025 report](https://www.ic3.gov/Media/PDF/AnnualReport/2025_IC3Report.pdf), [SecurityWeek summary](https://www.securityweek.com/fbi-cybercrime-losses-neared-21-billion-in-2025/)).
- People over 60 filed about 20% of those complaints but reported **$7.7 billion**, about 37% of the losses ([FBI Philadelphia](https://www.fbi.gov/contact-us/field-offices/philadelphia/news/fbi-philadelphia-highlights-world-elder-abuse-awareness-day-2026), [ELACA's breakdown of the IC3 data](https://elaca.org/2025-ic3-report-snapshot/)).
- Many of the people typing those messages are victims too. The UN Office on Drugs and Crime estimates that **300,000 people** are trapped in scam centers in Southeast Asia, most of them lured by fake job offers ([UN Information Center Washington](https://www.un.org/en/information-center-washington/digital-deception-how-online-job-postings-fuel-human-trafficking)). A UN human rights report in February 2026 documented torture, forced labor and food deprivation inside the compounds ([OHCHR](https://www.ohchr.org/en/press-releases/2026/02/un-report-details-grave-abuses-against-those-trafficked-scam-centres)).

Most anti-scam advice is a list of rules. PROMISE.EXE puts you on the other side of the chat, where every red flag is a line you are ordered to type, and then hands you a tool for the texts you get in real life. It is for anyone who gets texts from strangers, and for the families of older Americans.

## What is real and what is not

Every person, company, app and place inside the story is fictional: Silver Lotus Tech Park, Ava, Mark, the "AURIUM TRDAE" platform. The tactics are only ones already described in public government warnings and news reports, and the game never shows how to run them (no laundering, no platform building, no picking victims). The horror is pressure and traces, never violence on screen. The debrief, the red flag cards and the checker name real US agencies because they teach real-world action.

Content note: human trafficking, threats, a little blood, and money taken from a lonely man. "Reduce effects" (or your system's reduced-motion setting) turns off flicker, shake, flashes and the CCTV cut-ins.

## Built with Kiro

PROMISE.EXE was built with the Kiro Crew desktop app, spec first. [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) has the full write-up.

- **Specs.** `.kiro/specs/chapter-1/` holds the requirements (R1 to R10, WHEN / THE SYSTEM SHALL), the design with its correctness properties, and the task list. The earlier office game's spec stays in `.kiro/specs/promise-exe/`: on 2026-12-03 the entrant played that build, found it boring, and Kiro pivoted the entry to this game in one day, spec first again.
- **Steering.** `.kiro/steering/` holds the product, tech, structure and writing rules: the engine stays pure, no real brands in story text, horror is traces not gore, the same numbers in every language, and how Ava, Mark and the supervisor sound.
- **Property-based testing.** fast-check checks 15 properties, such as C3 "caught is final", C5 "closer costs more", C7 "money only flows below the stop line" and K2 "adding a risky phrase never lowers the risk".
- **Hooks.** `.kiro/hooks/` runs the typecheck and tests when the agent stops, runs the chapter text checks when a chapter file is saved, and reminds the agent to keep the Chinese chapter in step with the English one.
- **Parallel subagents.** Five Kiro subagents worked at once in separate git worktrees: the English script, the Chinese script, the message checker, the UI, and the properties. Their branches were merged back and checked together.
- **Browser testing.** `npm run e2e` plays the real build in a real browser (Ego Lite) to all three endings in English and to Harvest in Chinese, and checks 39 things unit tests cannot see: timing, CCTV cut-ins, layout on every day, contrast, reduced effects, the checker, audio start, network requests and page errors. The latest report is in `docs/e2e-last-run.txt`.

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
| `src/chapter/` | Pure chapter engine: `step(chapter, state, action)`, the rules, derived values |
| `src/content/` | Chapter 1 as data, in English (`ch1.ts`) and Chinese (`ch1.zh.ts`) |
| `src/checker/` | Check a message (pure): `checkMessage(text, lang)` |
| `src/ui/` | Preact screens: title, prologue, desk, CCTV, endings, debrief, checker |
| `src/audio/` | Event-to-sound mapping and the WebAudio synthesizer |
| `tests/` | vitest and fast-check tests |
| `scripts/` | The Ego Lite end-to-end run |
| `.kiro/` | Specs, steering and hooks |

## Credits and license

Made for Kiroween 2026 during the submission period. See [ASSETS.md](ASSETS.md) for assets, dependencies and prior work. Released under the [MIT license](LICENSE).
