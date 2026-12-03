import type { Lang } from '../lang';
import { ADVICE, HIGH_SCORE, RULES } from './rules';
import type { CheckResult, Risk, Signal } from './types';

/**
 * Risk from the signals found: none is low; high at a score of 4 or more, or with any weight-3
 * signal (a payment demand such as gift cards or a "safe account", which no real bank, employer or
 * agency makes, so one is enough); anything else is medium.
 */
const riskOf = (signals: readonly Signal[], score: number): Risk => {
  if (signals.length === 0) return 'low';
  if (score >= HIGH_SCORE || signals.some((signal) => signal.weight === 3)) return 'high';
  return 'medium';
};

/**
 * "Check a message" (R7): the scam signals in a pasted text, in the order they appear, one per kind,
 * each quoting the exact words that matched. Pure and offline; the text is not kept.
 */
export function checkMessage(text: string, lang: Lang): CheckResult {
  const found = RULES.flatMap((rule, order) => {
    const hit = rule.find(text);
    return hit === null ? [] : [{ rule, hit, order }];
  });
  found.sort((a, b) => a.hit.index - b.hit.index || a.order - b.order);
  const signals: Signal[] = found.map(({ rule, hit }) => ({
    id: rule.id,
    title: rule.title[lang],
    why: rule.why[lang],
    quote: hit.quote,
    weight: rule.weight,
  }));
  const score = signals.reduce((sum, signal) => sum + signal.weight, 0);
  const risk = riskOf(signals, score);
  return { signals, score, risk, advice: ADVICE[lang][risk] };
}
