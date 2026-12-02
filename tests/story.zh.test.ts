import { describe, expect, it } from 'vitest';
import { story as en } from '../src/content/story';
import { story as zh } from '../src/content/story.zh';

/** Keys whose values are words a player reads. Everything else is skeleton and must match exactly. */
const TEXT_KEYS = new Set([
  'title',
  'from',
  'meta',
  'status',
  'prompt',
  'text',
  'label',
  'card',
  'quote',
  'source',
  'onCounter',
  'onWrong',
  'onSilent',
  'lines',
  'panicLine',
  'head',
  'rows',
  'time',
]);

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Compares a text value: same shape (string, array lengths, object keys), every string non-empty. */
function walkText(a: unknown, b: unknown, path: string, out: string[]): void {
  if (typeof a === 'string') {
    if (typeof b !== 'string' || b.trim() === '') out.push(`${path}: expected non-empty text`);
  } else if (Array.isArray(a)) {
    if (!Array.isArray(b) || b.length !== a.length) out.push(`${path}: expected ${a.length} items`);
    else a.forEach((item, i) => walkText(item, b[i], `${path}[${i}]`, out));
  } else if (isRecord(a)) {
    if (!isRecord(b)) out.push(`${path}: expected an object`);
    else walkObject(a, b, path, out, true);
  } else out.push(`${path}: unexpected text value`);
}

function walkObject(
  a: Readonly<Record<string, unknown>>,
  b: Readonly<Record<string, unknown>>,
  path: string,
  out: string[],
  allText = false,
): void {
  const keysA = Object.keys(a).sort().join(',');
  const keysB = Object.keys(b).sort().join(',');
  if (keysA !== keysB) {
    out.push(`${path}: keys ${keysB} instead of ${keysA}`);
    return;
  }
  for (const key of Object.keys(a)) {
    const sub = `${path}.${key}`;
    if (allText || TEXT_KEYS.has(key) || key === 'variants') walkText(a[key], b[key], sub, out);
    else walkSkeleton(a[key], b[key], sub, key, out);
  }
}

/** Walks two stories in parallel and lists every place where the skeleton differs. */
function walkSkeleton(a: unknown, b: unknown, path: string, key: string, out: string[]): void {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || b.length !== a.length) {
      out.push(`${path}: expected ${a.length} items`);
      return;
    }
    a.forEach((item, i) => {
      const sub = `${path}[${i}]`;
      // A plain string inside `parts` is text; an object there is an evidence part (its id is skeleton).
      if (key === 'parts' && typeof item === 'string') walkText(item, b[i], sub, out);
      else walkSkeleton(item, b[i], sub, key, out);
    });
  } else if (isRecord(a)) {
    if (!isRecord(b)) out.push(`${path}: expected an object`);
    else walkObject(a, b, path, out);
  } else if (!Object.is(a, b)) out.push(`${path}: ${JSON.stringify(b)} instead of ${JSON.stringify(a)}`);
}

function skeletonDiff(a: unknown, b: unknown): string[] {
  const out: string[] = [];
  walkSkeleton(a, b, 'story', 'story', out);
  return out;
}

/** Every string a player reads in the story, in walk order. */
function textsOf(value: unknown, key = '', inText = false): string[] {
  const textual = inText || TEXT_KEYS.has(key) || key === 'variants';
  if (typeof value === 'string') return textual || key === 'parts' ? [value] : [];
  if (Array.isArray(value)) return value.flatMap((item) => textsOf(item, key, textual));
  if (isRecord(value)) return Object.entries(value).flatMap(([k, v]) => textsOf(v, k, textual));
  return [];
}

describe('Chinese story (R11.3)', () => {
  it('has the English skeleton: same ids, links, numbers and password; only text differs', () => {
    expect(skeletonDiff(en, zh)).toEqual([]);
  });

  it('the skeleton check catches a changed id, a moved evidence part and an empty text', () => {
    const doc = zh.documents[0];
    if (!doc) throw new Error('no documents');
    const changedId = { ...zh, documents: [{ ...doc, id: 'other' }, ...zh.documents.slice(1)] };
    expect(skeletonDiff(en, changedId)).toEqual(['story.documents[0].id: "other" instead of "mail-release"']);
    const flatBody = doc.body.map((b) =>
      b.kind === 'p' ? { ...b, parts: b.parts.map((p) => (typeof p === 'string' ? p : p.text)) } : b,
    );
    const flatParts = { ...zh, documents: [{ ...doc, body: flatBody }, ...zh.documents.slice(1)] };
    expect(skeletonDiff(en, flatParts)).toEqual(['story.documents[0].body[1].parts[0]: expected an object']);
    const blank = { ...zh, final: { ...zh.final, text: ' ' } };
    expect(skeletonDiff(en, blank)).toEqual(['story.final.text: expected non-empty text']);
    const wrongPassword = { ...zh, password: '家人' };
    expect(skeletonDiff(en, wrongPassword)).toEqual(['story.password: "家人" instead of "family"']);
  });

  it('leaves no English words behind', () => {
    const names = ['Ellis', 'Crane', 'CRANE', 'Dana', 'Okafor', 'Priya', 'Nair', 'Tom', 'Becker', 'Hollowmere'];
    // Kept on purpose: the fictional product, the game's logo and log file, the password Crane says in English,
    // file extensions, and acronyms office workers write in Latin letters.
    const kept = ['Atlas', 'PROMISE.EXE', 'promise_exe.log', en.password, '.sheet', '.doc', '.csv', '.pdf'];
    const acronyms = ['HR', 'AI', 'Q4', 'FY27'];
    const allowed = [...names, ...kept, ...acronyms];
    const leftovers = textsOf(zh).flatMap((text) => {
      let rest = text;
      for (const word of allowed) rest = rest.split(word).join(' ');
      return rest.match(/[A-Za-z]{3,}/g) ?? [];
    });
    expect(leftovers).toEqual([]);
  });

  it('walks every text field when looking for English', () => {
    const texts = textsOf(zh);
    expect(texts).toContain(zh.final.text);
    expect(texts).toContain('上线日期：9月27日，比9月30日的目标提前三天。');
    expect(texts).toContain('$1,240,000');
    expect(texts).toContain(zh.events[0]?.variants?.kept);
    expect(texts).not.toContain(zh.password);
  });

  it('writes AI copies without punctuation or soft particles', () => {
    const copyLines = [
      ...zh.documents.flatMap((d) =>
        d.body.flatMap((b) =>
          b.kind === 'msg' && b.voice === 'copy' ? b.parts.map((p) => (typeof p === 'string' ? p : p.text)) : [],
        ),
      ),
      ...zh.events.filter((e) => e.voice === 'copy').flatMap((e) => [e.text, ...Object.values(e.variants ?? {})]),
    ];
    expect(copyLines.length).toBeGreaterThan(0);
    for (const line of copyLines) expect(line).not.toMatch(/[，。！？、；：“”‘’…,.!?;:了呢吧啊]/);
  });
});
