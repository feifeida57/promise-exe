import { describe, expect, it } from 'vitest';
import { analyze, EXAMPLE_INPUT, exampleInput, isConcreteDate, type PromiseInput } from '../src/ledger/analyze';

const base: PromiseInput = {
  who: '',
  what: '',
  when: '',
  condition: '',
  proof: 'writing',
  witness: false,
  asksSignature: false,
};

const flagIds = (input: PromiseInput): string[] => analyze(input).flags.map((f) => f.id);

describe('Your Ledger examples (R8)', () => {
  it('reads the in-game example (P1, said in a 1:1) as Shaky: spoken only, no witness', () => {
    const result = analyze(EXAMPLE_INPUT);
    expect(result.flags.map((f) => f.id)).toEqual(['verbal-only', 'no-witness']);
    expect(result.rating).toBe('Shaky');
    expect(result.email.body.startsWith('Hi Ellis Crane,')).toBe(true);
  });

  it("reads Crane's chat promise (P3) as Shaky: vague date and soft words", () => {
    const input: PromiseInput = {
      ...base,
      who: 'Ellis Crane',
      what: "Next year you'll lead your own team. Dana's old role is basically yours.",
      when: 'next year',
      proof: 'chat',
    };
    expect(flagIds(input)).toEqual(['vague-date', 'soft-words']);
    expect(analyze(input).rating).toBe('Shaky');
  });

  it('reads a dated, measurable, written promise as Solid with no extra asks', () => {
    const result = analyze({
      ...base,
      what: 'Promotion to Senior Engineer with a 10% raise',
      when: 'March 1, 2027',
      condition: 'Ship Atlas 2.0 by Feb 15',
    });
    expect(result.flags).toEqual([]);
    expect(result.rating).toBe('Solid');
    expect(result.cards.every((card) => card.ok)).toBe(true);
    expect(result.email.body).not.toContain('specific date');
  });

  it('reads a vague spoken promise that wants a signature as Hollow', () => {
    const result = analyze({
      ...base,
      who: 'Sam Lee (manager)',
      what: 'A raise, probably',
      when: 'soon',
      condition: 'if things go well',
      proof: 'verbal',
      asksSignature: true,
    });
    expect(result.flags.map((f) => f.id)).toEqual([
      'vague-date',
      'vague-condition',
      'soft-words',
      'verbal-only',
      'no-witness',
      'asks-signature',
    ]);
    expect(result.score).toBe(7);
    expect(result.rating).toBe('Hollow');
    expect(result.email.subject).toBe('Before I sign: confirming what we discussed');
    expect(result.email.body).toContain('Hi Sam Lee,');
    expect(result.email.body).toContain('Before I sign anything');
    expect(result.email.body).toContain('Could we also agree on a specific date?');
  });

  it('counts a witness only for spoken promises', () => {
    expect(flagIds({ ...base, when: 'May 2', proof: 'verbal', witness: true })).toEqual(['verbal-only']);
    expect(flagIds({ ...base, when: 'May 2', proof: 'chat', witness: false })).toEqual([]);
  });

  it('tells concrete dates from vague ones', () => {
    for (const when of ['tomorrow', 'Friday', 'Q4', '12/15', 'in May', 'March 1, 2027', 'tonight']) {
      expect(isConcreteDate(when), when).toBe(true);
    }
    for (const when of ['soon', 'next year', 'after the launch', 'when the market recovers', 'eventually']) {
      expect(isConcreteDate(when), when).toBe(false);
    }
  });

  it('reads English when no language is given', () => {
    const input: PromiseInput = { ...base, what: 'A raise, probably', when: 'soon', proof: 'verbal' };
    expect(analyze(input)).toEqual(analyze(input, 'en'));
    expect(exampleInput('en')).toBe(EXAMPLE_INPUT);
  });
});

const zhFlagIds = (input: PromiseInput): string[] => analyze(input, 'zh').flags.map((f) => f.id);

