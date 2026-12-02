# Requirements: PROMISE.EXE

Source: PRD v0.2 (2026-11-30), approved by the entrant in the Kiro Crew chat. Category: Costume Contest.

## Glossary

- **Run**: one night, from 11:00 PM to an ending.
- **Document**: a mail, chat thread, file or calendar event the player can open.
- **Evidence**: a clippable sentence inside a document.
- **Promise**: a logged statement by Ellis Crane, split into clauses.
- **Clause**: one checkable part of a promise (condition, claim, reward or timeline).
- **Pin**: attaching one clipped evidence item to one clause.
- **Stamp**: the verdict a correct pin gives a clause: MET, FALSE, BROKEN or RECYCLED.
- **Card**: the counter a player owns after a clause is stamped.
- **Dread**: a 0 to 100 stress value that drives UI decay and some costs.
- **Leverage**: the number of meeting lines the player countered.

## R1 Start and settings

As a player, I want a clear title screen, so that I can start, learn the rules and set sound and effects.

1. WHEN the page loads THE SYSTEM SHALL show the title, a content note, "Begin shift", "How to play", a sound toggle, a "Reduce effects" toggle and a language switch (R11).
2. WHEN the player begins a shift THE SYSTEM SHALL start a run at 11:00 PM with dread 0 and show the desktop.
3. WHILE "Reduce effects" is on, or the OS requests reduced motion, THE SYSTEM SHALL not flicker, shake or flash.
4. THE SYSTEM SHALL keep settings in local storage only.
5. THE SYSTEM SHALL let the player mute or unmute sound at any time during a run.

## R2 Documents and evidence

As a player, I want to read the office's mail, chat, files and calendar and clip the lines that matter.

1. THE SYSTEM SHALL offer 18 documents across Mail, Chat, Files and Calendar.
2. WHEN the player opens a document for the first time THE SYSTEM SHALL advance the clock 2 minutes, or 3 minutes WHILE dread is 85 or more.
3. WHEN the player reopens a document THE SYSTEM SHALL not advance the clock.
4. WHEN the player clips an evidence line in an opened document THE SYSTEM SHALL add it to the evidence board; clipping it again SHALL change nothing.
5. IF a document is locked THEN THE SYSTEM SHALL ask for a password. A wrong password SHALL cost 1 minute and 5 dread. The right one SHALL unlock the document for the rest of the run.

## R3 Promise ledger

As a player, I want to split each promise into clauses and prove or break each clause.

1. THE SYSTEM SHALL list 4 promises with 9 clauses in the Ledger from the start of a run.
2. WHEN the player pins clipped evidence to a clause and the pair is valid THE SYSTEM SHALL stamp the clause, grant its card and advance the clock 1 minute.
3. WHEN the pair is invalid and new THE SYSTEM SHALL add 12 dread and 3 minutes.
4. WHEN the same invalid pair is tried again THE SYSTEM SHALL reject it at no cost.
5. IF the evidence has not been clipped THEN THE SYSTEM SHALL reject the pin.
6. WHEN a clause is already stamped THE SYSTEM SHALL reject further pins to it at no cost.

## R4 Time, dread and story events

1. THE SYSTEM SHALL keep dread within 0 to 100 and the clock within 0 to 60 minutes.
2. WHEN the player breathes THE SYSTEM SHALL subtract 25 dread and add 4 minutes, at most 3 times per run.
3. WHEN the clock passes 11:15, 11:30, 11:45 and 11:55 THE SYSTEM SHALL fire each story event exactly once; 11:30 and 11:45 each add 5 dread.
4. WHEN the clock reaches 60 minutes, or dread reaches 100 during the investigation, THE SYSTEM SHALL start the meeting.
5. THE SYSTEM SHALL show dread through four bands: calm (0 to 29), uneasy (30 to 59), dread (60 to 84) and panic (85 to 100).

## R5 Meeting

