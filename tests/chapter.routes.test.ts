import { describe, expect, it } from 'vitest';
import { RULES } from '../src/chapter/rules';
import { watchAt } from '../src/chapter/select';
import { createChapterRun, step } from '../src/chapter/step';
import type { ChapterAction, ChapterState, ChoiceKind } from '../src/chapter/types';
import { chapter } from '../src/content/ch1';

const play = (actions: readonly ChapterAction[]): ChapterState =>
  actions.reduce((state, action) => step(chapter, state, action).state, createChapterRun());

const answer = (choice: ChoiceKind, elapsedMs: number): ChapterAction => ({ type: 'answer', choice, elapsedMs });

describe('Chapter 1 routes', () => {
  it('following the script every day ends in harvest and takes all three transfers', () => {
    const end = play([{ type: 'begin' }, ...chapter.steps.map(() => answer('follow', 500))]);
    expect(end.ending).toBe('harvest');
    expect(end.taken).toBe(700 + 186000 + 37200);
    expect(end.bigTransferSent).toBe(true);
    expect(end.flags).toEqual(chapter.flags.map((f) => f.id));
  });

  it('hints timed while the supervisor is away save Mark before he invests', () => {
    const end = play([
      { type: 'begin' },
      answer('hint', 1000), // d1: far
      answer('hint', 1000), // d2: far
      answer('hint', 5000), // d3: far from 4 s
      answer('hint', 9000), // d4: far from 8 s
      answer('follow', 500),
      answer('follow', 500), // d6: transfer check with doubt >= stopDoubt
    ]);
    expect(end.ending).toBe('hangup');
    expect(end.taken).toBe(0);
    expect(end.suspicion).toBeLessThan(RULES.caughtAt);
  });

  it('warnings while he stands behind you get you caught', () => {
    const end = play([{ type: 'begin' }, answer('warn', 6000), answer('warn', 8000), answer('warn', 1000), answer('warn', 1000)]);
    expect(end.ending).toBe('caught');
  });

  it('a timeout sends the script line for you and costs suspicion', () => {
    const begun = play([{ type: 'begin' }]);
    const after = step(chapter, begun, { type: 'timeout' }).state;
    expect(after.answers).toEqual(['follow']);
    expect(after.timeouts).toBe(1);
    expect(after.suspicion).toBe(begun.suspicion - 5 + RULES.timeoutSuspicion);
  });

  it('the patrol table says where he is', () => {
    const d4 = chapter.steps[3];
    expect(d4 && watchAt(d4, 0)).toBe('behind');
    expect(d4 && watchAt(d4, 6000)).toBe('near');
    expect(d4 && watchAt(d4, 11000)).toBe('far');
  });

  it('rejects answers outside the play phase or the clock', () => {
    const fresh = createChapterRun();
    expect(step(chapter, fresh, answer('follow', 0)).events).toEqual([{ type: 'rejected', reason: 'wrong-phase' }]);
    const begun = play([{ type: 'begin' }]);
    expect(step(chapter, begun, answer('follow', RULES.answerMs + 1)).events).toEqual([{ type: 'rejected', reason: 'bad-time' }]);
  });
});
