import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Lang } from '../src/lang';
import {
  analyze,
  ZH_SOFT_WORDS,
  ZH_VAGUE_CONDITIONS,
  type PromiseInput,
  type Proof,
  type Rating,
} from '../src/ledger/analyze';

const RANK: Readonly<Record<Rating, number>> = { Solid: 0, Shaky: 1, Hollow: 2 };
const RUNS = { numRuns: 500 };

interface Samples {
  readonly what: readonly string[];
  readonly when: readonly string[];
  readonly condition: readonly string[];
}

const SAMPLES: Readonly<Record<Lang, Samples>> = {
  en: {
    what: ['A raise in March', "Dana's old role is basically yours", 'The Senior title'],
    when: ['soon', 'next year', 'March 1, 2027', 'Q4', 'tomorrow', 'when the market recovers'],
    condition: ['if things go well', 'Ship Atlas by Sept 30', 'budget permitting', 'if you keep it up'],
  },
  zh: {
    what: ['3月给你调薪', '年底给你升职', '高级工程师头衔', ...ZH_SOFT_WORDS.map((word) => `这个${word}没问题`)],
    when: ['下个月', '年底', '过段时间', '尽快', '3月15日', '第四季度', '明天', '下周三', '3个月后'],
    condition: ['9月30日前上线Atlas', '只要这个项目做好', ...ZH_VAGUE_CONDITIONS],
  },
};

const inputArb = (lang: Lang): fc.Arbitrary<PromiseInput> =>
  fc.record({
    who: fc.string({ maxLength: 30 }),
    what: fc.oneof(fc.string({ maxLength: 80 }), fc.constantFrom(...SAMPLES[lang].what)),
    when: fc.oneof(fc.constant(''), fc.constantFrom(...SAMPLES[lang].when), fc.string({ maxLength: 20 })),
    condition: fc.oneof(fc.constant(''), fc.constantFrom(...SAMPLES[lang].condition), fc.string({ maxLength: 30 })),
    proof: fc.constantFrom<Proof>('writing', 'chat', 'verbal'),
    witness: fc.boolean(),
    asksSignature: fc.boolean(),
  });

const caseArb = fc
  .constantFrom<Lang>('en', 'zh')
  .chain((lang) => inputArb(lang).map((input) => ({ lang, input })));

/** Words each language uses to make an answer riskier. */
const RISKY: Readonly<Record<Lang, { readonly when: string; readonly condition: string; readonly soft: string }>> = {
  en: { when: 'soon', condition: 'if things go well', soft: ' basically' },
  zh: { when: '过段时间', condition: '看表现', soft: '尽量' },
};

/** Ways to make an answer riskier. None of them may make the promise look safer. */
const riskier: readonly (readonly [string, (input: PromiseInput, lang: Lang) => PromiseInput])[] = [
  ['asks for a signature', (i) => ({ ...i, asksSignature: true })],
  ['spoken only', (i) => ({ ...i, proof: 'verbal' })],
  ['no witness', (i) => ({ ...i, witness: false })],
  ['vague date', (i, lang) => ({ ...i, when: RISKY[lang].when })],
  ['no date', (i) => ({ ...i, when: '' })],
  ['vague condition', (i, lang) => ({ ...i, condition: RISKY[lang].condition })],
  ['soft words', (i, lang) => ({ ...i, what: `${i.what}${RISKY[lang].soft}` })],
];

/** The phrase every email must contain: the ask for written confirmation. */
const IN_WRITING: Readonly<Record<Lang, string>> = { en: 'in writing', zh: '书面确认' };

describe('Your Ledger properties (design.md), English and Chinese', () => {
  it('L1 rating bands: Solid at 0, Shaky at 1-2, Hollow at 3+, score is the sum of weights', () => {
    fc.assert(
      fc.property(caseArb, ({ lang, input }) => {
        const { score, rating, flags } = analyze(input, lang);
        expect(score).toBe(flags.reduce((sum, flag) => sum + flag.weight, 0));
        expect(rating).toBe(score === 0 ? 'Solid' : score <= 2 ? 'Shaky' : 'Hollow');
      }),
      RUNS,
    );
  });

  it('L2 risk never helps: a riskier answer never lowers the score or the rating', () => {
    fc.assert(
      fc.property(caseArb, fc.constantFrom(...riskier), ({ lang, input }, [name, worsen]) => {
        const before = analyze(input, lang);
        const after = analyze(worsen(input, lang), lang);
        expect(after.score, `${lang} ${name}`).toBeGreaterThanOrEqual(before.score);
        expect(RANK[after.rating], `${lang} ${name}`).toBeGreaterThanOrEqual(RANK[before.rating]);
      }),
      RUNS,
    );
  });

  it('L3 the email asks for it in writing and quotes the promise', () => {
    fc.assert(
      fc.property(caseArb, ({ lang, input }) => {
        const { email } = analyze(input, lang);
        expect(email.body).toContain(IN_WRITING[lang]);
        const what = input.what.trim();
        if (what !== '') expect(email.body).toContain(what);
      }),
      RUNS,
    );
  });

  it('L4 consistent flags: unique, never both date flags, no witness implies spoken only, deterministic', () => {
    fc.assert(
      fc.property(caseArb, ({ lang, input }) => {
        const result = analyze(input, lang);
        const ids = result.flags.map((flag) => flag.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(ids.includes('no-date') && ids.includes('vague-date')).toBe(false);
        if (ids.includes('no-witness')) expect(ids).toContain('verbal-only');
        expect(analyze(input, lang)).toEqual(result);
      }),
      RUNS,
    );
  });

  it('scores the same risks the same in both languages: flag ids and weights match', () => {
    const risky: Omit<PromiseInput, 'what'> = {
      who: '',
      when: '',
      condition: '',
      proof: 'verbal',
      witness: false,
      asksSignature: true,
    };
    const en = analyze({ ...risky, what: 'A raise' });
    const zh = analyze({ ...risky, what: '加薪' }, 'zh');
    expect(zh.flags.map((f) => [f.id, f.weight])).toEqual(en.flags.map((f) => [f.id, f.weight]));
    expect(zh.score).toBe(en.score);
  });
});
