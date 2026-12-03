import { describe, expect, it } from 'vitest';
import { checkMessage } from '../src/checker/check';
import type { Risk, SignalId } from '../src/checker/types';
import type { Lang } from '../src/lang';

interface Example {
  readonly name: string;
  readonly text: string;
  readonly signals: readonly SignalId[];
  readonly risk: Risk;
}

const EN: readonly Example[] = [
  {
    name: 'a dentist reminder',
    text: 'Hi Sam, this is a reminder of your dental cleaning with Dr. Lee on Tue Dec 9 at 2:30 PM. Reply YES to confirm or call 555-0134 to reschedule.',
    signals: [],
    risk: 'low',
  },
  {
    name: "a friend's dinner plan",
    text: 'Hey! Are we still on for dinner Friday at 7? I booked the Thai place on Main St. Let me know if you want to bring Jess.',
    signals: [],
    risk: 'low',
  },
  {
    name: 'a work note with a normal link',
    text: 'Meeting moved to 3pm, room 4B. Slides are at https://docs.example.com/q4 and the notes are in the usual folder.',
    signals: [],
    risk: 'low',
  },
  {
    name: 'a toll text with a link',
    text: 'E-ZPass: You have an unpaid toll balance of $6.99. Pay within 24 hours to avoid a $50 late fee: https://ezpass-tollpay.top/pay',
    signals: ['impostor', 'urgency', 'link'],
    risk: 'high',
  },
  {
    name: 'a task-scam job text',
    text: "Hi, I'm Emily, a recruiter. We came across your resume. Remote part-time job, 60-90 minutes a day, earn $300-$800 per day rating apps from home. Reply YES if interested.",
    signals: ['jobText', 'taskRating', 'replyYes'],
    risk: 'high',
  },
  {
    name: 'a pig-butchering investment pitch',
    text: "Good morning my dear. My aunt is an analyst and she showed me a crypto trading platform with guaranteed 3% daily returns. I can teach you, but let's move to WhatsApp, this app is not safe.",
    signals: ['tooFastLove', 'investTip', 'crypto', 'guaranteed', 'moveApp'],
    risk: 'high',
  },
  {
    name: 'a bank alert asking to move money',
    text: 'Wells Fargo Fraud Dept: your account has been compromised. To protect your savings, transfer your funds to a safe account today. Do not tell anyone at the branch.',
    signals: ['impostor', 'moveMoney', 'secrecy'],
    risk: 'high',
  },
  {
    name: 'a gold courier',
    text: 'This is Agent Miller with the FTC. Your Social Security number was used in a crime. Withdraw your savings, buy gold bars and hand them to our courier tonight. Keep this confidential.',
    signals: ['impostor', 'goldCourier', 'secrecy'],
    risk: 'high',
  },
  {
    name: 'a crypto ATM QR code',
    text: 'Your Amazon account is locked due to suspicious purchases. To get your refund, deposit cash at a Bitcoin ATM and scan the QR code I send you. Act now.',
    signals: ['impostor', 'crypto', 'cryptoAtm', 'urgency'],
    risk: 'high',
  },
  {
    name: 'a tax before withdrawing',
    text: 'Congratulations, your profit is $186,000. Before you can withdraw, you must pay a 20% personal income tax.',
    signals: ['payToWithdraw'],
    risk: 'high',
  },
  {
    name: 'a wrong-number opener alone',
    text: 'Hi, is this Jessica? This is Linda, we met at the wine tasting last week.',
    signals: ['wrongNumber'],
    risk: 'medium',
  },
  {
    name: 'a parcel text with a short link',
    text: 'Your USPS package is on hold due to an incomplete address. Update it here: bit.ly/3xYz9q',
    signals: ['impostor', 'link'],
    risk: 'high',
  },
  {
    name: 'an IRS impostor asking for gift cards',
    text: 'IRS: You owe $2,340 in back taxes. A warrant for your arrest will be issued. Call 202-555-0188 immediately and pay with Google Play gift cards.',
    signals: ['impostor', 'urgency', 'giftCard'],
    risk: 'high',
  },
  {
    name: 'a task scam asking to top up',
    text: 'You got a lucky combo order! Deposit $500 to unlock the next tasks and your commission.',
    signals: ['payToWork'],
    risk: 'high',
  },
];

