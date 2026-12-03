import { describe, expect, it } from 'vitest';
import { highlight } from '../src/ui/highlight';
import { localeFor } from '../src/ui/i18n';
import { CCTV_DESK41, SCREEN_RECT } from '../src/ui/scene';
import { langFromAddress } from '../src/ui/storage';
import { en, money, zh } from '../src/ui/strings';

/** Every leaf of a strings table, with its path. Functions are called with sample arguments. */
function leaves(value: unknown, path: string): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') {
    const args = Array.from({ length: value.length }, (_, i) => (i === 0 ? 3 : 8));
    const out: unknown = value(...args);
    return [[`${path}()`, typeof out === 'string' ? out : '']];
  }
  if (Array.isArray(value)) return value.flatMap((item, i) => leaves(item, `${path}[${i}]`));
  if (typeof value === 'object' && value !== null)
    return Object.entries(value).flatMap(([key, item]) => leaves(item, `${path}.${key}`));
  return [[path, '']];
}

describe('UI strings (R9)', () => {
  it('has no empty string in either table, and every function returns text', () => {
    for (const [table, name] of [[en, 'en'], [zh, 'zh']] as const) {
      const empty = leaves(table, name).filter(([, text]) => text.trim() === '');
      expect(empty).toEqual([]);
    }
  });

  it('has the same entries in both tables', () => {
    const paths = (table: object, name: string) => leaves(table, name).map(([p]) => p.slice(name.length));
    expect(paths(zh, 'zh')).toEqual(paths(en, 'en'));
  });

  it('uses the fixed Chinese terms from writing.md', () => {
    expect(zh.kind).toEqual({ follow: '照着发', hint: '偷偷提醒', warn: '明着警告' });
    expect(zh.suspicion).toBe('组长的怀疑');
    expect(zh.doubt).toBe('Mark 的疑心');
    expect(zh.flags).toBe('红旗卡');
    expect(zh.quota).toBe('业绩');
    expect(zh.system).toBe('银莲工作系统');
  });

  it('shows the tagline and keeps money in dollars in every language', () => {
    expect(en.tagline).toBe('They promised you a job. Now you make the promises.');
    expect(money(186000)).toBe('$186,000');
    expect(zh.taken(37200)).toContain('$37,200');
    expect(en.flagCount(3, 8)).toBe('Red flags 3/8');
  });

  it('gives each language its own chapter and words', () => {
    expect(localeFor('en').t).toBe(en);
    expect(localeFor('zh').t).toBe(zh);
    expect(localeFor('zh').chapter.steps.length).toBe(localeFor('en').chapter.steps.length);
  });
});

describe('language from the address bar', () => {
  it('accepts only en and zh', () => {
    expect(langFromAddress('?lang=zh')).toBe('zh');
    expect(langFromAddress('?x=1&lang=en')).toBe('en');
    expect(langFromAddress('?lang=fr')).toBeNull();
    expect(langFromAddress('')).toBeNull();
  });
});

describe('scene rectangles', () => {
  it('stay inside their photo', () => {
    for (const rect of [SCREEN_RECT, CCTV_DESK41]) {
      expect(rect.left).toBeGreaterThanOrEqual(0);
      expect(rect.top).toBeGreaterThanOrEqual(0);
      expect(rect.left + rect.width).toBeLessThanOrEqual(100);
      expect(rect.top + rect.height).toBeLessThanOrEqual(100);
    }
  });
});

describe('checker highlights (R7.1)', () => {
  const join = (text: string, quotes: string[]) =>
    highlight(text, quotes)
      .map((p) => (p.hit ? `[${p.text}]` : p.text))
      .join('');

  it('marks every match in any case and keeps the message exact', () => {
    expect(join('Guaranteed profit, GUARANTEED.', ['guaranteed'])).toBe('[Guaranteed] profit, [GUARANTEED].');
    const text = '把钱转到安全账户，不要告诉任何人。';
    expect(highlight(text, ['安全账户', '不要告诉']).map((p) => p.text).join('')).toBe(text);
  });

  it('merges overlapping matches and ignores empty quotes', () => {
    expect(join('move your money now', ['your money', 'money now', ''])).toBe('move [your money now]');
    expect(join('nothing here', [])).toBe('nothing here');
  });
});
