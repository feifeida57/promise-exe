/**
 * Your Ledger: break one real promise into clauses and flag the risks (R8).
 * Pure and local. Nothing here stores or sends anything (R8.4).
 * Reads and writes English or Simplified Chinese (R11.5); flags, weights and scoring are the same in both.
 */

import type { Lang } from '../lang';

export type Proof = 'writing' | 'chat' | 'verbal';

export interface PromiseInput {
  readonly who: string;
  readonly what: string;
  readonly when: string;
  readonly condition: string;
  readonly proof: Proof;
  readonly witness: boolean;
  readonly asksSignature: boolean;
}

export type FlagId =
  | 'no-date'
  | 'vague-date'
  | 'vague-condition'
  | 'soft-words'
  | 'verbal-only'
  | 'no-witness'
  | 'asks-signature';

export interface Flag {
  readonly id: FlagId;
  readonly title: string;
  readonly advice: string;
  readonly weight: number;
}

/** Rating ids are the same in every language; the UI translates the label. */
export type Rating = 'Solid' | 'Shaky' | 'Hollow';
export type CardKind = 'reward' | 'timeline' | 'condition' | 'proof';

export interface ClauseCard {
  readonly kind: CardKind;
  readonly text: string;
  readonly ok: boolean;
}

export interface Analysis {
  readonly cards: readonly ClauseCard[];
  readonly flags: readonly Flag[];
  readonly score: number;
  readonly rating: Rating;
  readonly email: { readonly subject: string; readonly body: string };
}

export const EMPTY_INPUT: PromiseInput = {
  who: '',
  what: '',
  when: '',
  condition: '',
  proof: 'verbal',
  witness: false,
  asksSignature: false,
};

/** R8.5: promise P1 from the game, as Ellis Crane said it in the March 1:1. */
export const EXAMPLE_INPUT: PromiseInput = {
  who: 'Ellis Crane, my director',
  what: 'The Senior title. He said HR already signed off.',
  when: 'Q4',
  condition: 'Ship Atlas by Sept 30',
  proof: 'verbal',
  witness: false,
  asksSignature: false,
};

const EXAMPLE_INPUT_ZH: PromiseInput = {
  who: 'Ellis Crane，我的总监',
  what: '高级工程师头衔。他说HR已经批了。',
  when: '第四季度',
  condition: '9月30日前上线Atlas',
  proof: 'verbal',
  witness: false,
  asksSignature: false,
};

/** R8.5 in the chosen language. Both examples rate the same. */
export function exampleInput(lang: Lang): PromiseInput {
  return lang === 'zh' ? EXAMPLE_INPUT_ZH : EXAMPLE_INPUT;
}

const WEIGHT: Readonly<Record<FlagId, number>> = {
  'no-date': 1,
  'vague-date': 1,
  'vague-condition': 1,
  'soft-words': 1,
  'verbal-only': 1,
  'no-witness': 1,
  'asks-signature': 2,
};

type FlagText = Readonly<Record<FlagId, { readonly title: string; readonly advice: string }>>;

const FLAGS_EN: FlagText = {
  'no-date': {
    title: 'No date',
    advice: 'Without a date, "later" can last forever. Ask for a day or a month.',
  },
  'vague-date': {
    title: 'Vague date',
    advice: 'Words like "soon" or "next year" keep moving. Ask for a day or a month.',
  },
  'vague-condition': {
    title: 'Vague condition',
    advice: 'Nobody can meet a condition nobody can measure. Ask what exactly has to happen.',
  },
  'soft-words': {
    title: 'Soft words',
    advice: '"Basically", "probably" and "should" leave room to back out. Ask for a plain yes.',
  },
  'verbal-only': {
    title: 'Spoken only',
    advice: 'Spoken promises are easy to forget or deny. Send a short email that repeats it.',
  },
  'no-witness': {
    title: 'No witness',
    advice: 'Nobody else heard it. A written follow-up is your only record.',
  },
  'asks-signature': {
    title: 'Asks you to sign',
    advice: 'Get the full document first and take time to read it. Look for clauses about your voice, likeness, work data, ideas or future jobs.',
  },
};

const FLAGS_ZH: FlagText = {
  'no-date': {
    title: '没有日期',
    advice: '没定日期，“以后”可以拖到永远。请对方给个具体日子或月份。',
  },
  'vague-date': {
    title: '日期模糊',
    advice: '“年底”“下个月”这种说法会一直往后挪。问清是哪天或哪个月。',
  },
  'vague-condition': {
    title: '条件模糊',
    advice: '没法衡量的条件，谁也达不到。问清到底要做到什么。',
  },
  'soft-words': {
    title: '话没说死',
    advice: '“尽量”“争取”“应该”都给自己留了退路。要一句明确的答复。',
  },
  'verbal-only': {
    title: '只是口头说的',
    advice: '口头承诺容易忘，也容易不认。发封邮件把原话复述一遍。',
  },
  'no-witness': {
    title: '没有旁人在场',
    advice: '没有别人听到。书面跟进是你唯一的记录。',
  },
  'asks-signature': {
    title: '要你签字',
    advice: '先拿到完整文件，留足时间细看。留意涉及你的声音、肖像、工作数据、想法或今后工作的条款。',
  },
};

