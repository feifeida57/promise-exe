import { describe, expect, it } from 'vitest';
import { chapter as en } from '../src/content/ch1';
import { chapter as zh } from '../src/content/ch1.zh';

/** Keys whose values are words a player reads. Everything else (urls included) is skeleton and must match exactly. */
const TEXT_KEYS = new Set([
  'title',
  'caption',
  'name',
  'blurb',
  'place',
  'boss',
  'you',
  'when',
  'order',
  'text',
  'tip',
  'lines',
  'lostLines',
  'label',
  'actions',
]);

/** Latin words allowed in Chinese text: names, the misspelled fictional logo, agencies, report sites. */
const ALLOWED = ['ReportFraud.ftc.gov', 'ic3.gov', 'PROMISE.EXE', 'Ava', 'Lin', 'Mark', 'Dawson', 'Linda', 'Emily', 'Jessica', 'AURIUM', 'TRDAE', 'VIP', 'FTC', 'FBI', 'IC3'];

const MAX_LINE = 80;

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Walks two values in parallel and lists every place the second leaves the first's skeleton. */
function compare(a: unknown, b: unknown, path: string, text: boolean, out: string[]): void {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || b.length !== a.length) out.push(`${path}: expected ${a.length} items`);
    else a.forEach((item, i) => compare(item, b[i], `${path}[${i}]`, text, out));
  } else if (isRecord(a)) {
    if (!isRecord(b)) {
      out.push(`${path}: expected an object`);
      return;
    }
    const keysA = Object.keys(a).sort().join(',');
    const keysB = Object.keys(b).sort().join(',');
    if (keysA !== keysB) {
      out.push(`${path}: keys ${keysB} instead of ${keysA}`);
      return;
    }
    for (const key of Object.keys(a)) compare(a[key], b[key], `${path}.${key}`, TEXT_KEYS.has(key), out);
  } else if (text && typeof a === 'string') {
    if (typeof b !== 'string' || b.trim() === '') out.push(`${path}: expected non-empty text`);
  } else if (a !== b) out.push(`${path}: ${JSON.stringify(b)} instead of ${JSON.stringify(a)}`);
}

/** Every string a player reads, with its path. */
function texts(value: unknown, path: string, text: boolean, out: [string, string][]): [string, string][] {
  if (Array.isArray(value)) value.forEach((item, i) => texts(item, `${path}[${i}]`, text, out));
  else if (isRecord(value)) for (const [key, sub] of Object.entries(value)) texts(sub, `${path}.${key}`, TEXT_KEYS.has(key), out);
  else if (text && typeof value === 'string') out.push([path, value]);
  return out;
}

const leftoverEnglish = (line: string): string[] => {
  let rest = line;
  for (const word of ALLOWED) rest = rest.split(word).join(' ');
  return rest.match(/[A-Za-z]{3,}/g) ?? [];
};

describe('Chinese chapter 1', () => {
  it('has the English skeleton', () => {
    const out: string[] = [];
    compare(en, zh, 'chapter', false, out);
    expect(out).toEqual([]);
  });

  it('the skeleton check catches a changed number and a missing line', () => {
    const changed = structuredClone(zh);
    const out: string[] = [];
    compare(en, { ...changed, steps: changed.steps.map((s, i) => (i === 0 ? { ...s, patrol: [[1, 'far']] } : s)) }, 'chapter', false, out);
    expect(out.some((e) => e.includes('patrol'))).toBe(true);

    const missing: string[] = [];
    const endings = changed.endings.map((e, i) => (i === 0 ? { ...e, lines: e.lines.slice(1) } : e));
    compare(en, { ...changed, endings }, 'chapter', false, missing);
    expect(missing.some((e) => e.includes('endings[0].lines'))).toBe(true);
  });

  it('has no leftover English words', () => {
    const bad = texts(zh, 'chapter', false, []).flatMap(([path, line]) => leftoverEnglish(line).map((w) => `${path}: ${w}`));
    expect(bad).toEqual([]);
    expect(leftoverEnglish('Mark 说 hello')).toEqual(['hello']);
  });

  it(`keeps every line at most ${MAX_LINE} characters`, () => {
    const long = texts(zh, 'chapter', false, []).filter(([, line]) => [...line].length > MAX_LINE);
    expect(long).toEqual([]);
  });
});
