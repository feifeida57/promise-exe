/** "Check a message": paste a text you received and see which scam signals it shows (offline, nothing stored). */

export type SignalId =
  | 'wrongNumber'
  | 'moveApp'
  | 'tooFastLove'
  | 'noVideo'
  | 'investTip'
  | 'guaranteed'
  | 'crypto'
  | 'payToWithdraw'
  | 'urgency'
  | 'secrecy'
  | 'jobText'
  | 'payToWork'
  | 'taskRating'
  | 'impostor'
  | 'moveMoney'
  | 'giftCard'
  | 'cryptoAtm'
  | 'goldCourier'
  | 'replyYes'
  | 'link';

export type Risk = 'low' | 'medium' | 'high';

export interface Signal {
  readonly id: SignalId;
  /** Short name in the chosen language. */
  readonly title: string;
  /** Why it matters, one sentence. */
  readonly why: string;
  /** The words in the message that matched. */
  readonly quote: string;
  readonly weight: number;
}

export interface CheckResult {
  readonly signals: readonly Signal[];
  readonly score: number;
  readonly risk: Risk;
  /** What to do next, in the chosen language. */
  readonly advice: readonly string[];
}
