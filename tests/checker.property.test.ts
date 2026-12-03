import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { checkMessage } from '../src/checker/check';
import { RULES } from '../src/checker/rules';
import type { Risk } from '../src/checker/types';
import type { Lang } from '../src/lang';

const RUNS = { numRuns: 500 };
const RANK: Readonly<Record<Risk, number>> = { low: 0, medium: 1, high: 2 };

/** Phrases that each set off at least one signal. */
const RISKY: readonly string[] = [
  'Is this Jessica?',
  "Let's move to WhatsApp.",
  'You are my soulmate.',
  'My camera is broken, so no video call.',
  'Guaranteed 5% daily returns on this crypto trading platform.',
  'Pay the tax before you can withdraw.',
  'Act now, today only!',
  "Don't tell your bank.",
  'Earn $500 per day, no experience needed.',
  'Reply INTERESTED to learn more.',
  'Deposit $100 to unlock your tasks.',
  'Get paid to rate products.',
  'Your account has been compromised.',
  'Move your money to a safe account.',
  'Send me photos of the gift card codes.',
  'Use the Bitcoin ATM.',
  'Buy gold bars for our courier.',
  'Pay here: bit.ly/abc',
  '不好意思发错人了',
  '我们换个软件聊',
  '每天收益3%，稳赚不赔',
  '提现前需要先缴纳个人所得税',
  '请把资金转入安全账户',
  '帮我买礼品卡，把卡密发我',
  '我是公安局的，此事务必保密',
  '日结300元，看到你的简历',
];

/** Text that leans on the rules: random chunks of message-like words, risky phrases and noise. */
const message = fc
  .array(
    fc.oneof(
      fc.constantFrom(...RISKY),
      fc.constantFrom('hi', 'see you', '明天见', 'dinner at 7', 'https://example.com', '?', '\n', ' ', '。'),
      fc.string({ maxLength: 12 }),
    ),
    { maxLength: 8 },
  )
  .map((parts) => parts.join(' '));

const lang = fc.constantFrom<Lang>('en', 'zh');
const weightOf = new Map(RULES.map((rule) => [rule.id, rule.weight]));

describe('Check a message properties (R7)', () => {
  it('K1 same input gives the same output, and the score is the sum of the weights', () => {
    fc.assert(
      fc.property(message, lang, (text, chosen) => {
        const first = checkMessage(text, chosen);
        expect(checkMessage(text, chosen)).toEqual(first);
        expect(first.score).toBe(first.signals.reduce((sum, signal) => sum + signal.weight, 0));
        for (const signal of first.signals) expect(signal.weight).toBe(weightOf.get(signal.id));
        expect(new Set(first.signals.map((signal) => signal.id)).size).toBe(first.signals.length);
      }),
      RUNS,
    );
  });

  it('K2 appending a known risky phrase never lowers the score or the risk', () => {
    fc.assert(
      fc.property(message, fc.constantFrom(...RISKY), lang, (text, phrase, chosen) => {
        const before = checkMessage(text, chosen);
        const after = checkMessage(`${text}\n${phrase}`, chosen);
        expect(after.score).toBeGreaterThanOrEqual(before.score);
        expect(after.score).toBeGreaterThan(0);
        expect(RANK[after.risk]).toBeGreaterThanOrEqual(RANK[before.risk]);
      }),
      RUNS,
    );
  });

  it('K3 blank input is low with no signals', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(' ', '\n', '\t', '\u3000', '\r'), { maxLength: 10 }), lang, (spaces, chosen) => {
        const result = checkMessage(spaces.join(''), chosen);
        expect(result.signals).toEqual([]);
        expect(result.score).toBe(0);
        expect(result.risk).toBe('low');
      }),
      RUNS,
    );
  });

  it('K4 every quote is a non-empty substring of the input', () => {
    fc.assert(
      fc.property(message, lang, (text, chosen) => {
        for (const signal of checkMessage(text, chosen).signals) {
          expect(signal.quote.length).toBeGreaterThan(0);
          expect(text).toContain(signal.quote);
        }
      }),
      RUNS,
    );
  });
});
