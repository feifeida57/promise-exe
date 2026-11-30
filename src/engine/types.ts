export type AppId = 'mail' | 'chat' | 'files' | 'calendar';
export type Stamp = 'MET' | 'FALSE' | 'BROKEN' | 'RECYCLED';
export type ClauseKind = 'condition' | 'claim' | 'reward' | 'timeline';
export type EndingId = 'kept' | 'exit' | 'written' | 'fulfilled';
export type FinalChoice = 'sign' | 'walk' | 'writing' | 'finePrint';
export type Voice = 'boss' | 'person' | 'copy' | 'system' | 'you';
export type Phase = 'investigate' | 'meeting' | 'final' | 'ending';

/** Plain text, or a sentence the player can clip as evidence. */
export type Part = string | { readonly evidence: string; readonly text: string };

export type Block =
  | { readonly kind: 'p'; readonly parts: readonly Part[] }
  | {
      readonly kind: 'msg';
      readonly from: string;
      readonly time: string;
      readonly voice: Voice;
      readonly parts: readonly Part[];
    }
  | { readonly kind: 'table'; readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] };

export interface StoryDocument {
  readonly id: string;
  readonly app: AppId;
  readonly title: string;
  readonly from: string;
  readonly meta: string;
  /** Presence line for chat threads, e.g. "Online · 742 days". */
  readonly status?: string;
  readonly locked?: { readonly prompt: string };
  readonly body: readonly Block[];
}

export interface Evidence {
  readonly id: string;
  readonly docId: string;
  /** Short label for the evidence board. */
  readonly label: string;
}

export interface ClauseProof {
  readonly evidence: string;
  readonly stamp: Stamp;
  /** Counter text the player can use in the meeting. */
  readonly card: string;
}

export interface Clause {
  readonly id: string;
  readonly kind: ClauseKind;
  readonly text: string;
  readonly proofs: readonly ClauseProof[];
}

export interface PromiseDef {
  readonly id: string;
  readonly title: string;
  readonly quote: string;
  readonly source: string;
  readonly clauses: readonly Clause[];
}

export interface MeetingLine {
  readonly id: string;
  readonly text: string;
  /** Clause ids whose cards counter this line. */
  readonly counters: readonly string[];
  readonly onCounter: string;
  readonly onWrong: string;
  readonly onSilent: string;
}

export interface FinalOffer {
  readonly text: string;
  readonly writingLeverage: number;
  readonly finePrintLeverage: number;
  readonly finePrintClauses: readonly string[];
}

export interface TimedEvent {
  readonly id: string;
  readonly minute: number;
  readonly dread: number;
  readonly from: string;
  readonly voice: Voice;
  /** Chat thread the message also appears in. */
  readonly threadId?: string;
  readonly text: string;
  /** Replacement text on a later night, keyed by the previous ending. */
  readonly variants?: Partial<Readonly<Record<EndingId, string>>>;
}

export interface Ending {
  readonly id: EndingId;
  readonly title: string;
  readonly tone: 'bad' | 'neutral' | 'good' | 'true';
  readonly lines: readonly string[];
  /** Replaces the first line when dread forced the ending. */
  readonly panicLine?: string;
}

export interface Story {
  readonly documents: readonly StoryDocument[];
  readonly evidence: readonly Evidence[];
  readonly promises: readonly PromiseDef[];
  readonly meeting: readonly MeetingLine[];
  readonly final: FinalOffer;
  readonly events: readonly TimedEvent[];
  readonly endings: readonly Ending[];
  readonly password: string;
}

export interface FeedItem {
  readonly eventId: string;
  readonly minute: number;
  readonly from: string;
  readonly voice: Voice;
  readonly threadId?: string;
  readonly text: string;
}

export interface GameState {
  readonly phase: Phase;
  readonly minute: number;
  readonly dread: number;
  readonly opened: readonly string[];
  readonly clipped: readonly string[];
  readonly unlocked: readonly string[];
  /** Clause id to the evidence id that stamped it. */
  readonly stamps: Readonly<Record<string, string>>;
  /** "clauseId|evidenceId" keys of invalid pins already charged. */
  readonly triedWrong: readonly string[];
  readonly breaths: number;
  readonly firedEvents: readonly string[];
  readonly feed: readonly FeedItem[];
  /** Index of the current meeting line. */
  readonly line: number;
  /** Meeting line ids the player countered. */
  readonly countered: readonly string[];
  readonly wrongPins: number;
  readonly wrongCards: number;
  readonly ending: EndingId | null;
  readonly panicked: boolean;
  readonly meetingReason: 'time' | 'dread' | 'early' | null;
  readonly night: number;
  readonly lastEnding: EndingId | null;
}

export type Action =
  | { readonly type: 'open'; readonly docId: string }
  | { readonly type: 'clip'; readonly evidenceId: string }
  | { readonly type: 'unlock'; readonly docId: string; readonly password: string }
  | { readonly type: 'pin'; readonly clauseId: string; readonly evidenceId: string }
  | { readonly type: 'breathe' }
  | { readonly type: 'goToMeeting' }
  | { readonly type: 'present'; readonly clauseId: string }
  | { readonly type: 'silent' }
  | { readonly type: 'choose'; readonly choice: FinalChoice };

export type RejectReason =
  | 'wrong-phase'
  | 'unknown'
  | 'locked'
  | 'not-locked'
  | 'not-opened'
  | 'not-clipped'
  | 'already-stamped'
  | 'repeat-wrong'
  | 'no-breaths'
  | 'no-card'
  | 'choice-locked';

export type GameEvent =
  | { readonly type: 'opened'; readonly docId: string; readonly minutes: number }
  | { readonly type: 'clipped'; readonly evidenceId: string }
  | { readonly type: 'unlocked'; readonly docId: string }
  | { readonly type: 'wrongPassword' }
  | { readonly type: 'stamped'; readonly clauseId: string; readonly stamp: Stamp; readonly card: string }
  | { readonly type: 'wrongPin'; readonly clauseId: string; readonly evidenceId: string }
  | { readonly type: 'rejected'; readonly reason: RejectReason }
  | { readonly type: 'breathed' }
  | { readonly type: 'story'; readonly item: FeedItem }
  | { readonly type: 'meetingStarted'; readonly reason: 'time' | 'dread' | 'early' }
  | { readonly type: 'countered'; readonly lineId: string }
  | { readonly type: 'wrongCard'; readonly lineId: string }
  | { readonly type: 'silence'; readonly lineId: string }
  | { readonly type: 'finalOffer' }
  | { readonly type: 'ended'; readonly ending: EndingId };

export interface StepResult {
  readonly state: GameState;
  readonly events: readonly GameEvent[];
}

export interface RunMemory {
  readonly night: number;
  readonly lastEnding: EndingId | null;
}
