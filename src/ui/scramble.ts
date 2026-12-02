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

const HAN = /\p{Script=Han}/u;

/** Chinese has no spaces: a run of Han characters becomes 2-character chunks. Text without Han is unchanged. */
function tokens(text: string): string[] {
  return text.split(/(\s+)/).flatMap((word) =>
    HAN.test(word)
      ? word
          .split(/(\p{Script=Han}+)/u)
          .filter((piece) => piece !== '')
          .flatMap((piece) => (HAN.test(piece) ? (piece.match(/\p{Script=Han}{1,2}/gu) ?? []) : [piece]))
      : [word],
  );
}

/** A long English word or any Chinese chunk can decay. */
const decays = (word: string): boolean => HAN.test(word) || word.trim().length >= 4;

/** Split text into words (or Chinese chunks) and replace roughly `rate` of the longer ones with glyphs. */
export function scramble(text: string, seed: number, rate: number): Word[] {
  return tokens(text).map((word, i) => {
    const plain = { text: word, original: word, glitched: false };
    if (rate <= 0 || !decays(word)) return plain;
    if ((mix(seed * 131 + i) % 1000) / 1000 >= rate) return plain;
    const glyphs = [...word].map((_, j) => GLYPHS[mix(seed + i * 17 + j) % GLYPHS.length] ?? '▓').join('');
    return { text: glyphs, original: word, glitched: true };
  });
}
