import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { RULES } from '../src/chapter/rules';
import { clamp, suspicionChange, watchAt } from '../src/chapter/select';
import { createChapterRun, step } from '../src/chapter/step';
import type { ChapterAction, ChapterEvent, ChapterState, ChoiceKind, Watch } from '../src/chapter/types';
import { chapter } from '../src/content/ch1';

// Answer times: anywhere on the clock, exactly on a patrol change, or outside the clock (must be rejected).
const patrolTimes = [...new Set(chapter.steps.flatMap((s) => s.patrol.map(([ms]) => ms)))];
const elapsedArb: fc.Arbitrary<number> = fc.oneof(
  { weight: 6, arbitrary: fc.integer({ min: 0, max: RULES.answerMs }) },
  { weight: 2, arbitrary: fc.constantFrom(0, RULES.answerMs, ...patrolTimes, ...patrolTimes.map((ms) => ms - 1)) },
  { weight: 1, arbitrary: fc.double({ min: 0, max: RULES.answerMs, noNaN: true }) },
  { weight: 1, arbitrary: fc.constantFrom(-1, -0.5, RULES.answerMs + 0.5, RULES.answerMs + 1, NaN, Infinity, -Infinity) },
);
const kinds: readonly ChoiceKind[] = ['follow', 'hint', 'warn'];
const actionArb: fc.Arbitrary<ChapterAction> = fc.oneof(
  { weight: 1, arbitrary: fc.constant<ChapterAction>({ type: 'begin' }) },
  {
    weight: 8,
    arbitrary: fc
      .tuple(fc.constantFrom(...kinds), elapsedArb)
      .map(([choice, elapsedMs]): ChapterAction => ({ type: 'answer', choice, elapsedMs })),
  },
  { weight: 2, arbitrary: fc.constant<ChapterAction>({ type: 'timeout' }) },
);
const actionsArb = fc.array(actionArb, { maxLength: 16 });
// Most runs start with begin so they get deep into the chapter; some do not, to exercise the prologue.
const runArb: fc.Arbitrary<readonly ChapterAction[]> = fc.oneof(
  { weight: 9, arbitrary: actionsArb.map((rest): readonly ChapterAction[] => [{ type: 'begin' }, ...rest]) },
  { weight: 1, arbitrary: actionsArb },
);
const RUNS = { numRuns: 300 };

interface Turn {
  readonly before: ChapterState;
  readonly action: ChapterAction;
  readonly after: ChapterState;
  readonly events: readonly ChapterEvent[];
}

const outOfClock = (ms: number): boolean => !Number.isFinite(ms) || ms < 0 || ms > RULES.answerMs;

/** Replays a run. Every rejection must leave the state untouched, and every answer outside the clock is rejected. */
function replay(actions: readonly ChapterAction[]): { readonly final: ChapterState; readonly turns: readonly Turn[] } {
  let state = createChapterRun();
  const turns: Turn[] = [];
  for (const action of actions) {
    const { state: after, events } = step(chapter, state, action);
    if (events.some((e) => e.type === 'rejected')) {
      expect(events).toHaveLength(1);
      expect(after).toBe(state);
    }
    if (state.phase === 'play' && action.type === 'answer' && outOfClock(action.elapsedMs)) {
      expect(events).toEqual([{ type: 'rejected', reason: 'bad-time' }]);
    }
    turns.push({ before: state, action, after, events });
    state = after;
  }
  return { final: state, turns };
}

const sentSuspicion = (events: readonly ChapterEvent[]): number => {
  const sent = events.find((e) => e.type === 'sent');
  if (sent?.type !== 'sent') throw new Error('no sent event');
  return sent.suspicion;
};

const rank: Record<Watch, number> = { far: 0, near: 1, behind: 2 };

