import { describe, expect, it } from 'vitest';
import { scramble } from '../src/ui/scramble';

const render = (text: string, seed: number, rate: number): string =>
  scramble(text, seed, rate)
    .map((w) => w.text)
    .join('');

describe('text decay (scramble)', () => {
  it('keeps English output exactly as before for fixed seeds', () => {
    const line = "We'll revisit the Senior title in Q3, once the team is stable. Your effort is noticed.";
    expect(render(line, 12345, 0.28)).toMatchInlineSnapshot(`"We'll revisit the ▓▙▟▙▙▟ title in Q3, once the team is stable. Your effort is ▚▒▒█▟█░▟"`);
    expect(render(line, 777, 0.6)).toMatchInlineSnapshot(`"▞▙▟░▚ ██▒▒▞▟▓ the ▚░▓▞▓░ title in Q3, once the team is stable. ▙▙▒▟ ░▓░▚░▞ is ░▟▒▙█▚▟▓"`);
    expect(render('Commitments issued: 4. Commitments honored: 0.', 42, 1)).toMatchInlineSnapshot(`"▞▓█▓░▞▙▞▞██ ▟█▒▟▟▞▓ 4. ▞▟██▚█▞░▙▞▟ ▚▚▚░█▓▓▞ 0."`);
  });

  it('splits Chinese runs into 2-character chunks and keeps non-Han text whole', () => {
    const words = scramble('大家的付出我都看在眼里，Crane 说。', 1, 0).map((w) => w.text);
    expect(words).toEqual(['大家', '的付', '出我', '都看', '在眼', '里', '，Crane', ' ', '说', '。']);
    expect(words.join('')).toBe('大家的付出我都看在眼里，Crane 说。');
  });

  it('decays every Chinese chunk at rate 1, glyph for glyph, and never punctuation', () => {
    const words = scramble('等这个季度跑完，我们好好聊。', 3, 1);
    for (const word of words) {
      const han = /\p{Script=Han}/u.test(word.original);
      expect(word.glitched).toBe(han);
      expect([...word.text].length).toBe([...word.original].length);
    }
    expect(words.filter((w) => w.glitched).map((w) => w.original)).toEqual(['等这', '个季', '度跑', '完', '我们', '好好', '聊']);
  });

  it('leaves text alone at rate 0 and keeps originals', () => {
    const line = 'Nothing decays when you are calm.';
    expect(render(line, 9, 0)).toBe(line);
    for (const word of scramble(line, 9, 1)) expect(word.original.length).toBeGreaterThan(0);
  });
});
