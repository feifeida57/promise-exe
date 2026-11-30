/** Deterministic text decay for high dread. No Math.random, so the same state always looks the same. */

const GLYPHS = '▓▒░█▚▞▙▟';

export function hashString(value: string): number {
  let hash = 2166136261;
  for (const char of value) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mix(value: number): number {
  let x = value | 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}

export interface Word {
  readonly text: string;
  readonly original: string;
  readonly glitched: boolean;
}

/** Split text into words and replace roughly `rate` of the longer ones with glyphs. */
export function scramble(text: string, seed: number, rate: number): Word[] {
  return text.split(/(\s+)/).map((word, i) => {
    const plain = { text: word, original: word, glitched: false };
    if (rate <= 0 || word.trim().length < 4) return plain;
    if ((mix(seed * 131 + i) % 1000) / 1000 >= rate) return plain;
    const glyphs = [...word].map((_, j) => GLYPHS[mix(seed + i * 17 + j) % GLYPHS.length] ?? '▓').join('');
    return { text: glyphs, original: word, glitched: true };
  });
}
