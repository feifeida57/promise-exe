---
inclusion: always
name: product
description: What PROMISE.EXE is, who it is for, and the hard limits of the hackathon build
---

# Product: PROMISE.EXE

A workplace horror puzzle for Kiroween 2026 (Costume Contest category). One night, 11:00 PM to midnight, floor 13 of a company called Hollowmere. The player reads mail, chat and files, clips evidence, pins it to the clauses of their director's promises, then counters him in a midnight one-on-one. He wants a signature on a "Promise Extension Agreement" whose fine print turns employees into AI copies ("Continuity Agents").

Audience: office workers who have been promised a title, a bonus or a team that never came. The game teaches two habits: break a promise into checkable clauses and ask for it in writing; read the fine print before you sign.

## Rules

- Scope comes from `.kiro/specs/promise-exe/requirements.md`. Do not add a feature that is not there; propose it in chat instead.
- Ship a static site only: no backend, no runtime AI calls, no analytics, no web fonts, no remote images. Reason: judges must be able to play free and offline until 2027-01-29.
- All story content is fictional. Never name a real company, brand, product, law or public figure in game text. Real-world context belongs in the README only.
- Draw all art in code (SVG/CSS) and synthesize all sound with WebAudio. The one exception is Crane's mask, a public-domain museum photo bundled with the build. Any binary asset needs a row in `ASSETS.md` with its license.
- Every horror effect is driven by the `dread` value or a story event. "Reduce effects" (and `prefers-reduced-motion`) turns off flicker, shake and flashes.
- Target desktop browsers at 1280x720 and up. Small screens only need to load and show a "best on desktop" notice.
- A full run takes 8 to 12 minutes.
- English is the default language; Simplified Chinese tells the same story under the same rules (R11).
- Crane wears a real Noh mask (`src/assets/noh-mask.png`); everything around it is drawn in code. Never draw a cartoon face for anyone: no painted features, glowing eyes or oversized props. Show people through light, reflection and real office detail. Reason: the first code-drawn face looked cheap in review; on 2026-12-02 the entrant picked the real mask from four drafts rendered in the scene.