1. WHEN the meeting starts THE SYSTEM SHALL present 5 lines from Ellis Crane in order.
2. WHEN the player presents a card that counters the current line THE SYSTEM SHALL add 1 leverage and move to the next line.
3. WHEN the player presents a card that does not counter it THE SYSTEM SHALL add 15 dread and stay on the line.
4. WHEN the player stays silent THE SYSTEM SHALL move to the next line without leverage.
5. A line SHALL add leverage at most once.
6. WHEN dread reaches 100 during the meeting THE SYSTEM SHALL end the run with KEPT.

## R6 Final choice and endings

1. AFTER the fifth line THE SYSTEM SHALL offer four choices: Sign it, Walk out, Put it in writing, Read the fine print aloud.
2. "Put it in writing" SHALL require leverage of 3 or more. "Read the fine print aloud" SHALL require leverage of 4 or more and both agreement cards. Locked choices SHALL stay visible with their requirement.
3. THE SYSTEM SHALL map the choices to the endings KEPT, EXIT INTERVIEW, WRITTEN DOWN and FULFILLED: 0.
4. THE SYSTEM SHALL show run stats, the endings found so far and a "Play again" button that starts a clean run.

## R7 Replay memory (P1)

1. THE SYSTEM SHALL store the night count and the last ending in local storage.
2. WHEN a later run starts THE SYSTEM SHALL vary at least one AI-copy line according to the last ending, without changing rules or answers.

## R8 Your Ledger (P1)

1. AFTER an ending THE SYSTEM SHALL offer "Your Ledger", a form for one real-life promise: who, what, when, condition, in writing, witness, and whether it asks you to sign something.
2. THE SYSTEM SHALL show the promise as clause cards, risk flags (no date, vague condition, verbal only, no witness, asks you to sign) and a rating of Solid, Shaky or Hollow.
3. THE SYSTEM SHALL draft a follow-up email that asks for written confirmation, with a copy button.
4. THE SYSTEM SHALL neither store nor send this input.
5. THE SYSTEM SHALL offer an example that fills the form with a promise from the game.

## R10 Sound (P1)

1. THE SYSTEM SHALL synthesize every sound in the browser and ship no audio files.
2. WHEN a game event happens THE SYSTEM SHALL play its cue: open, clip, unlock, stamp, wrong pin, story messages, meeting, counter, wrong card, silence, final offer and each ending.
3. WHILE a run is in progress THE SYSTEM SHALL play an office ambience that grows louder and more out of tune as dread rises, with a heartbeat from the dread band up.
4. THE SYSTEM SHALL start audio only after a click (browser autoplay rules) and stay silent while sound is off.

## R9 Quality bar

1. THE SYSTEM SHALL run as static files and make no network request after load.
2. THE SYSTEM SHALL be operable by keyboard; stamps SHALL carry text, not color alone.
3. All game text SHALL be fictional. English is the default language (R11).

## R11 Languages (P1)

Added 2026-12-02 at the entrant's request: they play in Chinese. Japanese is deferred.

As a player who reads Chinese better than English, I want the whole game in Simplified Chinese, so that I can play it.

1. THE SYSTEM SHALL offer English and Simplified Chinese (中文) on the title screen. English is the default.
2. WHEN the player picks a language THE SYSTEM SHALL keep it in local storage. `?lang=zh` or `?lang=en` in the address SHALL also pick it.
3. Both languages SHALL tell the same story under the same rules: every document, evidence line, clause, card, meeting line, event and ending exists in both, with the same ids, links, numbers and password. Only the words differ.
4. THE SYSTEM SHALL show every visible word in the chosen language. Names stay in Latin letters: Ellis Crane and the other people, Hollowmere, and the PROMISE.EXE logo.
5. Your Ledger SHALL read a promise written in the chosen language and draft its email in that language.
6. The language SHALL change only on the title screen, so one run never mixes languages.
