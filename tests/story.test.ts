import { describe, expect, it } from 'vitest';
import { RULES } from '../src/engine/rules';
import type { Action, Story } from '../src/engine/types';
import type { Lang } from '../src/lang';
import { allClauses, partsOf, play, stories, textOf } from './helpers';

/** A document's length: English counts words, Chinese counts CJK characters plus Latin or digit words. */
const LIMITS: Readonly<Record<Lang, { readonly max: number; readonly size: (text: string) => number }>> = {
  en: { max: 120, size: (text) => text.split(/\s+/).filter(Boolean).length },
  zh: {
    max: 260,
    size: (text) => (text.match(/\p{Script=Han}/gu)?.length ?? 0) + (text.match(/[A-Za-z0-9]+/g)?.length ?? 0),
  },
};

/** The word a password clue uses in each language. */
const PASSWORD_WORD: Readonly<Record<Lang, string>> = { en: 'password', zh: '密码' };

/** A meta line must not state the lock, in either language. */
const LOCK_WORD: Readonly<Record<Lang, RegExp>> = { en: /lock/i, zh: /lock|锁/i };

describe.each(stories)('story integrity (%s)', (lang: Lang, story: Story) => {
  const clauses = allClauses(story);

  it('has the planned size (R2.1, R3.1, R5.1, R6.3)', () => {
    expect(story.documents).toHaveLength(18);
    expect(story.promises).toHaveLength(4);
    expect(clauses).toHaveLength(9);
    expect(story.evidence).toHaveLength(14);
    expect(story.meeting).toHaveLength(5);
    expect(story.endings.map((e) => e.id).sort()).toEqual(['exit', 'fulfilled', 'kept', 'written']);
  });

  it('uses unique ids everywhere', () => {
    const ids = [
      ...story.documents.map((d) => d.id),
      ...story.evidence.map((e) => e.id),
      ...story.promises.map((p) => p.id),
      ...clauses.map((c) => c.id),
      ...story.meeting.map((l) => l.id),
      ...story.events.map((e) => e.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('places every evidence line exactly once, inside the document it claims', () => {
    for (const evidence of story.evidence) {
      const homes = story.documents.filter((d) =>
        partsOf(d).some((p) => typeof p !== 'string' && p.evidence === evidence.id),
      );
      expect(homes.map((d) => d.id), evidence.id).toEqual([evidence.docId]);
    }
    const registered = new Set(story.evidence.map((e) => e.id));
    for (const doc of story.documents) {
      for (const part of partsOf(doc)) {
        if (typeof part !== 'string') expect(registered.has(part.evidence), part.evidence).toBe(true);
      }
    }
  });

  it('gives every clause at least one proof that points at real evidence', () => {
    const evidenceIds = new Set(story.evidence.map((e) => e.id));
    for (const clause of clauses) {
      expect(clause.proofs.length, clause.id).toBeGreaterThan(0);
      for (const proof of clause.proofs) expect(evidenceIds.has(proof.evidence), proof.evidence).toBe(true);
    }
  });

  it('keeps 4 distractor lines that prove nothing', () => {
    const used = new Set(clauses.flatMap((c) => c.proofs.map((p) => p.evidence)));
    expect(story.evidence.filter((e) => !used.has(e.id))).toHaveLength(4);
  });

  it('lets every meeting line be countered by an existing clause (R5.2)', () => {
    const clauseIds = new Set(clauses.map((c) => c.id));
    for (const line of story.meeting) {
      expect(line.counters.length, line.id).toBeGreaterThan(0);
      for (const id of line.counters) expect(clauseIds.has(id), id).toBe(true);
    }
    for (const id of story.final.finePrintClauses) expect(clauseIds.has(id), id).toBe(true);
  });

  it('hides the password clue in readable documents, not behind the lock (R2.5)', () => {
    const readable = story.documents.filter((d) => !d.locked).map(textOf).join(' ').toLowerCase();
    expect(readable).toContain(story.password);
    expect(readable).toContain(PASSWORD_WORD[lang]);
    expect(story.documents.filter((d) => d.locked)).toHaveLength(1);
  });

  it('fits reading everything and stamping everything into 45 minutes', () => {
    const opens = story.documents.flatMap((d): Action[] =>
      d.locked
        ? [
            { type: 'unlock', docId: d.id, password: story.password },
            { type: 'open', docId: d.id },
          ]
        : [{ type: 'open', docId: d.id }],
    );
    const clips = story.evidence.map((e): Action => ({ type: 'clip', evidenceId: e.id }));
    const pins = clauses.map((c): Action => ({ type: 'pin', clauseId: c.id, evidenceId: c.proofs[0]?.evidence ?? '' }));
    const state = play([...opens, ...clips, ...pins], undefined, story);
    expect(state.phase).toBe('investigate');
    expect(Object.keys(state.stamps)).toHaveLength(clauses.length);
    expect(state.minute).toBeLessThanOrEqual(45);
  });

  it(`keeps each document under ${LIMITS[lang].max} ${lang === 'zh' ? 'characters' : 'words'}`, () => {
    const { max, size } = LIMITS[lang];
    for (const doc of story.documents) expect(size(textOf(doc)), doc.id).toBeLessThan(max);
  });

  it('never writes a lock state into a meta line, because unlocking changes it', () => {
    for (const doc of story.documents) expect(doc.meta, doc.id).not.toMatch(LOCK_WORD[lang]);
  });

  it('schedules story events inside the night', () => {
    for (const event of story.events) {
      expect(event.minute).toBeGreaterThan(0);
      expect(event.minute).toBeLessThan(RULES.nightMinutes);
    }
  });

  it('names no real company or product in game text (R9.3)', () => {
    const banned = /\b(google|amazon|microsoft|apple|openai|anthropic|slack|zoom|kiro|aws|devpost)\b/i;
    for (const doc of story.documents) expect(textOf(doc), doc.id).not.toMatch(banned);
    const other = [
      ...story.promises.map((p) => p.quote),
      ...story.meeting.flatMap((l) => [l.text, l.onCounter, l.onWrong, l.onSilent]),
      ...story.endings.flatMap((e) => e.lines),
      ...story.events.map((e) => e.text),
    ].join(' ');
    expect(other).not.toMatch(banned);
  });
});
