import type { Lang } from '../lang';
import type { CheckResult } from './types';

/**
 * Stub so the UI can be built against the contract. The checker task replaces this body with the
 * real en/zh rules; the signature stays.
 */
export function checkMessage(text: string, lang: Lang): CheckResult {
  void lang;
  return { signals: [], score: 0, risk: text.trim() === '' ? 'low' : 'low', advice: [] };
}
