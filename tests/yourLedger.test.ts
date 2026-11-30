import { describe, expect, it } from 'vitest';
import { analyze, EXAMPLE_INPUT, isConcreteDate, type PromiseInput } from '../src/ledger/analyze';

const base: PromiseInput = {
  who: '',
  what: '',
  when: '',
  condition: '',
  proof: 'writing',
  witness: false,
  asksSignature: false,
};

const flagIds = (input: PromiseInput): string[] => analyze(input).flags.map((f) => f.id);

describe('Your Ledger examples (R8)', () => {
  it('reads the in-game example (P1, said in a 1:1) as Shaky: spoken only, no witness', () => {
    const result = analyze(EXAMPLE_INPUT);
    expect(result.flags.map((f) => f.id)).toEqual(['verbal-only', 'no-witness']);
    expect(result.rating).toBe('Shaky');
    expect(result.email.body.startsWith('Hi Ellis Crane,')).toBe(true);
  });

  it("reads Crane's chat promise (P3) as Shaky: vague date and soft words", () => {
    const input: PromiseInput = {
      ...base,
      who: 'Ellis Crane',
      what: "Next year you'll lead your own team. Dana's old role is basically yours.",
      when: 'next year',
      proof: 'chat',
    };
    expect(flagIds(input)).toEqual(['vague-date', 'soft-words']);
    expect(analyze(input).rating).toBe('Shaky');
  });

  it('reads a dated, measurable, written promise as Solid with no extra asks', () => {
    const result = analyze({
      ...base,
      what: 'Promotion to Senior Engineer with a 10% raise',
      when: 'March 1, 2027',
      condition: 'Ship Atlas 2.0 by Feb 15',
    });
    expect(result.flags).toEqual([]);
    expect(result.rating).toBe('Solid');
    expect(result.cards.every((card) => card.ok)).toBe(true);
    expect(result.email.body).not.toContain('specific date');
  });

  it('reads a vague spoken promise that wants a signature as Hollow', () => {
    const result = analyze({
      ...base,
      who: 'Sam Lee (manager)',
      what: 'A raise, probably',
      when: 'soon',
      condition: 'if things go well',
      proof: 'verbal',
      asksSignature: true,
    });
    expect(result.flags.map((f) => f.id)).toEqual([
      'vague-date',
      'vague-condition',
      'soft-words',
      'verbal-only',
      'no-witness',
      'asks-signature',
    ]);
    expect(result.score).toBe(7);
    expect(result.rating).toBe('Hollow');
    expect(result.email.subject).toBe('Before I sign: confirming what we discussed');
    expect(result.email.body).toContain('Hi Sam Lee,');
    expect(result.email.body).toContain('Before I sign anything');
    expect(result.email.body).toContain('Could we also agree on a specific date?');
  });

  it('counts a witness only for spoken promises', () => {
    expect(flagIds({ ...base, when: 'May 2', proof: 'verbal', witness: true })).toEqual(['verbal-only']);
    expect(flagIds({ ...base, when: 'May 2', proof: 'chat', witness: false })).toEqual([]);
  });

  it('tells concrete dates from vague ones', () => {
    for (const when of ['tomorrow', 'Friday', 'Q4', '12/15', 'in May', 'March 1, 2027', 'tonight']) {
      expect(isConcreteDate(when), when).toBe(true);
    }
    for (const when of ['soon', 'next year', 'after the launch', 'when the market recovers', 'eventually']) {
      expect(isConcreteDate(when), when).toBe(false);
    }
  });
});
