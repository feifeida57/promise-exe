import { RULES } from './rules';
import { canChoose } from './select';
import type {
  Action,
  Clause,
  EndingId,
  Evidence,
  FeedItem,
  FinalChoice,
  GameEvent,
  GameState,
  RejectReason,
  RunMemory,
  StepResult,
  Story,
  StoryDocument,
  TimedEvent,
} from './types';

interface StoryIndex {
  readonly docs: ReadonlyMap<string, StoryDocument>;
  readonly evidence: ReadonlyMap<string, Evidence>;
  readonly clauses: ReadonlyMap<string, Clause>;
  readonly events: readonly TimedEvent[];
}

const indexCache = new WeakMap<Story, StoryIndex>();

export function indexStory(story: Story): StoryIndex {
  const cached = indexCache.get(story);
  if (cached) return cached;
  const index: StoryIndex = {
    docs: new Map(story.documents.map((d) => [d.id, d])),
    evidence: new Map(story.evidence.map((e) => [e.id, e])),
    clauses: new Map(story.promises.flatMap((p) => p.clauses).map((c) => [c.id, c])),
    events: [...story.events].sort((a, b) => a.minute - b.minute),
  };
  indexCache.set(story, index);
  return index;
}

export function createRun(memory: RunMemory = { night: 1, lastEnding: null }): GameState {
  return {
    phase: 'investigate',
    minute: 0,
    dread: 0,
    opened: [],
    clipped: [],
    unlocked: [],
    stamps: {},
    triedWrong: [],
    breaths: 0,
    firedEvents: [],
    feed: [],
    line: 0,
    countered: [],
    wrongPins: 0,
    wrongCards: 0,
    ending: null,
    panicked: false,
    meetingReason: null,
    night: memory.night,
    lastEnding: memory.lastEnding,
  };
}

export function step(story: Story, state: GameState, action: Action): StepResult {
  switch (action.type) {
    case 'open':
      return open(story, state, action.docId);
    case 'clip':
      return clip(story, state, action.evidenceId);
    case 'unlock':
      return unlock(story, state, action.docId, action.password);
    case 'pin':
      return pin(story, state, action.clauseId, action.evidenceId);
    case 'breathe':
      return breathe(story, state);
    case 'goToMeeting':
      return state.phase === 'investigate' ? startMeeting(state, 'early', []) : reject(state, 'wrong-phase');
    case 'present':
      return present(story, state, action.clauseId);
    case 'silent':
      return silent(story, state);
    case 'choose':
      return choose(story, state, action.choice);
  }
}

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** Lowercase letters only, so "  Family! " matches "family". */
export const normalizePassword = (value: string): string => value.toLowerCase().replace(/[^a-z]/g, '');

function reject(state: GameState, reason: RejectReason): StepResult {
  return { state, events: [{ type: 'rejected', reason }] };
}

const unchanged = (state: GameState): StepResult => ({ state, events: [] });

/** Spend minutes and dread, fire due story events, then start the meeting if time or nerve ran out. */
function advance(
  story: Story,
  state: GameState,
  minutes: number,
  dreadDelta: number,
  events: readonly GameEvent[],
): StepResult {
  let next: GameState = {
    ...state,
    minute: clamp(state.minute + minutes, 0, RULES.nightMinutes),
    dread: clamp(state.dread + dreadDelta, 0, RULES.maxDread),
  };
  const out: GameEvent[] = [...events];
  for (const timed of indexStory(story).events) {
    if (timed.minute > next.minute || next.firedEvents.includes(timed.id)) continue;
    const variant = next.lastEnding ? timed.variants?.[next.lastEnding] : undefined;
    const item: FeedItem = {
      eventId: timed.id,
      minute: timed.minute,
      from: timed.from,
      voice: timed.voice,
      threadId: timed.threadId,
      text: variant ?? timed.text,
    };
    next = {
      ...next,
      dread: clamp(next.dread + timed.dread, 0, RULES.maxDread),
      firedEvents: [...next.firedEvents, timed.id],
      feed: [...next.feed, item],
    };
    out.push({ type: 'story', item });
  }
  if (next.phase === 'investigate') {
    if (next.dread >= RULES.maxDread) return startMeeting(next, 'dread', out);
    if (next.minute >= RULES.nightMinutes) return startMeeting(next, 'time', out);
  }
  return { state: next, events: out };
}

function startMeeting(state: GameState, reason: 'time' | 'dread' | 'early', events: readonly GameEvent[]): StepResult {
  return {
    state: { ...state, phase: 'meeting', line: 0, meetingReason: reason },
    events: [...events, { type: 'meetingStarted', reason }],
  };
}

function open(story: Story, state: GameState, docId: string): StepResult {
  if (state.phase !== 'investigate') return reject(state, 'wrong-phase');
  const doc = indexStory(story).docs.get(docId);
  if (!doc) return reject(state, 'unknown');
  if (doc.locked && !state.unlocked.includes(docId)) return reject(state, 'locked');
  if (state.opened.includes(docId)) return unchanged(state);
  const minutes = state.dread >= RULES.panicDread ? RULES.openMinutesPanic : RULES.openMinutes;
  return advance(story, { ...state, opened: [...state.opened, docId] }, minutes, 0, [
    { type: 'opened', docId, minutes },
  ]);
}