describe('Your Ledger in Chinese (R8, R11.5)', () => {
  it('reads the Chinese example like the English one: Shaky, spoken only, no witness', () => {
    const result = analyze(exampleInput('zh'), 'zh');
    expect(result.flags.map((f) => f.id)).toEqual(['verbal-only', 'no-witness']);
    expect(result.rating).toBe(analyze(EXAMPLE_INPUT).rating);
    expect(result.email.body.startsWith('Ellis Crane，您好：')).toBe(true);
    expect(result.cards[3]?.text).toBe('只是口头说的，没有别人听到');
  });

  it('年底给你升职: a year-end promise has a vague date', () => {
    const result = analyze({ ...base, what: '年底给你升职', when: '年底' }, 'zh');
    expect(result.flags.map((f) => f.id)).toEqual(['vague-date']);
    expect(result.flags[0]?.title).toBe('日期模糊');
    expect(result.email.body).toContain('另外，我们能定一个具体日期吗？');
  });

  it('3月15日前调薪12%: dated, measurable and written is Solid', () => {
    const result = analyze(
      { ...base, who: '王经理', what: '调薪12%', when: '3月15日前', condition: '9月30日前上线Atlas' },
      'zh',
    );
    expect(result.flags).toEqual([]);
    expect(result.rating).toBe('Solid');
    expect(result.cards.every((card) => card.ok)).toBe(true);
    expect(result.email.subject).toBe('确认我们谈过的内容');
    expect(result.email.body.startsWith('王经理，您好：')).toBe(true);
    expect(result.email.body).not.toContain('具体日期');
  });

  it('只要这个项目做好就升你经理: a condition nobody can measure', () => {
    const result = analyze({ ...base, what: '升你做经理', when: '明年3月', condition: '只要这个项目做好' }, 'zh');
    expect(result.flags.map((f) => f.id)).toEqual(['vague-condition']);
    expect(result.email.body).toContain('能否说清楚具体要做到什么，以及怎么衡量？');
  });

  it('我尽量帮你争取: soft words leave room to back out', () => {
    expect(zhFlagIds({ ...base, what: '我尽量帮你争取调薪', when: '下周五' })).toEqual(['soft-words']);
    expect(zhFlagIds({ ...base, what: '晋升的事基本上定了', when: '明天' })).toEqual(['soft-words']);
  });

  it('a big pie (画饼) with no date: soft words, vague condition, no date is Hollow', () => {
    const result = analyze({ ...base, what: '公司不会亏待你', condition: '好好干' }, 'zh');
    expect(result.flags.map((f) => f.id)).toEqual(['no-date', 'vague-condition', 'soft-words']);
    expect(result.rating).toBe('Hollow');
    expect(result.cards.map((card) => card.text)).toEqual(['公司不会亏待你', '没给日期', '好好干', '书面（邮件或文件）']);
    expect(result.email.body).toContain('- 时间：我们没有定日期');
  });

  it('a spoken promise with nobody else there, then with a witness', () => {
    expect(zhFlagIds({ ...base, what: '下个季度给你加薪', when: '10月1日', proof: 'verbal' })).toEqual([
      'verbal-only',
      'no-witness',
    ]);
    const heard = analyze({ ...base, what: '加薪', when: '10月1日', proof: 'verbal', witness: true }, 'zh');
    expect(heard.flags.map((f) => f.id)).toEqual(['verbal-only']);
    expect(heard.cards[3]?.text).toBe('只是口头说的，有别人听到');
  });

  it('asks you to sign: Hollow, and the email asks for the full document first', () => {
    const result = analyze(
      {
        ...base,
        who: 'Sam Lee（经理）',
        what: '加薪，大概吧',
        when: '尽快',
        condition: '看情况',
        proof: 'verbal',
        asksSignature: true,
      },
      'zh',
    );
    expect(result.flags.map((f) => f.id)).toEqual([
      'vague-date',
      'vague-condition',
      'soft-words',
      'verbal-only',
      'no-witness',
      'asks-signature',
    ]);
    expect(result.score).toBe(7);
    expect(result.rating).toBe('Hollow');
    expect(result.email.subject).toBe('签字前确认：我们谈过的内容');
    expect(result.email.body).toContain('Sam Lee，您好：');
    expect(result.email.body).toContain('- 内容：加薪，大概吧');
    expect(result.email.body).toContain('书面确认');
    expect(result.email.body).toContain('在我签任何文件之前');
    for (const flag of result.flags) {
      expect(flag.title + flag.advice, flag.id).toMatch(/[\u4e00-\u9fff]/);
      expect(flag.title + flag.advice, flag.id).not.toMatch(/[A-Za-z]/);
    }
  });

  it('tells concrete Chinese dates from vague ones', () => {
    const concrete = ['3月15日', '十二月', '15号', '三十一号', '周五', '下周三', '星期天', '礼拜一', '今天', '今晚'];
    for (const when of [...concrete, '明天', '明早', '明晚', '后天', '第四季度', 'Q4', '2027/3/1', '12月底']) {
      expect(isConcreteDate(when, 'zh'), when).toBe(true);
    }
    const vague = ['下个月', '下季度', '年底', '过段时间', '以后', '到时候', '尽快', '等忙完', '明年', '3个月后'];
    for (const when of [...vague, '过两天', '周末']) {
      expect(isConcreteDate(when, 'zh'), when).toBe(false);
    }
  });
});
