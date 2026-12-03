import { describe, expect, it } from 'vitest';
import { RULES } from '../src/chapter/rules';
import type { Line, Step } from '../src/chapter/types';
import { chapter } from '../src/content/ch1';

/** Every string anywhere in the chapter, with the path it sits at. */
const strings = (value: unknown, path = 'chapter'): readonly (readonly [string, string])[] => {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((item, i) => strings(item, `${path}[${i}]`));
  if (value !== null && typeof value === 'object') return Object.entries(value).flatMap(([key, item]) => strings(item, `${path}.${key}`));
  return [];
};

const ava = (text: string): Line => ({ from: 'ava', text });

/** Every chat and room line a step can show, plus what Ava sends. */
const linesOf = (step: Step): readonly Line[] => [
  ...(step.ambient ? [step.ambient] : []),
  ...step.incoming,
  ...step.choices.flatMap((c) => [ava(c.text), ...c.reply]),
  step.timeoutLine,
  step.watchedLine,
  ...(step.transfer ? [...step.transfer.sent, ...step.transfer.refused] : []),
];

const unique = (ids: readonly string[]): boolean => new Set(ids).size === ids.length;

describe('Chapter 1 content (en)', () => {
  it('ids are unique', () => {
    expect(unique(chapter.steps.map((s) => s.id))).toBe(true);
    expect(unique(chapter.flags.map((f) => f.id))).toBe(true);
    expect(unique(chapter.endings.map((e) => e.id))).toBe(true);
    expect(unique(chapter.teasers.map((t) => t.id))).toBe(true);
  });

  it('every step teaches a flag that exists', () => {
    const flags = new Set(chapter.flags.map((f) => f.id));
    for (const s of chapter.steps) expect(flags.has(s.flag), s.id).toBe(true);
  });

  it('choices are follow, hint, warn in that order', () => {
    for (const s of chapter.steps) expect(s.choices.map((c) => c.kind), s.id).toEqual(['follow', 'hint', 'warn']);
  });

  it('patrol starts at 0, strictly increases and stays inside the clock', () => {
    for (const s of chapter.steps) {
      const times = s.patrol.map(([t]) => t);
      expect(times[0], s.id).toBe(0);
      expect(times.slice(1).every((t, i) => t > (times[i] ?? Infinity)), s.id).toBe(true);
      for (const t of times) expect(t, s.id).toBeLessThan(RULES.answerMs);
    }
  });

  it('bigTransferStep names a step with a transfer', () => {
    expect(chapter.steps.find((s) => s.id === chapter.bigTransferStep)?.transfer).toBeDefined();
  });

  it('endings are exactly harvest, hangup with lostLines, and caught', () => {
    expect(chapter.endings.map((e) => e.id).sort()).toEqual(['caught', 'hangup', 'harvest']);
    expect(chapter.endings.find((e) => e.id === 'hangup')?.lostLines?.length ?? 0).toBeGreaterThan(0);
  });

  it('every text is non-empty', () => {
    for (const [path, text] of strings(chapter)) expect(text.trim(), path).not.toBe('');
  });

  it('chat and room lines are at most 160 characters', () => {
    for (const s of chapter.steps) for (const l of linesOf(s)) expect(l.text.length, `${s.id}: ${l.text}`).toBeLessThanOrEqual(160);
  });

  it('has no Chinese characters', () => {
    for (const [path, text] of strings(chapter)) expect(text, path).not.toMatch(/[\p{Script=Han}\u3000-\u303f\uff00-\uffef]/u);
  });
});
