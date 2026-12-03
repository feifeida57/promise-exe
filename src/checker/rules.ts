/**
 * Scam signal rules for "Check a message" (R7). Offline and rule-based; every pattern is a plain,
 * non-global RegExp so matching keeps no state between calls.
 *
 * Patterns for both languages run on every message (a Chinese reader may paste an English text);
 * only the title, the reason and the advice follow the chosen language.
 *
 * Weights: 1 = common in ordinary texts too, 2 = a typical scam move, 3 = a payment demand that a
 * real bank, employer or agency never makes. Sources: FTC consumer alerts (job texts, April 2026;
 * gift cards; government impostors), FBI IC3 PSAs (gold couriers, crypto ATMs, phantom hacker).
 */
import type { Lang } from '../lang';
import type { Risk, SignalId } from './types';

export interface Hit {
  readonly index: number;
  readonly quote: string;
}

export interface Rule {
  readonly id: SignalId;
  readonly weight: 1 | 2 | 3;
  readonly title: Readonly<Record<Lang, string>>;
  readonly why: Readonly<Record<Lang, string>>;
  readonly find: (text: string) => Hit | null;
}

/** The earliest non-empty match of any pattern. */
const firstOf =
  (patterns: readonly RegExp[]) =>
  (text: string): Hit | null => {
    let best: Hit | null = null;
    for (const pattern of patterns) {
      const match = pattern.exec(text);
      if (match !== null && match[0] !== '' && (best === null || match.index < best.index)) {
        best = { index: match.index, quote: match[0] };
      }
    }
    return best;
  };

// ---------------------------------------------------------------------------------------------
// Links

const URL_RE =
  /(https?:\/\/)?((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}|\d{1,3}(?:\.\d{1,3}){3})(?::\d+)?(?:\/[\w\-./?%&=#~+:@]*)?/gi;

const SHORTENERS: ReadonlySet<string> = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'v.gd', 'cutt.ly', 'rb.gy', 'ow.ly', 't.ly',
  'shorturl.at', 'tiny.cc', 's.id', 'rebrand.ly', 'buff.ly', 'qrco.de', 'shorturl.com',
]);

/** Cheap top-level domains that smishing sites favour. */
const RISKY_TLDS: ReadonlySet<string> = new Set([
  'top', 'xyz', 'icu', 'vip', 'click', 'buzz', 'cyou', 'sbs', 'bond', 'cfd', 'rest', 'lol', 'win',
  'live', 'shop', 'tk', 'ml', 'ga', 'cf', 'gq', 'monster', 'qpon', 'support', 'help',
]);

/** Names scammers copy into their domains, longest first. */
const BRANDS: readonly string[] = [
  'bankofamerica', 'wellsfargo', 'microsoft', 'coinbase', 'e-zpass', 'sunpass', 'fastrak', 'netflix',
  'icloud', 'amazon', 'paypal', 'ezpass', 'cashapp', 'chase', 'apple', 'fedex', 'venmo', 'zelle',
  'txtag', 'usps',
];

/**
 * Registrable domains that really belong to those names.
 * shortcut: a short list (no public-suffix list, no every-state toll site); a real toll domain not
 * listed here reads as a lookalike. Add domains when players report one.
 */
const OFFICIAL: ReadonlySet<string> = new Set([
  'bankofamerica.com', 'wellsfargo.com', 'microsoft.com', 'coinbase.com', 'sunpass.com',
  'bayareafastrak.org', 'netflix.com', 'icloud.com', 'amazon.com', 'paypal.com', 'cash.app',
  'chase.com', 'apple.com', 'fedex.com', 'venmo.com', 'zellepay.com', 'txtag.org', 'usps.com',
  'e-zpassny.com', 'ezpassnj.com', 'ezpassva.com', 'ezpassmd.com', 'ezpassde.com', 'ezpassoh.com',
]);

/** Words that turn a hyphenated domain into a payment or login trap. */
const SENSITIVE = ['toll', 'pay', 'secure', 'verify', 'login', 'account', 'refund', 'deliver', 'track', 'support', 'billing', 'update', 'wallet', 'claim'];

const brandIn = (label: string): string | undefined =>
  BRANDS.find((brand) => label.split('-').some((token) => token === brand || (brand.length >= 5 && token.includes(brand))));

/** Digits and letter pairs that pass for letters: paypa1, amaz0n, rnicrosoft. */
const unswap = (host: string): string =>
  host.replace(/0/g, 'o').replace(/1/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/rn/g, 'm').replace(/vv/g, 'w');

/** True when a host is a short link, a cheap domain, a raw IP or a lookalike of a known name. */
const suspiciousHost = (host: string, hasScheme: boolean): boolean => {
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return hasScheme;
  const labels = host.split('.');
  const tld = labels[labels.length - 1] ?? '';
  // shortcut: the last two labels stand for the registrable domain (wrong for co.uk); fine for US texts.
  const registrable = labels.slice(-2).join('.');
  const name = labels[labels.length - 2] ?? '';
  if (tld === 'gov' || tld === 'mil') return false;
  if (SHORTENERS.has(host) || SHORTENERS.has(registrable)) return true;
  if (RISKY_TLDS.has(tld)) return true;
  if (host.includes('xn--')) return true;
  if (labels.some((label) => brandIn(label) !== undefined) && !OFFICIAL.has(registrable)) return true;
  const swapped = unswap(host);
  if (BRANDS.some((brand) => brand.length >= 5 && swapped.includes(brand) && !host.includes(brand))) return true;
  return name.includes('-') && SENSITIVE.some((word) => name.includes(word));
};

