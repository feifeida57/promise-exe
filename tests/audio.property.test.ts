import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { ambienceFor, cueFor, cuesFor, footstepLevel, FOOTSTEP_LEAD_MS, SILENT, type Cue } from '../src/audio/cues';
import { RULES } from '../src/chapter/rules';
import { nextMove, watchAt } from '../src/chapter/select';
import { createChapterRun, step } from '../src/chapter/step';
import type { ChapterAction, ChapterEvent, Phase } from '../src/chapter/types';
import { chapter } from '../src/content/ch1';

const suspicionArb = fc.integer({ min: -20, max: 140 });
const msArb = fc.integer({ min: 0, max: RULES.answerMs });
const stepArb = fc.constantFrom(...chapter.steps);
const CLOSENESS = { far: 0, near: 1, behind: 2 } as const;

describe('sound properties', () => {
  it('A1 ambience follows suspicion: never quieter, never back in tune, heartbeat never slower', () => {
    fc.assert(
      fc.property(suspicionArb, suspicionArb, (a, b) => {
        const quiet = ambienceFor(Math.min(a, b), 'play');
        const loud = ambienceFor(Math.max(a, b), 'play');
        expect(loud.hum).toBeGreaterThanOrEqual(quiet.hum);
        expect(loud.noise).toBeGreaterThanOrEqual(quiet.noise);
        expect(loud.wobble).toBeGreaterThanOrEqual(quiet.wobble);
        if (quiet.heartbeatMs !== null) {
          expect(loud.heartbeatMs).not.toBeNull();
          expect(loud.heartbeatMs ?? Number.POSITIVE_INFINITY).toBeLessThanOrEqual(quiet.heartbeatMs);
        }
        for (const level of [quiet.hum, quiet.noise, loud.hum, loud.noise]) {
          expect(level).toBeGreaterThanOrEqual(0);
          expect(level).toBeLessThanOrEqual(1);
        }
      }),
      { numRuns: 400 },
    );
  });

  it('A2 quiet outside play: no ambience in the prologue or once an ending shows', () => {
    const quiet: readonly Phase[] = ['prologue', 'ending'];
    fc.assert(
      fc.property(suspicionArb, fc.constantFrom(...quiet), (suspicion, phase) => {
        expect(ambienceFor(suspicion, phase)).toEqual(SILENT);
      }),
    );
  });

  it('A3 footsteps only while he comes closer, and they never get quieter as he arrives', () => {
    fc.assert(
      fc.property(stepArb, msArb, msArb, (s, a, b) => {
        const [early, late] = a <= b ? [a, b] : [b, a];
        const first = footstepLevel(s, early);
        const second = footstepLevel(s, late);
        for (const [ms, level] of [[early, first], [late, second]] as const) {
          if (level === null) continue;
          expect(level).toBeGreaterThan(0);
          expect(level).toBeLessThanOrEqual(1);
          const move = nextMove(s, ms);
          expect(move).not.toBeNull();
          if (move) {
            expect(CLOSENESS[move.to]).toBeGreaterThan(CLOSENESS[watchAt(s, ms)]);
            expect(move.at - ms).toBeLessThanOrEqual(FOOTSTEP_LEAD_MS);
          }
        }
        // Same approach (same next move): later is at least as loud.
        if (first !== null && second !== null && nextMove(s, early)?.at === nextMove(s, late)?.at) {
          expect(second).toBeGreaterThanOrEqual(first);
        }
      }),
      { numRuns: 400 },
    );
  });

  it('footsteps are louder on the way to your chair than on the way to your row', () => {
    const d5 = chapter.steps[4]; // far, near at 3 s, behind at 6 s
    expect(d5 && footstepLevel(d5, 2900)).toBeLessThan((d5 && footstepLevel(d5, 5900)) ?? 0);
    expect(d5 && footstepLevel(d5, 7000)).toBeNull();
  });
});

describe('cues (R8)', () => {
  it('maps every engine event to a cue, or to silence on purpose', () => {
    const cases: readonly [ChapterEvent, Cue | null][] = [
      [{ type: 'began' }, null],
      [{ type: 'stepStarted', step: 1 }, 'message'],
      [{ type: 'sent', step: 0, choice: 'follow', watch: 'far', suspicion: -5, doubt: -3 }, 'send'],
      [{ type: 'timedOut', step: 0 }, 'timedOut'],
      [{ type: 'watched', step: 3 }, 'watched'],
      [{ type: 'flag', id: 'f1' }, 'flag'],
      [{ type: 'transfer', step: 5, amount: 700 }, 'transfer'],
      [{ type: 'refused', step: 5 }, 'refused'],
      [{ type: 'ended', ending: 'harvest' }, 'endHarvest'],
      [{ type: 'ended', ending: 'hangup' }, 'endHangup'],
      [{ type: 'ended', ending: 'caught' }, 'endCaught'],
      [{ type: 'rejected', reason: 'bad-time' }, null],
    ];
    for (const [event, cue] of cases) expect(cueFor(event), event.type).toBe(cue);
  });

  it('a harvest run sounds like the script working', () => {
    const actions: ChapterAction[] = [
      { type: 'begin' },
      ...chapter.steps.map((): ChapterAction => ({ type: 'answer', choice: 'follow', elapsedMs: 500 })),
    ];
    let state = createChapterRun();
    const heard: Cue[] = [];
    for (const action of actions) {
      const result = step(chapter, state, action);
      state = result.state;
      heard.push(...cuesFor(result.events));
    }
    const count = (cue: Cue) => heard.filter((c) => c === cue).length;
    expect(count('send')).toBe(chapter.steps.length);
    expect(count('flag')).toBe(chapter.flags.length);
    expect(count('transfer')).toBe(3);
    expect(count('message')).toBe(chapter.steps.length);
    expect(heard.at(-1)).toBe('endHarvest');
  });
});