const ZH: readonly Example[] = [
  {
    name: '牙医提醒',
    text: '王女士您好，提醒您12月9日下午2:30在李医生诊所洗牙，回复1确认，如需改期请致电。',
    signals: [],
    risk: 'low',
  },
  {
    name: '朋友约饭',
    text: '周五晚上7点还去吃火锅吗？我订了老地方，我马上到你楼下。',
    signals: [],
    risk: 'low',
  },
  {
    name: '快递柜取件',
    text: '快递已放在小区门口的快递柜，取件码 4821，请今天取走。',
    signals: [],
    risk: 'low',
  },
  {
    name: '过路费短信带链接',
    text: 'E-ZPass提醒：您有一笔$6.99的过路费未缴，请在24小时内通过 https://ezpass-toll.top/pay 支付，逾期罚款$50。',
    signals: ['impostor', 'urgency', 'link'],
    risk: 'high',
  },
  {
    name: '刷单兼职',
    text: '你好，看到你的简历。我们招聘线上兼职，在家给商品点赞评价就能赚佣金，日结300-800美元，感兴趣请回复"是"。',
    signals: ['jobText', 'taskRating', 'replyYes'],
    risk: 'high',
  },
  {
    name: '杀猪盘投资',
    text: '早安，我阿姨是分析师，她带我在一个虚拟币交易平台投资，每天收益3%，稳赚不赔。这个软件不安全，我们换到WhatsApp聊吧。',
    signals: ['investTip', 'crypto', 'guaranteed', 'moveApp'],
    risk: 'high',
  },
  {
    name: '银行要求转安全账户',
    text: '我是银行风控部，您的账户涉嫌洗钱已被冻结，请立即把资金转入安全账户，不要告诉家人和银行柜员。',
    signals: ['impostor', 'urgency', 'moveMoney', 'secrecy'],
    risk: 'high',
  },
  {
    name: '金条交给专人',
    text: '我是FBI探员，您的社会安全号码被用于犯罪。请把存款换成金条，今晚会有专人上门取走，此事务必保密。',
    signals: ['impostor', 'goldCourier', 'secrecy'],
    risk: 'high',
  },
  {
    name: '比特币ATM二维码',
    text: '您的亚马逊账户异常，为了退款，请到比特币ATM存入现金并扫描我发给你的二维码，马上操作。',
    signals: ['impostor', 'crypto', 'cryptoAtm', 'urgency'],
    risk: 'high',
  },
  {
    name: '交税才能提现',
    text: '恭喜您盈利18.6万美元。提现前需要先缴纳20%的个人所得税，缴纳后才能到账。',
    signals: ['payToWithdraw'],
    risk: 'high',
  },
  {
    name: '发错人开场',
    text: '不好意思，我好像加错人了，你是张姐吗？',
    signals: ['wrongNumber'],
    risk: 'medium',
  },
  {
    name: '冒充老板要礼品卡',
    text: '我是你们王总，在开会不方便接电话。帮我买5张苹果礼品卡，把卡背面的密码拍照发我。',
    signals: ['giftCard'],
    risk: 'high',
  },
  {
    name: '感情来得太快又不视频',
    text: '我们一定是有缘分，我从来没有过这样的感觉。摄像头坏了，等修好再视频。',
    signals: ['tooFastLove', 'noVideo'],
    risk: 'high',
  },
];

const sorted = (ids: readonly SignalId[]): SignalId[] => [...ids].sort();

const runExamples = (lang: Lang, examples: readonly Example[]): void => {
  for (const example of examples) {
    it(`reads ${example.name} as ${example.risk}`, () => {
      const result = checkMessage(example.text, lang);
      expect(sorted(result.signals.map((signal) => signal.id))).toEqual(sorted(example.signals));
      expect(result.risk).toBe(example.risk);
      for (const signal of result.signals) expect(example.text).toContain(signal.quote);
    });
  }
};

