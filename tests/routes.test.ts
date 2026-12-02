import { describe, expect, it } from 'vitest';
import { story as storyEn } from '../src/content/story';
import { RULES } from '../src/engine/rules';
import { clockText } from '../src/engine/select';
import { createRun, step } from '../src/engine/step';
import type { Action, GameState, Story } from '../src/engine/types';
import type { Lang } from '../src/lang';
import { allClauses, investigate, meeting, play, stories } from './helpers';

describe.each(stories)('routes (%s)', (_lang: Lang, story: Story) => {
  const every = allClauses(story).map((c) => c.id);
  const goToMeeting: Action = { type: 'goToMeeting' };
  const silentThrough: Action[] = story.meeting.map((): Action => ({ type: 'silent' }));
  const run = (actions: readonly Action[], memory?: Parameters<typeof play>[1]): GameState =>
    play(actions, memory, story);
  const investigateAll = (ids: readonly string[]): Action[] => investigate(ids, story);
  const meetingWith = (owned: ReadonlySet<string>): Action[] => meeting(owned, () => true, story);

  describe('one route per ending (R6, G04)', () => {
    it('FULFILLED: 0 when every clause is proven, every line countered and the fine print read', () => {
      const state = run([
        ...investigateAll(every),
        goToMeeting,
        ...meetingWith(new Set(every)),
        { type: 'choose', choice: 'finePrint' },
      ]);
      expect(state.ending).toBe('fulfilled');
      expect(state.countered).toHaveLength(5);
      expect(state.wrongPins).toBe(0);
    });

    it('WRITTEN DOWN when leverage is high but the agreement was never read', () => {
      const owned = ['p1-ship', 'p1-hr', 'p2-budget', 'p2-crunch'];
      const atFinal = run([...investigateAll(owned), goToMeeting, ...meetingWith(new Set(owned))]);
      expect(atFinal.phase).toBe('final');
      expect(atFinal.countered).toHaveLength(4);
      expect(step(story, atFinal, { type: 'choose', choice: 'finePrint' }).events).toEqual([
        { type: 'rejected', reason: 'choice-locked' },
      ]);
      expect(step(story, atFinal, { type: 'choose', choice: 'writing' }).state.ending).toBe('written');
    });

    it('EXIT INTERVIEW when the player goes early, says nothing and walks out', () => {
      const state = run([goToMeeting, ...silentThrough, { type: 'choose', choice: 'walk' }]);
      expect(state.ending).toBe('exit');
      expect(state.meetingReason).toBe('early');
    });

    it('KEPT when the player signs', () => {
      const atFinal = run([goToMeeting, ...silentThrough]);
      expect(step(story, atFinal, { type: 'choose', choice: 'writing' }).events).toEqual([
        { type: 'rejected', reason: 'choice-locked' },
      ]);
      expect(step(story, atFinal, { type: 'choose', choice: 'sign' }).state.ending).toBe('kept');
    });

    it('KEPT by panic: wrong pins force the meeting, a wrong card ends the run (R4.4, R5.6)', () => {
      const wrongPins: Action[] = allClauses(story)
        .filter((c) => c.id !== 'p1-ship')
        .map((c): Action => ({ type: 'pin', clauseId: c.id, evidenceId: 'ev-sales-pool' }));
      // 8 wrong pins reach 96 dread; the ninth crosses 100.
      const setup: Action[] = [
        ...investigateAll(['p1-ship']),
        { type: 'open', docId: 'mail-finance' },
        { type: 'clip', evidenceId: 'ev-sales-pool' },
        ...wrongPins,
        { type: 'pin', clauseId: 'p2-budget', evidenceId: 'ev-release' },
      ];
      const inMeeting = run(setup);
      expect(inMeeting.phase).toBe('meeting');
      expect(inMeeting.meetingReason).toBe('dread');
      expect(inMeeting.dread).toBe(RULES.maxDread);
      // Line 1 is countered by p1-ship; using it again on line 2 is wrong.
      const afterFirst = step(story, inMeeting, { type: 'present', clauseId: 'p1-ship' }).state;
      expect(afterFirst.countered).toEqual(['line-slipped']);
      const ended = step(story, afterFirst, { type: 'present', clauseId: 'p1-ship' }).state;
      expect(ended.ending).toBe('kept');
      expect(ended.panicked).toBe(true);
    });
  });

  describe('costs and the clock (R2, R3, R4)', () => {
    it('charges 2 minutes for a first open and nothing for a reopen', () => {
      const once = run([{ type: 'open', docId: 'mail-hr' }]);
      expect(once.minute).toBe(RULES.openMinutes);
      expect(step(story, once, { type: 'open', docId: 'mail-hr' }).state).toBe(once);
    });

    it('charges 3 minutes per open while dread is 85 or more', () => {
      const panicking: GameState = { ...createRun(), dread: 90 };
      expect(step(story, panicking, { type: 'open', docId: 'mail-hr' }).state.minute).toBe(RULES.openMinutesPanic);
    });

    it('accepts the password in any case and charges a wrong one once per try', () => {
      const wrong = run([{ type: 'unlock', docId: 'file-log', password: 'team' }]);
      expect(wrong.minute).toBe(RULES.wrongPasswordMinutes);
      expect(wrong.dread).toBe(RULES.wrongPasswordDread);
      expect(wrong.unlocked).toEqual([]);
      const right = step(story, wrong, { type: 'unlock', docId: 'file-log', password: '  Family! ' }).state;
      expect(right.unlocked).toEqual(['file-log']);
      expect(step(story, createRun(), { type: 'open', docId: 'file-log' }).events).toEqual([
        { type: 'rejected', reason: 'locked' },
      ]);
    });

    it('refuses a pin with unclipped evidence and charges a wrong pin once', () => {
      const opened = run([{ type: 'open', docId: 'mail-finance' }]);
      expect(step(story, opened, { type: 'pin', clauseId: 'p2-budget', evidenceId: 'ev-sales-pool' }).events).toEqual([
        { type: 'rejected', reason: 'not-clipped' },
      ]);
      const clipped = step(story, opened, { type: 'clip', evidenceId: 'ev-sales-pool' }).state;
      const wrong = step(story, clipped, { type: 'pin', clauseId: 'p2-budget', evidenceId: 'ev-sales-pool' }).state;
      expect(wrong.dread).toBe(RULES.wrongPinDread);
      expect(wrong.minute).toBe(clipped.minute + RULES.wrongPinMinutes);
      const again = step(story, wrong, { type: 'pin', clauseId: 'p2-budget', evidenceId: 'ev-sales-pool' });
      expect(again.state).toBe(wrong);
      expect(again.events).toEqual([{ type: 'rejected', reason: 'repeat-wrong' }]);
    });

    it('limits breathing to 3 and never drops dread below 0', () => {
      const state = run([{ type: 'breathe' }, { type: 'breathe' }, { type: 'breathe' }]);
      expect(state.breaths).toBe(RULES.maxBreaths);
      expect(state.dread).toBe(0);
      expect(step(story, state, { type: 'breathe' }).events).toEqual([{ type: 'rejected', reason: 'no-breaths' }]);
    });

    it('fires each story event once and starts the meeting at midnight', () => {
      const lateNight: GameState = { ...createRun(), minute: 58 };
      const result = step(story, lateNight, { type: 'open', docId: 'mail-hr' });
      expect(result.state.phase).toBe('meeting');
      expect(result.state.meetingReason).toBe('time');
      expect(result.state.firedEvents).toEqual(['event-dana', 'event-lights', 'event-crane', 'event-waiting']);
      expect(result.state.dread).toBe(10);
    });
  });

  describe('replay memory (R7)', () => {
    const opens = story.documents
      .filter((d) => !d.locked)
      .slice(0, 8)
      .map((d): Action => ({ type: 'open', docId: d.id }));
    const dana = story.events.find((e) => e.id === 'event-dana');

    it('swaps the AI copy line on a later night, keyed by the last ending', () => {
      expect(dana?.variants?.kept).toBeTruthy();
      const later = run(opens, { night: 2, lastEnding: 'kept' });
      expect(later.feed.find((f) => f.eventId === 'event-dana')?.text).toBe(dana?.variants?.kept);
      const first = run(opens);
      expect(first.feed.find((f) => f.eventId === 'event-dana')?.text).toBe(dana?.text);
    });

    it('does not change rules or answers between nights', () => {
      const route: Action[] = [...investigateAll(every), goToMeeting, ...meetingWith(new Set(every))];
      const night1 = run(route);
      const night3 = run(route, { night: 3, lastEnding: 'fulfilled' });
      expect(night3.stamps).toEqual(night1.stamps);
      expect(night3.countered).toEqual(night1.countered);
      expect(night3.minute).toBe(night1.minute);
    });
  });
});

describe('the clock', () => {
  it('formats the clock from 11:00 PM to 12:00 AM', () => {
    expect(clockText(0)).toBe('11:00 PM');
    expect(clockText(15)).toBe('11:15 PM');
    expect(clockText(59)).toBe('11:59 PM');
    expect(clockText(60)).toBe('12:00 AM');
  });
});

describe('replay memory keeps the English text (R7)', () => {
  it('uses the English AI copy lines', () => {
    const dana = storyEn.events.find((e) => e.id === 'event-dana');
    expect(dana?.text).toBe('he moved money in august. check the budget.');
    expect(dana?.variants?.kept).toBe('last time, you signed. i remember your voice.');
  });
});
