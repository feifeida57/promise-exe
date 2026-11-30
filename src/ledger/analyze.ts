/**
 * Your Ledger: break one real promise into clauses and flag the risks (R8).
 * Pure and local. Nothing here stores or sends anything (R8.4).
 */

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

const FLAGS: Readonly<Record<FlagId, Omit<Flag, 'id'>>> = {
  'no-date': {
    title: 'No date',
    advice: 'Without a date, "later" can last forever. Ask for a day or a month.',
    weight: 1,
  },
  'vague-date': {
    title: 'Vague date',
    advice: 'Words like "soon" or "next year" keep moving. Ask for a day or a month.',
    weight: 1,
  },
  'vague-condition': {
    title: 'Vague condition',
    advice: 'Nobody can meet a condition nobody can measure. Ask what exactly has to happen.',
    weight: 1,
  },
  'soft-words': {
    title: 'Soft words',
    advice: '"Basically", "probably" and "should" leave room to back out. Ask for a plain yes.',
    weight: 1,
  },
  'verbal-only': {
    title: 'Spoken only',
    advice: 'Spoken promises are easy to forget or deny. Send a short email that repeats it.',
    weight: 1,
  },
  'no-witness': {
    title: 'No witness',
    advice: 'Nobody else heard it. A written follow-up is your only record.',
    weight: 1,
  },
  'asks-signature': {
    title: 'Asks you to sign',
    advice: 'Get the full document first and take time to read it. Look for clauses about your voice, likeness, work data, ideas or future jobs.',
    weight: 2,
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
export function isConcreteDate(when: string): boolean {
  return DIGIT.test(when) || MONTH.test(when) || WEEKDAY.test(when) || NEAR_DAY.test(when);
}

export function ratingFor(score: number): Rating {
  if (score <= 0) return 'Solid';
  return score <= 2 ? 'Shaky' : 'Hollow';
}

const PROOF_TEXT: Readonly<Record<Proof, string>> = {
  writing: 'In writing',
  chat: 'In a chat message',
  verbal: 'Spoken only',
};

export function analyze(input: PromiseInput): Analysis {
  const what = input.what.trim();
  const when = input.when.trim();
  const condition = input.condition.trim();

  const ids: FlagId[] = [];
  if (when === '') ids.push('no-date');
  else if (!isConcreteDate(when)) ids.push('vague-date');
  if (condition !== '' && VAGUE_CONDITION.test(condition)) ids.push('vague-condition');
  if (SOFT_WORDS.test(what)) ids.push('soft-words');
  if (input.proof === 'verbal') {
    ids.push('verbal-only');
    if (!input.witness) ids.push('no-witness');
  }
  if (input.asksSignature) ids.push('asks-signature');

  const has = (id: FlagId): boolean => ids.includes(id);
  const flags = ids.map((id): Flag => ({ id, ...FLAGS[id] }));
  const score = flags.reduce((sum, flag) => sum + flag.weight, 0);
  const heard = input.proof === 'verbal' ? (input.witness ? ', someone else heard it' : ', nobody else heard it') : '';

  const cards: ClauseCard[] = [
    { kind: 'reward', text: what || 'Nothing specific yet', ok: what !== '' && !has('soft-words') },
    { kind: 'timeline', text: when || 'No date given', ok: !has('no-date') && !has('vague-date') },
    { kind: 'condition', text: condition || 'No condition stated', ok: !has('vague-condition') },
    { kind: 'proof', text: PROOF_TEXT[input.proof] + heard, ok: input.proof !== 'verbal' },
  ];

  return { cards, flags, score, rating: ratingFor(score), email: draftEmail(input.who, what, when, condition, has) };
}

function draftEmail(
  who: string,
  what: string,
  when: string,
  condition: string,
  has: (id: FlagId) => boolean,
): Analysis['email'] {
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
