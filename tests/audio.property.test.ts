import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { ambienceFor, cueFor, cuesFor, SILENT, type Cue } from '../src/audio/cues';
import { story } from '../src/content/story';
import { createRun, step } from '../src/engine/step';
import type { Action, FeedItem, GameEvent, Phase } from '../src/engine/types';
import { allClauses, investigate, meeting } from './helpers';

const livePhases: readonly Phase[] = ['investigate', 'meeting', 'final'];
const dreadArb = fc.integer({ min: -20, max: 140 });

describe('sound properties (design.md)', () => {
  it('A1 ambience follows dread: never quieter, never back in tune, heartbeat never slower', () => {
    fc.assert(
      fc.property(dreadArb, dreadArb, fc.constantFrom(...livePhases), (a, b, phase) => {
        const quiet = ambienceFor(Math.min(a, b), phase);
        const loud = ambienceFor(Math.max(a, b), phase);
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

  it('A2 quiet ending: no ambience once an ending shows', () => {
    fc.assert(
      fc.property(dreadArb, (dread) => {
        expect(ambienceFor(dread, 'ending')).toEqual(SILENT);
      }),
    );
  });
});

describe('cues (R10.2)', () => {
  const copy: FeedItem = { eventId: 'event-dana', minute: 15, from: 'Dana Okafor', voice: 'copy', text: 'hi' };

  it('maps every engine event to a cue, or to silence on purpose', () => {
    const cases: readonly [GameEvent, Cue | null][] = [
      [{ type: 'opened', docId: 'mail-hr', minutes: 2 }, 'open'],
      [{ type: 'clipped', evidenceId: 'ev-release' }, 'clip'],
      [{ type: 'unlocked', docId: 'file-log' }, 'unlock'],
      [{ type: 'wrongPassword' }, 'denied'],
      [{ type: 'stamped', clauseId: 'p1-ship', stamp: 'MET', card: 'x' }, 'stamp'],
      [{ type: 'wrongPin', clauseId: 'p1-ship', evidenceId: 'ev-review' }, 'wrong'],
      [{ type: 'rejected', reason: 'repeat-wrong' }, null],
      [{ type: 'breathed' }, 'breathe'],
      [{ type: 'story', item: copy }, 'ghost'],
      [{ type: 'story', item: { ...copy, voice: 'boss' } }, 'boss'],
      [{ type: 'story', item: { ...copy, voice: 'system' } }, 'system'],
      [{ type: 'meetingStarted', reason: 'time' }, 'meeting'],
      [{ type: 'meetingStarted', reason: 'early' }, 'meeting'],
      [{ type: 'meetingStarted', reason: 'dread' }, 'panic'],
      [{ type: 'countered', lineId: 'line-hr' }, 'counter'],
      [{ type: 'wrongCard', lineId: 'line-hr' }, 'wrongCard'],
      [{ type: 'silence', lineId: 'line-hr' }, 'silence'],
      [{ type: 'finalOffer' }, 'offer'],
      [{ type: 'ended', ending: 'kept' }, 'endBad'],
      [{ type: 'ended', ending: 'exit' }, 'endNeutral'],
      [{ type: 'ended', ending: 'written' }, 'endGood'],
      [{ type: 'ended', ending: 'fulfilled' }, 'endTrue'],
    ];
    for (const [event, cue] of cases) expect(cueFor(story, event), event.type).toBe(cue);
  });

  it('scores the FULFILLED: 0 route with the cues a player should hear', () => {
    const every = allClauses().map((c) => c.id);
    const actions: Action[] = [
      ...investigate(every),
      { type: 'goToMeeting' },
      ...meeting(new Set(every)),
      { type: 'choose', choice: 'finePrint' },
    ];
    let state = createRun();
    const heard: Cue[] = [];
    for (const action of actions) {
      const result = step(story, state, action);
      state = result.state;
      heard.push(...cuesFor(story, result.events));
    }
    const count = (cue: Cue) => heard.filter((c) => c === cue).length;
    expect(count('stamp')).toBe(9);
    expect(count('clip')).toBe(9);
    expect(count('unlock')).toBe(1);
    expect(count('meeting')).toBe(1);
    expect(count('counter')).toBe(5);
    expect(count('offer')).toBe(1);
    expect(heard.at(-1)).toBe('endTrue');
  });
});