describe('Check a message, English examples (R7)', () => runExamples('en', EN));
describe('Check a message, Chinese examples (R7)', () => runExamples('zh', ZH));

describe('Check a message, output (R7)', () => {
  it('lists signals in the order they appear and quotes the matched words', () => {
    const result = checkMessage('URGENT: buy gift cards and send me the codes on the back.', 'en');
    expect(result.signals.map((signal) => [signal.id, signal.quote])).toEqual([
      ['urgency', 'URGENT:'],
      ['giftCard', 'gift cards and send me the codes on the back'],
    ]);
  });

  it('matches English without regard to case', () => {
    const lower = checkMessage('move the money to a safe account', 'en');
    const upper = checkMessage('MOVE THE MONEY TO A SAFE ACCOUNT', 'en');
    expect(upper.signals.map((signal) => signal.id)).toEqual(lower.signals.map((signal) => signal.id));
    expect(upper.signals[0]?.quote).toBe('SAFE ACCOUNT');
  });

  it('writes titles, reasons and advice in the chosen language', () => {
    const text = 'Buy gold bars and hand them to our courier.';
    const en = checkMessage(text, 'en');
    const zh = checkMessage(text, 'zh');
    expect(en.signals.map((signal) => signal.id)).toEqual(zh.signals.map((signal) => signal.id));
    expect(zh.signals[0]?.title).toMatch(/[\u4e00-\u9fff]/);
    expect(en.signals[0]?.title).not.toMatch(/[\u4e00-\u9fff]/);
    expect(en.advice.join(' ')).toContain('ReportFraud.ftc.gov');
    expect(en.advice.join(' ')).toContain('7726');
    expect(zh.advice.join(' ')).toContain('ic3.gov');
  });

  it('flags lookalike and short links but not official ones', () => {
    const flagged = (text: string): boolean => checkMessage(text, 'en').signals.some((signal) => signal.id === 'link');
    expect(flagged('Sign in at https://paypa1.com/login')).toBe(true);
    expect(flagged('Track it at usps.com-track.info/abc')).toBe(true);
    expect(flagged('See tinyurl.com/abc123')).toBe(true);
    expect(flagged('Open http://192.168.4.20/verify')).toBe(true);
    expect(flagged('Track it at https://tools.usps.com/go/TrackConfirmAction')).toBe(false);
    expect(flagged('Pay at https://www.ezpassnj.com')).toBe(false);
    expect(flagged('File at https://www.irs.gov/payments')).toBe(false);
  });

  it('keeps ordinary messages low', () => {
    const ordinary = [
      'Your Chase card ending 4421 was used for $42.10 at TARGET. Not you? Call the number on the back of your card.',
      'Can you pick up a gift card for grandma on the way? Her birthday is Sunday.',
      'Good night my love, sleep well',
      'Is this okay for the party? I got the blue balloons.',
      'Reminder: your prescription is ready for pickup. Reply STOP to opt out.',
      'Your verification code is 482913. Do not share this code with anyone.',
      'Flash sale: 20% off everything, ends tonight!',
      'The meeting is urgent, please join the call now.',
      'Your FedEx package was delivered at 2:14 PM. https://www.fedex.com/en-us/tracking.html',
      'My camera is broken so I will send the photos tomorrow.',
      '您的验证码是482913，请勿泄露给他人。',
      '亲爱的，下班顺路买点菜。',
      '尽快回复我一下周末去不去爬山。',
      '这家店限时打八折，要不要去看看？',
      '我在家工作，有事打我电话。',
      '我马上回来处理这个文件。',
      '扫码付款就行，二维码在收银台。',
      '这份合同要签保密协议。',
    ];
    for (const text of ordinary) expect([text, checkMessage(text, 'en').risk]).toEqual([text, 'low']);
  });

  it('does not count an appointment confirmation as a one-word-reply request', () => {
    expect(checkMessage('Reply YES to confirm your appointment.', 'en').signals).toEqual([]);
    expect(checkMessage('Reply INTERESTED to learn more about this role.', 'en').signals.map((s) => s.id)).toEqual(['replyYes']);
  });
});