function clip(story: Story, state: GameState, evidenceId: string): StepResult {
  if (state.phase !== 'investigate') return reject(state, 'wrong-phase');
  const evidence = indexStory(story).evidence.get(evidenceId);
  if (!evidence) return reject(state, 'unknown');
  if (!state.opened.includes(evidence.docId)) return reject(state, 'not-opened');
  if (state.clipped.includes(evidenceId)) return unchanged(state);
  return { state: { ...state, clipped: [...state.clipped, evidenceId] }, events: [{ type: 'clipped', evidenceId }] };
}

function unlock(story: Story, state: GameState, docId: string, password: string): StepResult {
  if (state.phase !== 'investigate') return reject(state, 'wrong-phase');
  const doc = indexStory(story).docs.get(docId);
  if (!doc) return reject(state, 'unknown');
  if (!doc.locked) return reject(state, 'not-locked');
  if (state.unlocked.includes(docId)) return unchanged(state);
  if (normalizePassword(password) === normalizePassword(story.password)) {
    return { state: { ...state, unlocked: [...state.unlocked, docId] }, events: [{ type: 'unlocked', docId }] };
  }
  return advance(story, state, RULES.wrongPasswordMinutes, RULES.wrongPasswordDread, [{ type: 'wrongPassword' }]);
}

function pin(story: Story, state: GameState, clauseId: string, evidenceId: string): StepResult {
  if (state.phase !== 'investigate') return reject(state, 'wrong-phase');
  const index = indexStory(story);
  const clause = index.clauses.get(clauseId);
  if (!clause || !index.evidence.has(evidenceId)) return reject(state, 'unknown');
  if (!state.clipped.includes(evidenceId)) return reject(state, 'not-clipped');
  if (state.stamps[clauseId] !== undefined) return reject(state, 'already-stamped');
  const proof = clause.proofs.find((p) => p.evidence === evidenceId);
  if (proof) {
    return advance(story, { ...state, stamps: { ...state.stamps, [clauseId]: evidenceId } }, RULES.pinMinutes, 0, [
      { type: 'stamped', clauseId, stamp: proof.stamp, card: proof.card },
    ]);
  }
  const key = `${clauseId}|${evidenceId}`;
  if (state.triedWrong.includes(key)) return reject(state, 'repeat-wrong');
  return advance(
    story,
    { ...state, triedWrong: [...state.triedWrong, key], wrongPins: state.wrongPins + 1 },
    RULES.wrongPinMinutes,
    RULES.wrongPinDread,
    [{ type: 'wrongPin', clauseId, evidenceId }],
  );
}

function breathe(story: Story, state: GameState): StepResult {
  if (state.phase !== 'investigate') return reject(state, 'wrong-phase');
  if (state.breaths >= RULES.maxBreaths) return reject(state, 'no-breaths');
  return advance(story, { ...state, breaths: state.breaths + 1 }, RULES.breatheMinutes, -RULES.breatheRelief, [
    { type: 'breathed' },
  ]);
}

function nextLine(story: Story, state: GameState, events: readonly GameEvent[]): StepResult {
  const line = state.line + 1;
  if (line >= story.meeting.length) {
    return { state: { ...state, line, phase: 'final' }, events: [...events, { type: 'finalOffer' }] };
  }
  return { state: { ...state, line }, events };
}

function end(state: GameState, ending: EndingId, panicked: boolean, events: readonly GameEvent[]): StepResult {
  return { state: { ...state, phase: 'ending', ending, panicked }, events: [...events, { type: 'ended', ending }] };
}

function present(story: Story, state: GameState, clauseId: string): StepResult {
  if (state.phase !== 'meeting') return reject(state, 'wrong-phase');
  const line = story.meeting[state.line];
  if (!line) return reject(state, 'unknown');
  if (state.stamps[clauseId] === undefined) return reject(state, 'no-card');
  if (line.counters.includes(clauseId)) {
    const countered = state.countered.includes(line.id) ? state.countered : [...state.countered, line.id];
    return nextLine(story, { ...state, countered }, [{ type: 'countered', lineId: line.id }]);
  }
  const dread = clamp(state.dread + RULES.wrongCardDread, 0, RULES.maxDread);
  const next: GameState = { ...state, dread, wrongCards: state.wrongCards + 1 };
  const events: GameEvent[] = [{ type: 'wrongCard', lineId: line.id }];
  return dread >= RULES.maxDread ? end(next, 'kept', true, events) : { state: next, events };
}

function silent(story: Story, state: GameState): StepResult {
  if (state.phase !== 'meeting') return reject(state, 'wrong-phase');
  const line = story.meeting[state.line];
  if (!line) return reject(state, 'unknown');
  return nextLine(story, state, [{ type: 'silence', lineId: line.id }]);
}

const ENDING_FOR: Readonly<Record<FinalChoice, EndingId>> = {
  sign: 'kept',
  walk: 'exit',
  writing: 'written',
  finePrint: 'fulfilled',
};

function choose(story: Story, state: GameState, choice: FinalChoice): StepResult {
  if (state.phase !== 'final') return reject(state, 'wrong-phase');
  if (!canChoose(story, state, choice)) return reject(state, 'choice-locked');
  return end(state, ENDING_FOR[choice], false, []);
}
