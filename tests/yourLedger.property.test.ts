import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { analyze, type PromiseInput, type Proof, type Rating } from '../src/ledger/analyze';

const RANK: Readonly<Record<Rating, number>> = { Solid: 0, Shaky: 1, Hollow: 2 };
const RUNS = { numRuns: 500 };

const inputArb: fc.Arbitrary<PromiseInput> = fc.record({
  who: fc.string({ maxLength: 30 }),
  what: fc.oneof(
    fc.string({ maxLength: 80 }),
    fc.constantFrom('A raise in March', "Dana's old role is basically yours", 'The Senior title'),
  ),
  when: fc.oneof(
    fc.constant(''),
    fc.constantFrom('soon', 'next year', 'March 1, 2027', 'Q4', 'tomorrow', 'when the market recovers'),
    fc.string({ maxLength: 20 }),
  ),
  condition: fc.oneof(
    fc.constant(''),
    fc.constantFrom('if things go well', 'Ship Atlas by Sept 30', 'budget permitting', 'if you keep it up'),
    fc.string({ maxLength: 30 }),
  ),
  proof: fc.constantFrom<Proof>('writing', 'chat', 'verbal'),
  witness: fc.boolean(),
  asksSignature: fc.boolean(),
});

/** Ways to make an answer riskier. None of them may make the promise look safer. */
const riskier: readonly (readonly [string, (input: PromiseInput) => PromiseInput])[] = [
  ['asks for a signature', (i) => ({ ...i, asksSignature: true })],
  ['spoken only', (i) => ({ ...i, proof: 'verbal' })],
  ['no witness', (i) => ({ ...i, witness: false })],
  ['vague date', (i) => ({ ...i, when: 'soon' })],
  ['no date', (i) => ({ ...i, when: '' })],
  ['vague condition', (i) => ({ ...i, condition: 'if things go well' })],
  ['soft words', (i) => ({ ...i, what: `${i.what} basically` })],
];

describe('Your Ledger properties (design.md)', () => {
  it('L1 rating bands: Solid at 0, Shaky at 1-2, Hollow at 3+, score is the sum of weights', () => {
    fc.assert(
      fc.property(inputArb, (input) => {
        const { score, rating, flags } = analyze(input);
        expect(score).toBe(flags.reduce((sum, flag) => sum + flag.weight, 0));
        expect(rating).toBe(score === 0 ? 'Solid' : score <= 2 ? 'Shaky' : 'Hollow');
      }),
      RUNS,
    );
  });

  it('L2 risk never helps: a riskier answer never lowers the score or the rating', () => {
    fc.assert(
      fc.property(inputArb, fc.constantFrom(...riskier), (input, [name, worsen]) => {
        const before = analyze(input);
        const after = analyze(worsen(input));
        expect(after.score, name).toBeGreaterThanOrEqual(before.score);
        expect(RANK[after.rating], name).toBeGreaterThanOrEqual(RANK[before.rating]);
      }),
      RUNS,
    );
  });

  it('L3 the email asks for it in writing and quotes the promise', () => {
    fc.assert(
      fc.property(inputArb, (input) => {
        const { email } = analyze(input);
        expect(email.body).toContain('in writing');
        const what = input.what.trim();
        if (what !== '') expect(email.body).toContain(what);
      }),
      RUNS,
    );
  });

  it('L4 consistent flags: unique, never both date flags, no witness implies spoken only, deterministic', () => {
    fc.assert(
      fc.property(inputArb, (input) => {
        const result = analyze(input);
        const ids = result.flags.map((flag) => flag.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(ids.includes('no-date') && ids.includes('vague-date')).toBe(false);
        if (ids.includes('no-witness')) expect(ids).toContain('verbal-only');
        expect(analyze(input)).toEqual(result);
      }),
      RUNS,
    );
  });
});