const DIGIT = /\d/;
const MONTH =
  /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\b/i;
const WEEKDAY = /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;
const NEAR_DAY = /\b(today|tonight|tomorrow)\b/i;
const VAGUE_CONDITION =
  /\b(go(es)? (well|right|to plan)|keep (it|this|that) up|work(ing)? hard(er)?|prove (yourself|you can)|step up|numbers (work|look|allow)|budget (allows|permitting|permits)|if (the )?business|depend(s|ing)? on|we[’']?ll see|see how (it|things) go(es)?|team player|commitment|when the time is right|if possible|hopefully|as long as you)\b/i;
const SOFT_WORDS =
  /\b(basically|probably|likely|maybe|perhaps|hopefully|should|might|could|i think|i[’']?m sure|i[’']?ll try|try to|see what i can do|working on it|in the (pipeline|works)|on track|on the table|pretty much|more or less|plan(ning)? to|aim(ing)? to|looking into|kind of|sort of|in principle|ideally|eventually)\b/i;

/** A "when" counts as concrete if it names a number, a month, a weekday, or today, tonight or tomorrow. */
function isConcreteDateEn(when: string): boolean {
  return DIGIT.test(when) || MONTH.test(when) || WEEKDAY.test(when) || NEAR_DAY.test(when);
}

/**
 * Chinese: a number (Arabic or Chinese numerals) right before 月, 日 or 号 ("3月15日", "十二月", "15号"),
 * a numbered quarter ("第四季度", "Q4"), a slash or dash date ("2027/3/1"), a weekday (周一, 星期天, 礼拜五),
 * or 今天, 今晚, 明天, 明早, 明晚, 后天. Relative windows such as 下个月, 3个月后, 年底 and 过段时间 stay vague,
 * like "next month" in English.
 */
const ZH_DAY = /[0-9０-９零〇一二三四五六七八九十两]\s*[月日号]/;
const ZH_QUARTER = /[1-4一二三四]\s*季度|[Qq][1-4]/;
const ZH_NUMERIC_DATE = /\d{1,4}[/-]\d{1,2}/;
const ZH_WEEKDAY = /(周|星期|礼拜)[一二三四五六日天]/;
const ZH_NEAR_DAY = /今天|今晚|今日|明天|明早|明晚|明日|后天/;

function isConcreteDateZh(when: string): boolean {
  return [ZH_DAY, ZH_QUARTER, ZH_NUMERIC_DATE, ZH_WEEKDAY, ZH_NEAR_DAY].some((pattern) => pattern.test(when));
}

/** Conditions nobody can measure, including the usual 画饼 lines. Matched as plain substrings. */
export const ZH_VAGUE_CONDITIONS: readonly string[] = [
  '看情况',
  '视情况',
  '看表现',
  '表现好',
  '业绩好',
  '做得好',
  '做好',
  '干好',
  '好好干',
  '努力',
  '证明自己',
  '达标',
  '保持住',
  '顺利',
  '数据好看',
  '公司效益',
  '效益好',
  '预算允许',
  '等融资',
  '上市后',
  '有机会',
  '合适的时候',
  '到时候再说',
  '再看',
  '取决于',
  '只要你',
  '团队精神',
  '原则上',
  '尽可能',
  '领导批',
];

/** Words in "what" that leave room to back out. Matched as plain substrings. */
export const ZH_SOFT_WORDS: readonly string[] = [
  '尽量',
  '争取',
  '应该',
  '可能',
  '大概',
  '也许',
  '或许',
  '估计',
  '差不多',
  '基本上',
  '我觉得',
  '考虑',
  '研究一下',
  '看看',
  '试试',
  '想办法',
  '打算',
  '计划',
  '在推',
  '走流程',
  '有希望',
  '问题不大',
  '原则上',
  '迟早',
  '包在我身上',
  '不会亏待你',
];

const anyOf = (words: readonly string[]): RegExp => new RegExp(words.join('|'));

/** Every word in a language that analyze() reads or writes. */
interface Words {
  readonly flags: FlagText;
  readonly isConcreteDate: (when: string) => boolean;
  readonly vagueCondition: RegExp;
  readonly softWords: RegExp;
  readonly proof: Readonly<Record<Proof, string>>;
  readonly heard: { readonly yes: string; readonly no: string };
  readonly missing: { readonly what: string; readonly when: string; readonly condition: string };
  readonly draftEmail: (who: string, what: string, when: string, condition: string, has: Has) => Analysis['email'];
}

type Has = (id: FlagId) => boolean;

export function isConcreteDate(when: string, lang: Lang = 'en'): boolean {
  return WORDS[lang].isConcreteDate(when);
}

export function ratingFor(score: number): Rating {
  if (score <= 0) return 'Solid';
  return score <= 2 ? 'Shaky' : 'Hollow';
}

export function analyze(input: PromiseInput, lang: Lang = 'en'): Analysis {
  const words = WORDS[lang];
  const what = input.what.trim();
  const when = input.when.trim();
  const condition = input.condition.trim();

  const ids: FlagId[] = [];
  if (when === '') ids.push('no-date');
  else if (!words.isConcreteDate(when)) ids.push('vague-date');
  if (condition !== '' && words.vagueCondition.test(condition)) ids.push('vague-condition');
  if (words.softWords.test(what)) ids.push('soft-words');
  if (input.proof === 'verbal') {
    ids.push('verbal-only');
    if (!input.witness) ids.push('no-witness');
  }
  if (input.asksSignature) ids.push('asks-signature');

  const has: Has = (id) => ids.includes(id);
  const flags = ids.map((id): Flag => ({ id, ...words.flags[id], weight: WEIGHT[id] }));
  const score = flags.reduce((sum, flag) => sum + flag.weight, 0);
  const heard = input.proof === 'verbal' ? (input.witness ? words.heard.yes : words.heard.no) : '';

  const cards: ClauseCard[] = [
    { kind: 'reward', text: what || words.missing.what, ok: what !== '' && !has('soft-words') },
    { kind: 'timeline', text: when || words.missing.when, ok: !has('no-date') && !has('vague-date') },
    { kind: 'condition', text: condition || words.missing.condition, ok: !has('vague-condition') },
    { kind: 'proof', text: words.proof[input.proof] + heard, ok: input.proof !== 'verbal' },
  ];

  return { cards, flags, score, rating: ratingFor(score), email: words.draftEmail(input.who, what, when, condition, has) };
}

function draftEmailEn(who: string, what: string, when: string, condition: string, has: Has): Analysis['email'] {
  const name = (who.split(/[,(]/)[0] ?? '').trim();
  const lines = [
    name ? `Hi ${name},` : 'Hi,',
    '',
    'Thanks for talking with me. I want to make sure I understood you correctly.',
    '',
    'As I understand it:',
    `- What: ${what || '[what was promised]'}`,
    `- When: ${when || 'we did not set a date'}`,
    `- Condition: ${condition || 'none was mentioned'}`,
    '',
    'Could you confirm this in writing, or correct anything I got wrong?',
  ];
  if (has('no-date') || has('vague-date')) lines.push('Could we also agree on a specific date?');
  if (has('vague-condition')) lines.push('Could you say exactly what needs to happen, and how we will measure it?');
  if (has('asks-signature')) {
    lines.push(
      'Before I sign anything, please send me the full document. I would like a few days to read it, including any clauses about my voice, likeness or work data.',
    );
  }
  lines.push('', 'Thank you,', '[Your name]');
  return {
    subject: has('asks-signature') ? 'Before I sign: confirming what we discussed' : 'Confirming what we discussed',
    body: lines.join('\n'),
  };
}

function draftEmailZh(who: string, what: string, when: string, condition: string, has: Has): Analysis['email'] {
  const name = (who.split(/[,，、(（]/)[0] ?? '').trim();
  const lines = [
    name ? `${name}，您好：` : '您好：',
    '',
    '谢谢您抽时间和我聊。我想确认一下自己没有理解错。',
    '',
    '我的理解是：',
    `- 内容：${what || '[承诺的内容]'}`,
    `- 时间：${when || '我们没有定日期'}`,
    `- 条件：${condition || '没有提到条件'}`,
    '',
    '能否请您回封邮件书面确认？如果我哪里理解错了，也请指正。',
  ];
  if (has('no-date') || has('vague-date')) lines.push('另外，我们能定一个具体日期吗？');
  if (has('vague-condition')) lines.push('能否说清楚具体要做到什么，以及怎么衡量？');
  if (has('asks-signature')) {
    lines.push('在我签任何文件之前，请先把完整文件发给我。我想留几天时间细看，包括涉及我的声音、肖像或工作数据的条款。');
  }
  lines.push('', '谢谢！', '[你的名字]');
  return {
    subject: has('asks-signature') ? '签字前确认：我们谈过的内容' : '确认我们谈过的内容',
    body: lines.join('\n'),
  };
}

const WORDS: Readonly<Record<Lang, Words>> = {
  en: {
    flags: FLAGS_EN,
    isConcreteDate: isConcreteDateEn,
    vagueCondition: VAGUE_CONDITION,
    softWords: SOFT_WORDS,
    proof: { writing: 'In writing', chat: 'In a chat message', verbal: 'Spoken only' },
    heard: { yes: ', someone else heard it', no: ', nobody else heard it' },
    missing: { what: 'Nothing specific yet', when: 'No date given', condition: 'No condition stated' },
    draftEmail: draftEmailEn,
  },
  zh: {
    flags: FLAGS_ZH,
    isConcreteDate: isConcreteDateZh,
    vagueCondition: anyOf(ZH_VAGUE_CONDITIONS),
    softWords: anyOf(ZH_SOFT_WORDS),
    proof: { writing: '书面（邮件或文件）', chat: '聊天消息里说的', verbal: '只是口头说的' },
    heard: { yes: '，有别人听到', no: '，没有别人听到' },
    missing: { what: '还没说具体给什么', when: '没给日期', condition: '没提条件' },
    draftEmail: draftEmailZh,
  },
};