describe('chapter engine properties (design.md)', () => {
  it('C1 bounds: suspicion and doubt stay in 0..100, the step index inside the chapter', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        for (const { after } of replay(actions).turns) {
          expect(after.suspicion).toBeGreaterThanOrEqual(0);
          expect(after.suspicion).toBeLessThanOrEqual(100);
          expect(after.doubt).toBeGreaterThanOrEqual(0);
          expect(after.doubt).toBeLessThanOrEqual(100);
          expect(after.step).toBeGreaterThanOrEqual(0);
          expect(after.step).toBeLessThan(chapter.steps.length);
        }
      }),
      RUNS,
    );
  });

  it('C2 deterministic: the same actions give the same state and events', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        expect(replay(actions)).toEqual(replay(actions));
      }),
      RUNS,
    );
  });

  it('C3 caught is final: once an ending is set every action is rejected and changes nothing', () => {
    fc.assert(
      fc.property(runArb, actionsArb, (actions, more) => {
        const { final } = replay(actions);
        fc.pre(final.ending !== null);
        let state = final;
        for (const action of more) {
          const result = step(chapter, state, action);
          expect(result.events).toEqual([{ type: 'rejected', reason: 'wrong-phase' }]);
          expect(result.state).toBe(final);
          state = result.state;
        }
      }),
      RUNS,
    );
  });

  it('C4 following calms: an answered follow never raises suspicion or doubt', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        for (const { before, action, after, events } of replay(actions).turns) {
          if (action.type !== 'answer' || action.choice !== 'follow' || !events.some((e) => e.type === 'sent')) continue;
          expect(after.suspicion).toBeLessThanOrEqual(before.suspicion);
          expect(after.doubt).toBeLessThanOrEqual(before.doubt);
        }
      }),
      RUNS,
    );
  });

  it('C5 closer costs more: for a hint or warn on the same step, added suspicion is behind >= near >= far', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        for (const { after: state } of replay(actions).turns) {
          const current = chapter.steps[state.step];
          if (state.phase !== 'play' || !current) continue;
          for (const choice of ['hint', 'warn'] as const) {
            const added = current.patrol.map(([ms, where]) => ({
              where,
              suspicion: sentSuspicion(step(chapter, state, { type: 'answer', choice, elapsedMs: ms }).events),
            }));
            for (const a of added) {
              for (const b of added) {
                if (rank[a.where] >= rank[b.where]) expect(a.suspicion).toBeGreaterThanOrEqual(b.suspicion);
              }
            }
          }
        }
      }),
      RUNS,
    );
    // The scale itself, for every raw change any content could use.
    fc.assert(
      fc.property(fc.integer({ min: -100, max: 100 }), (raw) => {
        expect(suspicionChange(raw, 'behind')).toBeGreaterThanOrEqual(suspicionChange(raw, 'near'));
        expect(suspicionChange(raw, 'near')).toBeGreaterThanOrEqual(suspicionChange(raw, 'far'));
      }),
      RUNS,
    );
  });

  it('C6 flags once: each step flag unlocks once, in step order; a run ended on step k (1-based) has k flags', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        const { final, turns } = replay(actions);
        const unlocked = turns.flatMap(({ events }) => events.flatMap((e) => (e.type === 'flag' ? [e.id] : [])));
        expect(unlocked).toEqual(final.flags);
        expect(final.flags).toEqual(chapter.steps.slice(0, final.flags.length).map((s) => s.flag));
        const answered = final.phase === 'ending' ? final.step + 1 : final.step;
        expect(final.flags).toHaveLength(answered);
      }),
      RUNS,
    );
  });

  it('C7 money only flows below the stop line: every transfer has doubt < 60, taken is their sum', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        const { final, turns } = replay(actions);
        let sum = 0;
        for (const { after, events } of turns) {
          for (const e of events) {
            if (e.type !== 'transfer') continue;
            expect(after.doubt).toBeLessThan(RULES.stopDoubt);
            sum += e.amount;
          }
        }
        expect(final.taken).toBe(sum);
      }),
      RUNS,
    );
  });

  it('C8 timeout is a follow plus a fee: same state as a follow at the clock end, +8 suspicion, +1 timeout, the timeout line', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        for (const { after: state } of replay(actions).turns) {
          const current = chapter.steps[state.step];
          const follow = current?.choices.find((c) => c.kind === 'follow');
          if (state.phase !== 'play' || !current || !follow) continue;
          const followed = step(chapter, state, { type: 'answer', choice: 'follow', elapsedMs: RULES.answerMs }).state;
          const timed = step(chapter, state, { type: 'timeout' }).state;
          // "Order of one answer" step 2: the fee is added before the clamp, so at the floor a timeout from
          // suspicion 0 gives 0 - 5 + 8 = 3, not clamp(0 - 5) + 8 = 8.
          const raw = state.suspicion + suspicionChange(follow.suspicion, watchAt(current, RULES.answerMs)) + RULES.timeoutSuspicion;
          const timeoutEntry = { step: state.step, line: current.timeoutLine };
          expect(timed.timeouts).toBe(state.timeouts + 1);
          expect(timed.answers).toEqual([...state.answers, 'follow']);
          expect(timed.log[state.log.length]).toEqual(timeoutEntry);
          if (raw >= RULES.caughtAt) {
            // The fee alone can tip him over: caught here, while the plain follow would go on.
            expect(timed.ending).toBe('caught');
            expect(timed.suspicion).toBe(clamp(raw));
            continue;
          }
          expect(timed).toEqual({
            ...followed,
            suspicion: clamp(raw),
            timeouts: followed.timeouts + 1,
            log: [...state.log, timeoutEntry, ...followed.log.slice(state.log.length)],
          });
          if (raw - RULES.timeoutSuspicion >= 0) expect(timed.suspicion).toBe(followed.suspicion + RULES.timeoutSuspicion);
        }
      }),
      RUNS,
    );
  });
});
