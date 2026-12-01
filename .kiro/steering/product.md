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
- Draw all art in code (SVG/CSS) and synthesize all sound with WebAudio. Any binary asset needs a row in `ASSETS.md` with its license.
- Every horror effect is driven by the `dread` value or a story event. "Reduce effects" (and `prefers-reduced-motion`) turns off flicker, shake and flashes.
- Target desktop browsers at 1280x720 and up. Small screens only need to load and show a "best on desktop" notice.
- A full run takes 8 to 12 minutes.
- Never draw a cartoon face for Crane or anyone else: no mask-like heads, glowing eyes or oversized props. Show people through silhouette, light, reflection and real office detail. Reason: the code-drawn face looked cheap in review, and what the player cannot quite see is scarier.