const findLink = (text: string): Hit | null => {
  for (const match of text.matchAll(URL_RE)) {
    const host = (match[2] ?? '').toLowerCase();
    if (host !== '' && match[0] !== '' && suspiciousHost(host, match[1] !== undefined)) {
      return { index: match.index, quote: match[0] };
    }
  }
  return null;
};

// ---------------------------------------------------------------------------------------------
// Rules, in the order ties are listed.

const NOT_A_NAME =
  'ok|okay|right|real|true|you|correct|it|fine|good|safe|legit|normal|free|new|yours|mine|serious|possible|allowed|working|done|bad|wrong|that|this|what|how|why|when|where|who|so|for|about|still|now|here|there|me|everything|all|available|open|spam|a|the|your|my|our|her|his|tomorrow|today|tonight|weekend|week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|necessary|enough|better|worse|important|urgent|yes|no|sure';

export const RULES: readonly Rule[] = [
  {
    id: 'wrongNumber',
    weight: 1,
    title: { en: 'Wrong-number opener', zh: '“发错人”开场' },
    why: {
      en: 'Scammers open with a text "meant for someone else" so a chat with a stranger feels like an accident.',
      zh: '骗子常用“发错人了”开场，让你和陌生人聊天显得像是偶然。',
    },
    find: firstOf([
      /\bwrong (?:number|person|contact)\b/i,
      new RegExp(`\\bis this (?!(?:${NOT_A_NAME})\\b)[a-z]+\\s*[?？]`, 'i'),
      /\bis this (?:mr|mrs|ms|miss|dr)\.? [a-z]+\s*[?？]/i,
      /(?:发|加|打|认)错(?:人|了|号|电话|消息|信息)/,
    ]),
  },
  {
    id: 'moveApp',
    weight: 1,
    title: { en: 'Asks to move to another app', zh: '要你换到别的聊天软件' },
    why: {
      en: 'Moving to WhatsApp, Telegram or Signal takes you off a service that can flag and block the scammer.',
      zh: '换到 WhatsApp、Telegram 等软件，是为了离开能识别和封禁骗子的平台。',
    },
    find: firstOf([
      /\b(?:add|text|message|chat|talk|contact|reach|find|call|move|switch|continue|join|follow)\b(?: (?:me|us|with me))?(?: (?:on|to|via|over|in|through|at))? (?:whatsapp|telegram|signal|viber|line app|kakao(?:talk)?)\b/i,
      /\b(?:whatsapp|telegram)\b[^.!?\n]{0,12}\b(?:id|number|handle|username)\b/i,
      /\b(?:another|a different|a more private|a safer|other) (?:app|platform|chat app|messaging app)\b/i,
      /\b(?:download|install|get) (?:the )?(?:whatsapp|telegram|signal)\b/i,
      /\b(?:t\.me|wa\.me|chat\.whatsapp\.com)\/[\w-]+/i,
      /(?:加|下载|用|换到?|转到?|去|来|上|联系)(?:我的?)?\s*(?:whatsapp|telegram|signal|电报|纸飞机|line)/i,
      /(?:换|转|去|到|下载|用)(?:一?个)?(?:别的|其他|另一个|另外的?|更安全的|更私密的|私密)(?:聊天)?(?:软件|app|应用|平台)/i,
      /换(?:一?个)(?:聊天)?(?:软件|app|应用)/i,
    ]),
  },
  {
    id: 'tooFastLove',
    weight: 2,
    title: { en: 'Affection that comes too fast', zh: '感情来得太快' },
    why: {
      en: 'Strong feelings from someone you have never met are how romance scams build trust before they ask for money.',
      zh: '没见过面就谈缘分、谈未来，是感情诈骗在开口要钱前建立信任的手法。',
    },
    find: firstOf([
      /\bsoul ?mates?\b/i,
      /\bfall(?:ing|en)? (?:in love )?(?:for|with) you\b/i,
      /\b(?:fate|destiny|god|the universe) (?:brought|sent|led) (?:us|you|me)\b/i,
      /\bmeant to be together\b/i,
      /\bnever (?:felt this way|met anyone like you)\b/i,
      /\b(?:good morning|good night|morning|night|hello|hi),? my (?:dear|darling|beloved|queen|king|angel)\b/i,
      /\bmy (?:darling|beloved|sweetheart)\b/i,
      /\bour future together\b/i,
      /缘分|命中注定|灵魂伴侣|上天(?:安排|让我们)/,
      /(?:爱上|喜欢上)了?你/,
      /我们的(?:未来|将来)/,
      /从(?:来)?没(?:有)?[^。！？\n]{0,6}(?:这种|这样)的?感觉/,
    ]),
  },
  {
    id: 'noVideo',
    weight: 2,
    title: { en: 'Excuse to avoid video', zh: '找借口不视频' },
    why: {
      en: 'A real person can show their face. A camera that is always broken often hides a fake identity.',
      zh: '真人可以露脸。每次都说摄像头坏了、不方便视频，往往是在掩饰假身份。',
    },
    find: firstOf([
      /\b(?:camera|webcam|front cam(?:era)?)\b[^.!?\n]{0,15}\b(?:broken|broke|not working|isn'?t working|doesn'?t work|cracked)\b[^.!?\n]{0,40}\b(?:video|call|facetime|see me|see each other)\b/i,
      /\b(?:video|call|facetime)\b[^.!?\n]{0,40}\b(?:camera|webcam)\b[^.!?\n]{0,15}\b(?:broken|broke|not working|isn'?t working|doesn'?t work|cracked)\b/i,
      /\b(?:can'?t|cannot|unable to|not allowed to|not able to)\s+(?:do |make |have |take |join )?(?:a )?(?:video(?: call| chat)?|facetime|face ?time)\b/i,
      /\b(?:shy|nervous) (?:on|about|in front of the) (?:camera|video)\b/i,
      /\bno (?:video|camera) (?:calls?|allowed)\b/i,
      /\b(?:connection|internet|signal|network) (?:is )?(?:too )?(?:bad|poor|weak) for (?:a )?video\b/i,
      /摄像头(?:坏了|坏掉|不好使|用不了|有问题)/,
      /(?:不方便|不能|没法|没办法|无法|不敢|不想)(?:开)?视频/,
      /视频(?:不了|打不开)/,
      /网(?:络|速)?(?:不好|太差|太卡)[^。！？\n]{0,6}视频/,
    ]),
  },
  {
    id: 'investTip',
    weight: 2,
    title: { en: 'Unsolicited investment tip', zh: '主动带你投资' },
    why: {
      en: 'A stranger or new online friend who offers to teach you trading is the core of "pig-butchering" investment scams.',
      zh: '陌生人或网友主动教你投资、带你赚钱，是“杀猪盘”的核心套路。',
    },
    find: firstOf([
      /\binvest(?:ment|ing)? (?:opportunity|opportunities|platform|plan|tips?|app|group|program)\b/i,
      /\b(?:uncle|aunt|auntie|mentor|cousin|teacher|professor|analyst)\b[^.!?\n]{0,40}\b(?:trad(?:e|es|ing)|invest\w*|insider|signals?|crypto|stocks?|profits?)\b/i,
      /\b(?:trading|crypto|forex) (?:platform|app|signals?|group|mentor|account)\b/i,
      /\binsider (?:tips?|info(?:rmation)?|news|knowledge)\b/i,
      /\b(?:teach|show|help|guide) you (?:how )?to (?:trade|invest|make money)\b/i,
      /\bmake money together\b|\bfinancial freedom\b/i,
      /投资(?:平台|项目|机会|计划|群|老师|导师|软件|app)/i,
      /带你(?:一起)?(?:赚钱|投资|理财|炒|做单|操作)/,
      /内幕(?:消息|信息)/,
      /(?:阿姨|姑姑|舅舅|叔叔|导师|老师|表哥|表姐|分析师)[^。！？\n]{0,15}(?:投资|炒币|炒股|交易|理财|做单)/,
      /交易平台|财务自由/,
      /跟着?(?:我|老师|导师)(?:一起)?(?:做单|操作|买入|投资)/,
    ]),
  },
  {
    id: 'guaranteed',
    weight: 2,
    title: { en: 'Guaranteed or daily returns', zh: '保证收益或每日收益' },
    why: {
      en: 'No real investment guarantees a profit or pays a fixed percent every day. That promise is the bait.',
      zh: '真实投资不会保证盈利，也不会每天固定收益。这种承诺就是诱饵。',
    },
    find: firstOf([
      /\bguarantee[sd]?\b[^.!?\n]{0,20}\b(?:returns?|profits?|income|earnings|gains?|payouts?|roi)\b/i,
      /\b(?:risk[- ]free|no[- ]risk|zero[- ]risk)\b[^.!?\n]{0,25}\b(?:invest\w*|returns?|profits?|income|trad\w*|money)\b/i,
      /\b(?:invest\w*|returns?|profits?|trad\w*)\b[^.!?\n]{0,25}\b(?:risk[- ]free|no risk|zero risk)\b/i,
      /\b(?:returns?|profits?|income|earnings)\b[^.!?\n]{0,30}\bguaranteed\b/i,
      /\b\d+(?:\.\d+)?\s?%\s*(?:daily|a day|per day|every day|each day|weekly|a week|per week)\b/i,
      /\b(?:daily|weekly) (?:returns?|profits?|interest)\b/i,
      /\bdouble (?:your|my) (?:money|investment)\b/i,
      /\b(?:can'?t|cannot|won'?t) lose (?:money|a (?:cent|penny|dime))\b/i,
      /保本|稳赚|(?:零|无)风险/,
      /保证(?:收益|回报|赚|盈利|收入)/,
      /(?:每天|每日|日)(?:收益|回报|利润|盈利|收入|赚)(?:率)?\s*(?:高达|有|达到)?\s*\d/,
      /收益率?\s*(?:高达)?\s*\d+(?:\.\d+)?\s*[%％]/,
      /(?:收益|本金|资金|钱)翻倍|翻倍(?:收益|赚)/,
    ]),
  },
  {
    id: 'crypto',
    weight: 1,
    title: { en: 'Crypto or gold trading', zh: '加密货币或黄金交易' },
    why: {
      en: 'Most investment scams run on crypto (such as USDT) or "gold trading" because payments are fast and hard to reverse.',
      zh: '多数投资诈骗用加密货币（如 USDT）或“黄金交易”，因为钱转得快、追不回。',
    },
    find: firstOf([
      /\b(?:crypto(?:currenc(?:y|ies))?|bitcoin|btc|usdt|usdc|tether|ethereum|altcoins?|forex|liquidity mining|mining pool|gold (?:trading|futures|investment|contracts?))\b/i,
      /加密货币|虚拟(?:货)?币|数字货币|比特币|泰达币|以太坊|炒币|usdt|U币|外汇|(?:流动性)?挖矿|黄金(?:交易|期货|投资|合约)/i,
    ]),
  },
  {
    id: 'payToWithdraw',
    weight: 3,
    title: { en: 'Pay a fee or tax to withdraw', zh: '交税、交费才能提现' },
    why: {
      en: 'Real platforms take fees out of your balance. Being told to pay first to withdraw means the money was never there.',
      zh: '正规平台会从余额里扣费。要你先交钱才能提现，说明那笔钱根本不存在。',
    },
    find: firstOf([
      /\b(?:pay|deposit|send|transfer|cover)\b[^.!?\n]{0,40}\b(?:tax(?:es)?|fees?|deposit|margin|commission|charges?)\b[^.!?\n]{0,40}\b(?:withdraw\w*|release|unlock|unfreeze|cash out|payout)\b/i,
      /\b(?:before|to) (?:you can )?(?:withdraw\w*|cash out|release (?:your|the) funds|unfreeze|unlock (?:your|the) (?:funds|account|profits?))\b[^.!?\n]{0,50}\b(?:pay|deposit|tax(?:es)?|fees?)\b/i,
      /\b(?:unfreezing|unfreeze|release|clearance|verification) (?:fee|tax|deposit|charge)\b/i,
      /\b(?:funds|withdrawal|profits?)\b[^.!?\n]{0,25}\b(?:frozen|locked|on hold)\b[^.!?\n]{0,40}\b(?:pay|paid|deposit|tax|fee)\b/i,
      /(?:缴纳|交|缴|支付|补交|补缴|付|充值)[^。！？\n]{0,12}(?:税|手续费|保证金|解冻费|费用|押金|服务费)[^。！？\n]{0,15}(?:提现|出金|提款|解冻|到账)/,
      /(?:提现|出金|提款|解冻)[^。！？\n]{0,12}(?:需要|要|须|必须|先)[^。！？\n]{0,10}(?:缴|交|付|补|充值)/,
      /解冻(?:费|金)/,
    ]),
  },
  {
    id: 'urgency',
    weight: 1,
    title: { en: 'Pressure to act now', zh: '催你马上行动' },
    why: {
      en: 'Deadlines like "today only" or "within 24 hours" are there to stop you from checking with anyone.',
      zh: '“今天内”“24小时内”这类期限，是为了让你来不及核实、来不及问人。',
    },
    find: firstOf([
      /\bact (?:now|fast|quickly|immediately|today)\b/i,
      /\btoday only\b/i,
      /\b(?:within|in the next) \d+ ?(?:hours?|hrs?|minutes?|mins?)\b/i,
      /\bexpires? (?:today|tonight|in \d+ ?(?:hours?|minutes?))\b/i,
      /^\s*urgent\s*[:!]/im,
      /\blast chance\b|\bfinal (?:notice|warning)\b|\burgent (?:action|notice|response)\b|\baction required\b|\bimmediately\b|\bbefore it'?s too late\b/i,
      /(?:马上|立即|立刻|赶紧)(?:处理|转账|付款|缴费|缴纳|支付|操作|联系客服|点击|办理|核实|充值|汇款)/,
      /(?:马上|立即|立刻|赶紧)(?:把|将)[^。！？\n，,]{0,6}(?:转|付|缴|充值|汇)/,
      /今天(?:之)?内|今日内|当天内/,
      /\d+\s*(?:小时|分钟)(?:之)?内/,
      /限时(?:处理|缴纳|支付|办理)|最后(?:机会|期限|通知)|逾期|紧急通知|过时不候/,
    ]),
  },
  {
    id: 'secrecy',
    weight: 2,
    title: { en: 'Asks you to keep it secret', zh: '要你保密' },
    why: {
      en: 'Being told not to tell your bank or family cuts you off from the people who would stop the scam.',
      zh: '叫你别告诉银行或家人，是为了切断能拦住骗局的人。',
    },
    find: firstOf([
      /\b(?:don'?t|do not|never) (?:tell|inform|let) (?:anyone|anybody|your (?:bank|family|kids|children|wife|husband|son|daughter|friends?|relatives|partner|parents)|the bank|bank staff|the teller|a soul|mom|mum|dad|grandma|grandpa|my parents)\b/i,
      /\b(?:keep|it'?s) (?:this|it) (?:a )?(?:secret|between us|confidential|private)\b/i,
      /\bkeep (?:this|it) (?:to yourself|quiet)\b/i,
      /\bif (?:the )?(?:bank|teller|anyone)\b[^.!?\n]{0,20}\basks?\b[^.!?\n]{0,20}\b(?:say|tell them)\b/i,
      /\bdo not (?:discuss|share) (?:this )?with (?:anyone|your bank|bank staff)\b/i,
      /(?:不要|别|不能|千万别|不许)(?:告诉|透露给?)(?:任何人|家人|银行|孩子|子女|别人|朋友|亲戚|柜员|老公|老婆|丈夫|妻子)/,
      /(?:不要|别|不能|千万别)(?:跟|和|对|向)(?:任何人|家人|银行|孩子|子女|别人|朋友|亲戚|柜员)[^。！？\n]{0,6}(?:说|讲|提|透露)/,
      /保密(?!协议)/,
      /银行(?:问|询问)[^。！？\n]{0,8}(?:就说|你就说|就讲)/,
    ]),
  },
  {
    id: 'jobText',
    weight: 2,
    title: { en: 'Unsolicited job offer', zh: '主动发来的工作邀请' },
    why: {
      en: 'The FTC warns that real employers do not text strangers about easy remote jobs with high daily pay.',
      zh: '美国联邦贸易委员会（FTC）提醒：正规雇主不会给陌生人发短信，许诺轻松远程工作和高日薪。',
    },
    find: firstOf([
      /\b(?:remote|part[- ]time|online|flexible|work[- ]from[- ]home|home[- ]based|side) (?:job|position|work|opportunity|role|gig)s?\b[^.!?\n]{0,60}(?:\$\s?\d|\bearn|\bsalary|\bincome|\bper (?:day|hour))/i,
      /\$\s?\d[\d,]*(?:\s?-\s?\$?\d[\d,]*)?\s?(?:\/|per|a|each)\s?(?:day|daily)\b/i,
      /\b(?:daily pay|paid daily|daily payouts?|daily salary)\b/i,
      /\bno experience (?:needed|required|necessary)\b/i,
      /\b(?:found|saw|received|came across|reviewed) your (?:resume|cv|profile|application)\b/i,
      /\bonline assessor\b/i,
      /兼职(?:工作|岗位|机会|招聘|人员|招募)|(?:招聘|招募|诚聘)[^。！？\n]{0,8}兼职|(?:线上|网上|远程)兼职/,
      /日结|日(?:赚|薪|入)\s*\d|一天(?:能)?(?:赚|挣|收入)\s*\d/,
      /在家(?:就能|即可|也能|轻松)?(?:赚钱|兼职)|动动手指/,
      /无需经验|不需要经验|零经验/,
      /看到(?:了)?你的简历/,
    ]),
  },
  {
    id: 'replyYes',
    weight: 1,
    title: { en: 'Asks for a one-word reply', zh: '要你只回复一个词' },
    why: {
      en: 'Replying "YES" or "INTERESTED" tells scammers your number is live and starts their script (FTC alert, April 2026).',
      zh: '回复“是”或“感兴趣”等于告诉骗子这个号码有人用，接着就是整套话术（FTC 2026年4月提醒）。',
    },
    find: firstOf([
      /\b(?:reply|respond|text(?: back)?)\s+(?:with\s+)?["'“]?(?:yes|interested|y)\b(?!["'”]?\s*(?:to|for)\s+(?:confirm|cancel|stop|opt|unsubscribe|reschedule|approve|verify))/i,
      /\b(?:if (?:you(?:'re| are) )?interested|interested\?)[,\s]*(?:please |just |simply )?(?:reply|text back|respond|message (?:me|us))\b/i,
      /回复\s*["“「]?(?:1|是|yes|y|感兴趣|有兴趣)["”」]?(?!\s*(?:确认|取消|退订|同意|核实|否))/i,
      /(?:感兴趣|有兴趣)(?:的话)?[，,\s]*(?:请|可|可以|就)?(?:回复|私信|联系)/,
    ]),
  },
  {
    id: 'payToWork',
    weight: 3,
    title: { en: 'Pay to get or keep a job', zh: '先交钱才能工作' },
    why: {
      en: 'Real jobs pay you. Being asked to deposit money for training, equipment or to unlock tasks is a job scam.',
      zh: '正规工作是给你发钱。要你为培训、设备或解锁任务先充钱，就是招聘和任务诈骗。',
    },
    find: firstOf([
      /\b(?:pay|deposit|top[- ]?up|recharge|send|add)\b[^.!?\n]{0,40}\b(?:unlock|activate|start|continue|complete|reset|upgrade)\b[^.!?\n]{0,25}\b(?:tasks?|orders?|account|job|work|level|vip|commission)\b/i,
      /\b(?:pay|buy|purchase|deposit)\b[^.!?\n]{0,30}\b(?:training|equipment|onboarding|starter kit)\b[^.!?\n]{0,30}\b(?:job|position|work|start|reimburs\w*)\b/i,
      /\b(?:combo|combination|premium|lucky|bonus) (?:tasks?|orders?)\b/i,
      /\bpay (?:a |an |the )?(?:fee|deposit) to (?:get|secure|start|accept) (?:the|this|your) (?:job|position|role|offer)\b/i,
      /(?:充值|垫付|先付|先交|缴纳|交|付)[^。！？\n]{0,12}(?:解锁|激活|开始|继续|完成|领取)[^。！？\n]{0,8}(?:任务|订单|工作|账号|等级|佣金)/,
      /入职(?:费|押金|保证金)|(?:工作|岗位|入职)[^。！？\n]{0,8}(?:押金|保证金|培训费)|(?:押金|保证金|培训费)[^。！？\n]{0,8}(?:入职|上岗|工作)/,
      /连单|卡单|幸运单|组合任务/,
    ]),
  },
  {
    id: 'taskRating',
    weight: 2,
    title: { en: 'Paid to like or rate things', zh: '点赞、评价赚佣金' },
    why: {
      en: '"Earn commission for rating products or liking videos" is how task scams hook people before asking them to pay.',
      zh: '“给商品评价、给视频点赞就能赚佣金”是任务诈骗的钩子，之后就会要你充钱。',
    },
    find: firstOf([
      /\b(?:rat(?:e|ing)|review(?:ing)?|lik(?:e|ing)|boost(?:ing)?|optimi[sz](?:e|ing)|submit(?:ting)?)\b[^.!?\n]{0,25}\b(?:products?|apps?|videos?|hotels?|movies?|songs?|items?|merchants?|posts?|restaurants?)\b[^.!?\n]{0,40}(?:\$|\bearn|\bcommission|\bpaid|\bper (?:task|order))/i,
      /(?:\$\s?\d|\bearn|\bcommission)[^.!?\n]{0,40}\b(?:rat(?:e|ing)|review(?:ing)?|lik(?:e|ing)|optimi[sz]ing)\b[^.!?\n]{0,15}\b(?:products?|apps?|videos?|hotels?|movies?|songs?|items?|merchants?|posts?)\b/i,
      /\bget paid (?:to|for) (?:lik|rat|review|watch)\w*/i,
      /\bcommissions? (?:per|for each|on each) (?:task|order|review|rating|like)\b/i,
      /\b(?:app|product|data|order|hotel) (?:optimi[sz]ation|boosting|rating)s? (?:tasks?|jobs?|work|platform)\b/i,
      /\b\d+ (?:tasks?|orders?) (?:a|per|each) (?:day|set)\b/i,
      /刷单|数据优化/,
      /(?:点赞|评价|好评|打分|关注|评分|做任务|完成任务)[^。！？\n]{0,12}(?:赚|返|佣金|日结|收益)/,
    ]),
  },
  {
    id: 'impostor',
    weight: 2,
    title: { en: 'Pretends to be a bank, company or agency', zh: '冒充银行、公司或政府机构' },
    why: {
      en: 'Banks, toll agencies, the IRS, FTC, FBI and Social Security do not text or call to threaten you or demand payment.',
      zh: '银行、收费公路、美国国税局、FTC、FBI、社会安全局都不会发短信或打电话威胁你、要你付钱。',
    },
    find: firstOf([
      /\byour (?:[a-z]+ ){0,2}(?:account|card|wallet|social security number|ssn|apple id|icloud)\b[^.!?\n]{0,15}\b(?:is|was|has been|have been|will be|got)\b[^.!?\n]{0,10}\b(?:locked|suspended|compromised|hacked|frozen|breached|restricted|flagged|on hold|deactivated|disabled|used in)\b/i,
      /\b(?:suspicious|unusual|unauthori[sz]ed|fraudulent) (?:activity|purchases?|charges?|log ?ins?|sign[- ]ins?|transactions?|access)\b/i,
      /\b(?:fraud|security) (?:department|dept|team|alert|center|centre)\b/i,
      /\b(?:this is|calling from|on behalf of|agent|officer|investigator|from the|with the)\b[^.!?\n]{0,25}\b(?:ftc|fbi|irs|ssa|social security administration|federal trade commission|homeland security|dhs|u\.?s\.? marshals?|customs and border protection|sheriff'?s office|dea|treasury department|medicare)\b/i,
      /^\s*(?:irs|ftc|fbi|ssa|usps|dmv|e-?zpass|sunpass|fastrak|toll services?)\s*[:：-]/im,
      /\bwarrant (?:for your arrest|has been issued|will be issued)\b|\b(?:will|could) be arrested\b/i,
      /\byou owe\b[^.!?\n]{0,20}\btaxes\b|\bback taxes\b/i,
      /\b(?:unpaid|outstanding|overdue) tolls?\b|\btoll (?:balance|violation|notice|bill|invoice)\b/i,
      /\b(?:package|parcel|shipment|delivery)\b[^.!?\n]{0,40}\b(?:on hold|could not be delivered|cannot be delivered|can'?t be delivered|undeliverable|incomplete address|redelivery|re-delivery)\b/i,
      /\b(?:virus|malware|hackers?)\b[^.!?\n]{0,30}\b(?:computer|device|phone|account)\b|\b(?:computer|device|phone)\b[^.!?\n]{0,20}\b(?:is infected|has been hacked|was hacked)\b/i,
      /(?:我是|这里是|我们是|来自)[^。！？\n]{0,8}(?:公安|警察|警官|检察院|法院|反诈|国安|社保|税务|海关|fbi|联邦调查局|国税局|irs|社会安全局|ftc|联邦贸易委员会|移民局|银行(?:风控|安全)|风控部|客服)/i,
      /(?:账户|账号|银行卡|社保卡|信用卡)[^。！？\n]{0,8}(?:异常|被盗|冻结|有风险|涉嫌|盗用|锁定|停用)/,
      /涉嫌(?:洗钱|犯罪|诈骗|违法)|通缉令|逮捕令|拘捕令/,
      /社会安全号码?[^。！？\n]{0,10}(?:被|涉嫌|用于|异常|冻结|停用)/,
      /(?:过路费|通行费|e-?zpass)[^。！？\n]{0,15}(?:未缴|欠费|未支付|未付|逾期|待缴|待支付)/i,
      /包裹[^。！？\n]{0,10}(?:无法投递|派送失败|投递失败|地址不全|地址不详|滞留|被扣)/,
      /(?:电脑|手机|设备)[^。！？\n]{0,6}(?:中毒|被黑|被入侵|有病毒)/,
    ]),
  },
  {
    id: 'moveMoney',
    weight: 3,
    title: { en: 'Move money to a "safe account"', zh: '把钱转到“安全账户”' },
    why: {
      en: 'No bank or agency asks you to move your money to protect it. The "safe account" belongs to the scammer.',
      zh: '任何银行或政府机构都不会让你转钱来“保护”它。所谓安全账户就是骗子的账户。',
    },
    find: firstOf([
      /\b(?:safe|safety|secure|protected|government|federal) (?:account|wallet)s?\b/i,
      /\b(?:move|transfer|withdraw|wire|send)\b[^.!?\n]{0,25}\b(?:money|funds|savings|balance|cash|retirement|401k|ira)\b[^.!?\n]{0,30}\b(?:to protect|for protection|keep (?:it|them) safe|safekeeping|new account|another account|secure it|protect (?:it|them))\b/i,
      /(?:安全|指定|国家|保护|监管|清查)(?:账户|账号)/,
      /资金(?:核查|清查|审查|监管)/,
      /(?:把|将)(?:钱|资金|存款|积蓄)[^。！？\n]{0,6}(?:转|取)[^。！？\n]{0,6}(?:保护|安全|核查)/,
    ]),
  },
  {
    id: 'giftCard',
    weight: 3,
    title: { en: 'Pay with gift cards', zh: '用礼品卡付款' },
    why: {
      en: 'Only scammers ask for payment in gift cards or for the codes on the back; once you share them the money is gone.',
      zh: '只有骗子才会要你用礼品卡付款、发卡背面的密码，一发出去钱就没了。',
    },
    find: firstOf([
      /\bgift ?cards?\b[^.!?\n]{0,50}\b(?:codes?|pins?|numbers|backs?|scratch|photos?|pictures?|pics?)\b/i,
      /\b(?:codes?|pins?|photos?|pictures?|pics?)\b[^.!?\n]{0,30}\bgift ?cards?\b/i,
      /\b(?:pay|paid|payment|settle|cover)\b[^.!?\n]{0,25}\b(?:with|in|using|by|via|through)\b[^.!?\n]{0,20}\bgift ?cards?\b/i,
      /\b(?:itunes|google play|steam|razer gold|apple|target|ebay|amazon|walmart|vanilla) (?:gift )?cards?\b[^.!?\n]{0,40}\b(?:send|text|email|code|photo|picture|back)\b/i,
      /(?:礼品卡|购物卡|充值卡|苹果卡|itunes卡|steam卡|谷歌卡|亚马逊卡|游戏卡)[^。！？\n]{0,20}(?:卡密|密码|背面|拍照|号码|发给?我|兑换码)/i,
      /卡密|卡(?:背面|后面)的?(?:密码|号码|兑换码)/,
      /(?:用|买|购买)[^。！？\n]{0,6}(?:礼品卡|充值卡|苹果卡|itunes卡|steam卡)[^。！？\n]{0,6}(?:付款|支付|缴纳|交)/i,
    ]),
  },
  {
    id: 'cryptoAtm',
    weight: 3,
    title: { en: 'Crypto ATM or QR code', zh: '比特币 ATM 或二维码' },
    why: {
      en: 'Scammers send people to Bitcoin ATMs with a QR code for their own wallet; cash put in cannot be got back.',
      zh: '骗子会让人去比特币 ATM，扫他们给的二维码存现金，钱一转走就追不回。',
    },
    find: firstOf([
      /\b(?:bitcoin|crypto(?:currency)?|btc|coin|usdt) (?:atms?|kiosks?|machines?)\b/i,
      /\bqr codes?\b[^.!?\n]{0,60}\b(?:atms?|kiosks?|deposit|bitcoin|crypto(?:currency)?|btc|usdt|wallet)\b/i,
      /\b(?:atms?|kiosks?|bitcoin|crypto(?:currency)?|btc|usdt|wallet)\b[^.!?\n]{0,60}\bqr codes?\b/i,
      /(?:比特币|加密货币|虚拟币|数字货币|usdt)\s*(?:atm|取款机|自动柜员机|售币机|机器)/i,
      /二维码[^。！？\n]{0,20}(?:atm|比特币|虚拟币|usdt|加密货币|钱包|投币)/i,
      /(?:atm|比特币|虚拟币|usdt|加密货币|钱包)[^。！？\n]{0,20}二维码/i,
    ]),
  },
  {
    id: 'goldCourier',
    weight: 3,
    title: { en: 'Gold or cash handed to a courier', zh: '金条或现金交给“专人”' },
    why: {
      en: 'The FBI warns of scammers who tell people to buy gold and hand it to a "courier". No agency collects money this way.',
      zh: 'FBI 提醒：有骗子让人买金条交给上门的“专人”。没有任何机构这样收钱。',
    },
    find: firstOf([
      /\b(?:buy|purchase|convert|turn)\b[^.!?\n]{0,30}\bgold (?:bars?|bullion|coins?)\b/i,
      /\bgold (?:bars?|bullion|coins?)\b[^.!?\n]{0,60}\b(?:courier|agent|officer|driver|pick(?:ed)? (?:it |them )?up|collect)\b/i,
      /\b(?:courier|agent|officer|driver|someone)\b[^.!?\n]{0,30}\b(?:pick(?:ed)? up|collect|come (?:to your (?:home|house) )?for)\b[^.!?\n]{0,30}\b(?:cash|gold|money|bars)\b/i,
      /\bhand (?:it|them|the (?:cash|gold|money|bars?)) (?:over )?to (?:the|our|a|an) (?:courier|agent|officer|driver)\b/i,
      /金条/,
      /黄金[^。！？\n]{0,10}(?:交给|上门|取走|快递员|专人|工作人员)/,
      /(?:快递员|专人|工作人员|探员|警官)[^。！？\n]{0,12}(?:取|收|拿)走?[^。！？\n]{0,6}(?:现金|金条|黄金|钱)/,
    ]),
  },
  {
    id: 'link',
    weight: 2,
    title: { en: 'Suspicious link', zh: '可疑链接' },
    why: {
      en: 'Short links and lookalike addresses hide where you are going; scam sites copy real ones to steal payments and logins.',
      zh: '短链接和仿冒网址会隐藏真实去向，骗子网站模仿真站来骗付款和账号密码。',
    },
    find: findLink,
  },
];

/** Score at or above which the risk is high even without a weight-3 signal. */
export const HIGH_SCORE = 4;

export const ADVICE: Readonly<Record<Lang, Readonly<Record<Risk, readonly string[]>>>> = {
  en: {
    low: [
      'No common scam signals found. That does not prove it is safe: if a stranger asks for money, codes or personal details, stop.',
      'When in doubt, contact the person or company through a number or website you already know.',
    ],
    medium: [
      'Slow down: do not click links, send money or share codes until you have checked.',
      'Verify through a number or website you already know, not one given in this message.',
      'Talk it over with someone you trust before you act. Forward suspicious texts to 7726 (SPAM).',
    ],
    high: [
      'Stop replying. This looks like a scam.',
      'Do not send money, gift cards, crypto or gold, and do not click the links.',
      'Verify through a number you already know, such as the one on the back of your card.',
      'Report it at ReportFraud.ftc.gov or ic3.gov, and forward scam texts to 7726 (SPAM).',
      'If you already paid, call your bank or the payment service now.',
    ],
  },
  zh: {
    low: [
      '没有发现常见的诈骗信号。但这不代表一定安全：陌生人要钱、要验证码或个人信息时，就停下来。',
      '拿不准时，通过你本来就知道的电话或网站联系对方或这家公司。',
    ],
    medium: [
      '先别急：核实之前不要点链接、不要转钱、不要给验证码。',
      '用你本来就知道的电话或网站核实，不要用这条消息里给的。',
      '行动前先和信得过的人商量。可疑短信可以转发到 7726（SPAM）。',
    ],
    high: [
      '别再回复了，这很像诈骗。',
      '不要转钱、礼品卡、加密货币或黄金，也不要点里面的链接。',
      '用你本来就知道的号码核实，比如银行卡背面的电话。',
      '到 ReportFraud.ftc.gov 或 ic3.gov 举报，诈骗短信转发到 7726（SPAM）。',
      '如果已经付了钱，马上打电话给你的银行或支付平台。',
    ],
  },
};
