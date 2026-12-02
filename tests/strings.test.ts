import { describe, expect, it } from 'vitest';
import { clockText } from '../src/engine/select';
import { clock24 } from '../src/ui/i18n';
import { langFromAddress } from '../src/ui/storage';
import { en, zh } from '../src/ui/strings';

/** Every leaf of a strings table, with its path. Functions are called with sample arguments. */
function leaves(value: unknown, path: string): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') {
    const args = Array.from({ length: value.length }, (_, i) => (i === 0 ? 3 : 'x'));
    const out: unknown = value(...args);
    return [[`${path}()`, typeof out === 'string' ? out : '']];
  }
  if (Array.isArray(value)) return value.flatMap((item, i) => leaves(item, `${path}[${i}]`));
  if (typeof value === 'object' && value !== null)
    return Object.entries(value).flatMap(([key, item]) => leaves(item, `${path}.${key}`));
  return [[path, '']];
}

describe('UI strings (R11)', () => {
  it('has no empty Chinese string, and every function returns text', () => {
    const empty = leaves(zh, 'zh').filter(([, text]) => text.trim() === '');
    expect(empty).toEqual([]);
  });

  it('has the same entries in both tables', () => {
    const paths = (table: object, name: string) => leaves(table, name).map(([p]) => p.slice(name.length));
    expect(paths(zh, 'zh')).toEqual(paths(en, 'en'));
  });

  it('shows the Chinese stamps from the glossary', () => {
    expect(zh.stamp).toEqual({ MET: '兑现', FALSE: '不实', BROKEN: '食言', RECYCLED: '旧饼' });
    expect(en.stamp).toEqual({ MET: 'MET', FALSE: 'FALSE', BROKEN: 'BROKEN', RECYCLED: 'RECYCLED' });
  });

  it('keeps English dynamic strings as they were', () => {
    expect(en.beginNight(2)).toBe('Begin night #2');
    expect(en.pin(1)).toBe('Pin evidence · 1 min');
    expect(en.stampedTitle(en.stamp.MET)).toBe('Stamped MET');
  });
});

describe('clock per language', () => {
  it('reads 24 hours in Chinese and keeps the English clock', () => {
    expect(clock24(0)).toBe('23:00');
    expect(clock24(42)).toBe('23:42');
    expect(clock24(60)).toBe('00:00');
    expect(clockText(42)).toBe('11:42 PM');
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
