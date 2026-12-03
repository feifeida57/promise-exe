import { RULES } from './rules';
import { clamp, suspicionChange, watchAt } from './select';
import type {
  Chapter,
  ChapterAction,
  ChapterEvent,
  ChapterResult,
  ChapterState,
  ChoiceKind,
  EndingId,
  Line,
  LogEntry,
  RejectReason,
  Step,
  Watch,
} from './types';

/** A new run, before the prologue. Pure: no clock, no randomness (the UI passes elapsed time in). */
export function createChapterRun(): ChapterState {
  return {
    phase: 'prologue',
    step: 0,
    suspicion: RULES.startSuspicion,
    doubt: 0,
    answers: [],
    timeouts: 0,
    flags: [],
    taken: 0,
    bigTransferSent: false,
    ending: null,
    log: [],
  };
}

const entries = (step: number, lines: readonly Line[]): LogEntry[] => lines.map((line) => ({ step, line }));

/** What the room and Mark say as a day starts. */
const opening = (step: Step, index: number): LogEntry[] =>
  entries(index, step.ambient ? [step.ambient, ...step.incoming] : step.incoming);

const reject = (state: ChapterState, reason: RejectReason): ChapterResult => ({
  state,
  events: [{ type: 'rejected', reason }],
});

function end(state: ChapterState, ending: EndingId, events: ChapterEvent[]): ChapterResult {
  events.push({ type: 'ended', ending });
  return { state: { ...state, phase: 'ending', ending }, events };
}

/** One answer, chosen or sent for you when the clock ran out. */
function resolve(
  chapter: Chapter,
  state: ChapterState,
  step: Step,
  kind: ChoiceKind,
  watch: Watch,
  timedOut: boolean,
): ChapterResult {
  const index = state.step;
  const choice = step.choices.find((c) => c.kind === kind) ?? step.choices[0];
  const events: ChapterEvent[] = [];
  const log: LogEntry[] = [...state.log];

  const suspicion = clamp(
    state.suspicion + suspicionChange(choice.suspicion, watch) + (timedOut ? RULES.timeoutSuspicion : 0),
  );
  const doubt = clamp(state.doubt + choice.doubt);

  if (timedOut) {
    log.push({ step: index, line: step.timeoutLine });
    events.push({ type: 'timedOut', step: index });
  }
  log.push({ step: index, line: { from: 'ava', text: choice.text } });
  events.push({
    type: 'sent',
    step: index,
    choice: kind,
    watch,
    suspicion: suspicion - state.suspicion,
    doubt: doubt - state.doubt,
  });
  if (kind !== 'follow' && watch === 'behind') {
    log.push({ step: index, line: step.watchedLine });
    events.push({ type: 'watched', step: index });
  }
  log.push(...entries(index, choice.reply));

  const newFlag = !state.flags.includes(step.flag);
  if (newFlag) events.push({ type: 'flag', id: step.flag });

  let next: ChapterState = {
    ...state,
    suspicion,
    doubt,
    log,
    flags: newFlag ? [...state.flags, step.flag] : state.flags,
    answers: [...state.answers, kind],
    timeouts: state.timeouts + (timedOut ? 1 : 0),
  };

  if (suspicion >= RULES.caughtAt) return end(next, 'caught', events);

  if (step.transfer) {
    if (doubt >= RULES.stopDoubt) {
      next = { ...next, log: [...next.log, ...entries(index, step.transfer.refused)] };
      events.push({ type: 'refused', step: index });
      return end(next, 'hangup', events);
    }
    next = {
      ...next,
      taken: next.taken + step.transfer.amount,
      bigTransferSent: next.bigTransferSent || step.id === chapter.bigTransferStep,
      log: [...next.log, ...entries(index, step.transfer.sent)],
    };
    events.push({ type: 'transfer', step: index, amount: step.transfer.amount });
  }

  const after = index + 1;
  const following = chapter.steps[after];
  if (!following) return end(next, 'harvest', events);
  events.push({ type: 'stepStarted', step: after });
  return { state: { ...next, step: after, log: [...next.log, ...opening(following, after)] }, events };
}

/** The only way the chapter's state changes. */
export function step(chapter: Chapter, state: ChapterState, action: ChapterAction): ChapterResult {
  switch (action.type) {
    case 'begin': {
      const first = chapter.steps[0];
      if (state.phase !== 'prologue' || !first) return reject(state, 'wrong-phase');
      return {
        state: { ...state, phase: 'play', step: 0, log: opening(first, 0) },
        events: [{ type: 'began' }, { type: 'stepStarted', step: 0 }],
      };
    }
    case 'answer': {
      const current = chapter.steps[state.step];
      if (state.phase !== 'play' || !current) return reject(state, 'wrong-phase');
      const ms = action.elapsedMs;
      if (!Number.isFinite(ms) || ms < 0 || ms > RULES.answerMs) return reject(state, 'bad-time');
      return resolve(chapter, state, current, action.choice, watchAt(current, ms), false);
    }
    case 'timeout': {
      const current = chapter.steps[state.step];
      if (state.phase !== 'play' || !current) return reject(state, 'wrong-phase');
      return resolve(chapter, state, current, 'follow', watchAt(current, RULES.answerMs), true);
    }
  }
}
