# Requirements: PROMISE.EXE, Chapter 1 "Wrong Number"

Source: the entrant's pivot on 2026-12-03 after playing the office game twice ("boring, I don't know what to do next, nothing grabs me", "it needs social value"). Approved in the Kiro Crew chat: an anti-scam game about US scams told from inside a Southeast Asian scam compound, in chapters; Chapter 1 targets a love seeker; style B (seated at the desk) with CCTV cut-ins; a little visible blood; strong fear and pressure. Outline in Chinese: `docs/chapter1-outline.zh.md`.

## Glossary

- **Step**: one day of the script. Eight steps, d1 to d8.
- **Choice**: follow (send the script line), hint (a normal-looking line with a real red flag in it), warn (tell Mark plainly).
- **Suspicion**: the supervisor's, 0 to 100. At 100 you are caught.
- **Doubt**: Mark's, 0 to 100. From 60 he stops at the next transfer.
- **Watch**: where the supervisor is: far, near or behind you.
- **Red flag card**: one real-world warning sign, unlocked by each step.

## R1 Title and settings

1. WHEN the page loads THE SYSTEM SHALL show the title, the tagline, "Play Chapter 1", Chapters 2 and 3 as locked teasers, "Check a message", a content note, the language switch (English, 中文), a sound toggle and a "Reduce effects" toggle.
2. THE SYSTEM SHALL keep settings in local storage only. `?lang=zh` or `?lang=en` in the address picks the language.

## R2 Prologue

1. WHEN the player starts Chapter 1 THE SYSTEM SHALL show four photo slides with captions (the job ad, the van, the river, the passport), each about five seconds, with "Skip".
2. THEN THE SYSTEM SHALL show who you must be (Ava), who you must scam (Mark) and the two goals: the supervisor's quota and your own ("Save Mark. Don't get caught.").

## R3 A step

1. WHILE a step is open THE SYSTEM SHALL show Mark's chat, the script's order, three choice buttons with their text and their effect in words, and a 12-second answer clock.
2. WHEN the clock runs out THE SYSTEM SHALL send the follow line for you, add suspicion, and show the supervisor's line.
3. WHEN you choose THE SYSTEM SHALL change suspicion and doubt by the choice's values, scaling added suspicion by where the supervisor is (far ×0.5, near ×1, behind ×2), then show Mark's reply.
4. WHEN you hint or warn while the supervisor is behind you THE SYSTEM SHALL show his reaction line.
5. Every step SHALL unlock its red flag card once.

## R4 The supervisor

1. THE SYSTEM SHALL move the supervisor through each step's patrol table and make his position plain: footsteps that grow louder, his shadow on your desk, his reflection in your screen.
2. WHEN he arrives behind you THE SYSTEM SHALL cut to the CCTV view for about 1.5 seconds (not with "Reduce effects").
3. AS suspicion rises THE SYSTEM SHALL dim and redden the light and make text tremble (mood bands at 30, 60 and 85).

## R5 Money and endings

1. At d6, d7 and d8 Mark moves money ($700, $186,000, $37,200) unless his doubt has reached 60; then he stops, and the chapter ends in "Hang Up".
2. WHEN suspicion reaches 100 THE SYSTEM SHALL end the chapter in "Building C".
3. WHEN d8 ends with Mark still paying THE SYSTEM SHALL end in "Harvest".
4. "Hang Up" SHALL use its "lost" lines when Mark had already sent money.

## R6 Debrief

1. AFTER any ending THE SYSTEM SHALL show all eight red flag cards (the unlocked ones marked), what to do, and where to report (FTC ReportFraud, FBI IC3), then the locked Chapters 2 and 3, "Play again" and "Check a message".

## R7 Check a message

1. THE SYSTEM SHALL let the player paste a message and show its scam signals, each with the matched words and why it matters, an overall risk (low, medium, high) and what to do, in the chosen language.
2. THE SYSTEM SHALL keep the pasted text in memory only: never stored, never sent.

## R8 Sound

1. THE SYSTEM SHALL synthesize every sound in the browser: an incoming message, typing, the clock's last three seconds, footsteps, CCTV static, a sting per ending, and a room ambience that tightens as suspicion rises.
2. Audio starts only after a click and stays silent while sound is off.

## R9 Languages

1. English and Simplified Chinese tell the same chapter under the same rules: every step, choice, number, patrol time and transfer is equal; only the words differ.

## R10 Quality bar

1. Static files only; no network request after load.
2. Operable by keyboard: the choices on 1, 2 and 3.
3. Readable under every mood: choice text keeps 4.5:1 contrast.
