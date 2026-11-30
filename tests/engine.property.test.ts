import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { story } from '../src/content/story';
import { RULES } from '../src/engine/rules';
import { canChoose, leverage, proofFor } from '../src/engine/select';
import { createRun, step } from '../src/engine/step';
import type { Action, FinalChoice, GameState } from '../src/engine/types';
import { allClauses, investigate, meeting, play } from './helpers';

// Every action type, including ids that do not exist.
const docIds = [...story.documents.map((d) => d.id), 'doc-missing'];
const evidenceIds = [...story.evidence.map((e) => e.id), 'ev-missing'];
const clauseIds = [...allClauses().map((c) => c.id), 'clause-missing'];
const choices: readonly FinalChoice[] = ['sign', 'walk', 'writing', 'finePrint'];

const actionArb: fc.Arbitrary<Action> = fc.oneof(
  { weight: 4, arbitrary: fc.constantFrom(...docIds).map((docId): Action => ({ type: 'open', docId })) },
  { weight: 4, arbitrary: fc.constantFrom(...evidenceIds).map((evidenceId): Action => ({ type: 'clip', evidenceId })) },
  {
    weight: 1,
    arbitrary: fc
      .tuple(fc.constantFrom(...docIds), fc.constantFrom('family', ' FAMILY! ', 'team', ''))
      .map(([docId, password]): Action => ({ type: 'unlock', docId, password })),
  },
  {
    weight: 4,
    arbitrary: fc
      .tuple(fc.constantFrom(...clauseIds), fc.constantFrom(...evidenceIds))
      .map(([clauseId, evidenceId]): Action => ({ type: 'pin', clauseId, evidenceId })),
  },
  { weight: 1, arbitrary: fc.constant<Action>({ type: 'breathe' }) },
  { weight: 1, arbitrary: fc.constant<Action>({ type: 'goToMeeting' }) },
  { weight: 2, arbitrary: fc.constantFrom(...clauseIds).map((clauseId): Action => ({ type: 'present', clauseId })) },
  { weight: 2, arbitrary: fc.constant<Action>({ type: 'silent' }) },
  { weight: 1, arbitrary: fc.constantFrom(...choices).map((choice): Action => ({ type: 'choose', choice })) },
);
const runArb = fc.array(actionArb, { maxLength: 90 });
const RUNS = { numRuns: 400 };

function replay(actions: readonly Action[], check?: (before: GameState, after: GameState) => void): GameState {
  let state = createRun();
  for (const action of actions) {
    const next = step(story, state, action).state;
    check?.(state, next);
    state = next;
  }
  return state;
}

const isSubset = (small: readonly string[], big: readonly string[]): boolean => small.every((x) => big.includes(x));
const hasNoDuplicates = (list: readonly string[]): boolean => new Set(list).size === list.length;

describe('engine properties (design.md)', () => {
  it('P1 bounds: dread stays in 0..100 and the clock in 0..60', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        replay(actions, (_, s) => {
          expect(s.dread).toBeGreaterThanOrEqual(0);
          expect(s.dread).toBeLessThanOrEqual(RULES.maxDread);
          expect(s.minute).toBeGreaterThanOrEqual(0);
          expect(s.minute).toBeLessThanOrEqual(RULES.nightMinutes);
        });
      }),
      RUNS,
    );
  });

  it('P2 evidence gate: every stamp uses clipped evidence that is a valid proof', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        replay(actions, (_, s) => {
          for (const [clauseId, evidenceId] of Object.entries(s.stamps)) {
            expect(s.clipped).toContain(evidenceId);
            expect(proofFor(story, clauseId, evidenceId)).toBeDefined();
          }
        });
      }),
      RUNS,
    );
  });

  it('P3 no double counting: repeating a clip, reopen or pin changes nothing', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        const s = replay(actions);
        for (const evidenceId of s.clipped) expect(step(story, s, { type: 'clip', evidenceId }).state).toBe(s);
        for (const docId of s.opened) expect(step(story, s, { type: 'open', docId }).state).toBe(s);
        for (const clauseId of Object.keys(s.stamps)) {
          for (const evidenceId of s.clipped) expect(step(story, s, { type: 'pin', clauseId, evidenceId }).state).toBe(s);
        }
        expect(hasNoDuplicates(s.countered)).toBe(true);
        expect(hasNoDuplicates(s.clipped)).toBe(true);
        expect(hasNoDuplicates(s.opened)).toBe(true);
      }),
      RUNS,
    );
  });

  it('P4 wrong pins cost once: one charge per invalid pair', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        const s = replay(actions);
        expect(hasNoDuplicates(s.triedWrong)).toBe(true);
        expect(s.wrongPins).toBe(s.triedWrong.length);
      }),
      RUNS,
    );
  });

  it('P5 liveness: from any reachable state, a run can still reach an ending', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        let s = replay(actions);
        if (s.phase === 'investigate') s = step(story, s, { type: 'goToMeeting' }).state;
        for (let i = 0; i < story.meeting.length && s.phase === 'meeting'; i++) {
          s = step(story, s, { type: 'silent' }).state;
        }
        if (s.phase === 'final') s = step(story, s, { type: 'choose', choice: 'walk' }).state;
        expect(s.phase).toBe('ending');
        expect(s.ending).not.toBeNull();
      }),
      RUNS,
    );
  });

  it('P6 choice gate: writing needs leverage 3, fine print needs leverage 4 and both agreement cards', () => {
    const clauseSubset = fc.subarray(allClauses().map((c) => c.id));
    const answers = fc.array(fc.boolean(), { minLength: story.meeting.length, maxLength: story.meeting.length });
    fc.assert(
      fc.property(clauseSubset, answers, (owned, answer) => {
        const s = play([
          ...investigate(owned),
          { type: 'goToMeeting' },
          ...meeting(new Set(owned), (i) => answer[i] === true),
        ]);
        expect(s.phase).toBe('final');
        const writing = step(story, s, { type: 'choose', choice: 'writing' }).state;
        expect(writing.ending === 'written').toBe(leverage(s) >= story.final.writingLeverage);
        const hasAgreementCards = story.final.finePrintClauses.every((id) => owned.includes(id));
        const finePrint = step(story, s, { type: 'choose', choice: 'finePrint' }).state;
        expect(finePrint.ending === 'fulfilled').toBe(
          leverage(s) >= story.final.finePrintLeverage && hasAgreementCards,
        );
        expect(canChoose(story, s, 'sign') && canChoose(story, s, 'walk')).toBe(true);
      }),
      RUNS,
    );
  });

  it('P7 determinism: the same actions give the same state', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        expect(replay(actions)).toEqual(replay(actions));
      }),
      RUNS,
    );
  });

  it('P8 events once: each story event fires at most once per run', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        const s = replay(actions);
        expect(hasNoDuplicates(s.firedEvents)).toBe(true);
        expect(s.feed.map((f) => f.eventId)).toEqual(s.firedEvents);
      }),
      RUNS,
    );
  });

  it('P9 progress never shrinks: opened, clipped, unlocked and stamps only grow', () => {
    fc.assert(
      fc.property(runArb, (actions) => {
        replay(actions, (before, after) => {
          expect(isSubset(before.opened, after.opened)).toBe(true);
          expect(isSubset(before.clipped, after.clipped)).toBe(true);
          expect(isSubset(before.unlocked, after.unlocked)).toBe(true);
          for (const [clauseId, evidenceId] of Object.entries(before.stamps)) {
            expect(after.stamps[clauseId]).toBe(evidenceId);
          }
        });
      }),
      RUNS,
    );
  });
});
