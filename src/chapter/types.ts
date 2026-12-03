/**
 * Chapter 1, "Wrong Number". You are a trafficked typist in a scam compound, forced to run a
 * pig-butchering script on Mark, an American widower. Each step you send the script's line, slip
 * him a hidden hint, or warn him outright, while the supervisor walks the aisle behind you.
 */

/** What you do with the line the script wants you to send. */
export type ChoiceKind = 'follow' | 'hint' | 'warn';
/** Where the supervisor is while you answer. */
export type Watch = 'far' | 'near' | 'behind';
export type EndingId = 'harvest' | 'hangup' | 'caught';
export type Speaker = 'mark' | 'ava' | 'boss' | 'system';
export type Phase = 'prologue' | 'play' | 'ending';

/** Images the chapter uses. The UI maps each key to a file in src/assets/ch1/. */
export type ImageKey =
  | 'desk'
  | 'cctvEmpty'
  | 'cctvWalk'
  | 'cctvBehind'
  | 'ava'
  | 'mark'
  | 'proPhone'
  | 'proVan'
  | 'proRiver'
  | 'proPassport';

export interface Line {
  readonly from: Speaker;
  readonly text: string;
  /** Clock shown under a chat bubble, e.g. "9:14 PM" or "21:14". */
  readonly time?: string;
}

export interface Choice {
  readonly kind: ChoiceKind;
  /** What "Ava" sends. */
  readonly text: string;
  /** Change in the supervisor's suspicion before the watch factor (rules.ts). Negative calms him. */
  readonly suspicion: number;
  /** Change in Mark's doubt. */
  readonly doubt: number;
  /** Mark's answer (and anything else that follows this choice). */
  readonly reply: readonly Line[];
}

/** At some steps Mark moves money. He does it unless his doubt has reached RULES.stopDoubt. */
export interface Transfer {
  readonly amount: number;
  /** He sends it. */
  readonly sent: readonly Line[];
  /** He stops: the chapter ends in "hangup". */
  readonly refused: readonly Line[];
}

export interface Step {
  /** 'd1' to 'd8'. */
  readonly id: string;
  readonly day: number;
  /** Header for the day, e.g. "Day 4 · 10:02 PM". */
  readonly when: string;
  /** Short name of the script stage, e.g. "The video call". */
  readonly title: string;
  /** What the script orders you to do. */
  readonly order: string;
  /** Something in the room as the day starts (a sound, a coworker, a notice). Optional. */
  readonly ambient?: Line;
  /** Mark's message(s) before you answer. */
  readonly incoming: readonly Line[];
  /** Always in this order: follow, hint, warn. */
  readonly choices: readonly [Choice, Choice, Choice];
  /** Where the supervisor is: [start ms, place], sorted, the first at 0. */
  readonly patrol: readonly (readonly [number, Watch])[];
  /** Red flag card this step teaches. */
  readonly flag: string;
  /** The supervisor, when the answer clock runs out. */
  readonly timeoutLine: Line;
  /** The supervisor, when you hint or warn while he stands behind you. */
  readonly watchedLine: Line;
  readonly transfer?: Transfer;
}

export interface RedFlag {
  readonly id: string;
  /** Short name, e.g. "A wrong-number text". */
  readonly title: string;
  /** One real-world tip. */
  readonly tip: string;
}

export interface Ending {
  readonly id: EndingId;
  readonly title: string;
  readonly lines: readonly string[];
  /** "hangup" only: used instead of lines when Mark had already lost money. */
  readonly lostLines?: readonly string[];
}

export interface Slide {
  readonly image: ImageKey;
  readonly caption: string;
}

export interface Chapter {
  readonly id: 'ch1';
  readonly title: string;
  readonly prologue: readonly Slide[];
  /** Who you are made to be, and who you are made to hurt. */
  readonly persona: { readonly name: string; readonly blurb: string };
  readonly target: { readonly name: string; readonly blurb: string; readonly place: string };
  readonly goals: { readonly boss: string; readonly you: string };
  readonly steps: readonly Step[];
  /** Id of the step whose transfer is the big one (his savings). */
  readonly bigTransferStep: string;
  readonly flags: readonly RedFlag[];
  readonly endings: readonly Ending[];
  readonly debrief: {
    readonly title: string;
    readonly actions: readonly string[];
    readonly report: readonly { readonly label: string; readonly url: string }[];
  };
  readonly teasers: readonly { readonly id: string; readonly title: string; readonly blurb: string }[];
}

export interface LogEntry {
  readonly step: number;
  readonly line: Line;
}

export interface ChapterState {
  readonly phase: Phase;
  /** Index of the current step. */
  readonly step: number;
  /** 0 to 100. At RULES.caughtAt you are caught. */
  readonly suspicion: number;
  /** 0 to 100. From RULES.stopDoubt Mark stops at the next transfer. */
  readonly doubt: number;
  /** What you sent at each finished step; a timeout counts as 'follow'. */
  readonly answers: readonly ChoiceKind[];
  readonly timeouts: number;
  /** Red flag ids, in the order they were unlocked. */
  readonly flags: readonly string[];
  /** Dollars taken from Mark so far. */
  readonly taken: number;
  readonly bigTransferSent: boolean;
  readonly ending: EndingId | null;
  /** The chat and the room, in order. */
  readonly log: readonly LogEntry[];
}

export type ChapterAction =
  | { readonly type: 'begin' }
  | { readonly type: 'answer'; readonly choice: ChoiceKind; readonly elapsedMs: number }
  | { readonly type: 'timeout' };

export type RejectReason = 'wrong-phase' | 'bad-time';

export type ChapterEvent =
  | { readonly type: 'began' }
  | { readonly type: 'stepStarted'; readonly step: number }
  | {
      readonly type: 'sent';
      readonly step: number;
      readonly choice: ChoiceKind;
      readonly watch: Watch;
      readonly suspicion: number;
      readonly doubt: number;
    }
  | { readonly type: 'timedOut'; readonly step: number }
  | { readonly type: 'watched'; readonly step: number }
  | { readonly type: 'flag'; readonly id: string }
  | { readonly type: 'transfer'; readonly step: number; readonly amount: number }
  | { readonly type: 'refused'; readonly step: number }
  | { readonly type: 'ended'; readonly ending: EndingId }
  | { readonly type: 'rejected'; readonly reason: RejectReason };

export interface ChapterResult {
  readonly state: ChapterState;
  readonly events: readonly ChapterEvent[];
}
