/** Every visible UI word, one table per language (R9). Chapter text lives in src/content/. */
import type { ChoiceKind, Watch } from '../chapter/types';
import type { Risk } from '../checker/types';
import type { Lang } from '../lang';

/** Each language button is labelled in its own language, whatever the UI language is. */
export const LANG_NAME: Readonly<Record<Lang, string>> = { en: 'English', zh: '中文' };

/** Money as the chapter writes it in every language: "$186,000". */
export const money = (dollars: number): string => `$${dollars.toLocaleString('en-US')}`;

export const en = {
  docTitle: 'PROMISE.EXE',
  smallScreen: 'PROMISE.EXE is built for a desktop browser, 1280×720 or larger.',

  // Title
  kicker: 'An anti-scam horror game',
  tagline: 'They promised you a job. Now you make the promises.',
  play: 'Play Chapter 1',
  chapters: 'Chapters',
  locked: 'Coming soon',
  checkMessage: 'Check a message',
  checkMessageBlurb: 'Got a text from a stranger? Paste it and see its scam signals.',
  contentNote:
    'Content note: human trafficking, threats, a little blood, money taken from a lonely man. Based on real scam compounds and real warnings; every person and company here is fictional.',
  sound: 'Sound',
  soundOn: 'Turn sound on',
  muteSound: 'Mute',
  reduceEffects: 'Reduce effects',
  language: 'Language',

  // Prologue and intro
  prologue: 'Prologue',
  skip: 'Skip',
  next: 'Next',
  youAre: 'You must be',
  target: 'You must scam',
  bossGoal: 'The supervisor wants',
  yourGoal: 'You want',
  howTo: [
    'Each day the script orders a message. You have 12 seconds to answer.',
    'Send it, slip Mark a hint, or warn him. Keys 1, 2 and 3.',
    'The supervisor walks the aisle. The closer he is, the more a hint costs you.',
  ],
  sitDown: 'Sit down at desk 41',

  // Workstation
  system: 'Silver Lotus Work System',
  seat: 'No. 41 · as Ava',
  faceSwap: 'Face swap',
  quota: 'Quota',
  suspicion: "Supervisor's suspicion",
  doubt: "Mark's doubt",
  monitoring: 'Monitoring',
  online: 'online',
  chatLog: 'Chat with Mark',
  supervisor: 'Supervisor',
  daySep: (day: number): string => `Day ${day}`,
  scriptLabel: (day: number): string => `Script · Day ${day}`,
  waiting: 'Mark is waiting for your reply…',
  watch: {
    far: 'He is at the far end of the aisle.',
    near: 'He is walking your row.',
    behind: 'He is standing behind you.',
  } satisfies Record<Watch, string>,
  kind: { follow: 'Send it', hint: 'Slip a hint', warn: 'Warn him' } satisfies Record<ChoiceKind, string>,
  kindEffect: {
    follow: 'Mark trusts you more',
    hint: 'Mark may notice',
    warn: 'Mark will doubt you. Risky.',
  } satisfies Record<ChoiceKind, string>,
  suspicionShort: 'Suspicion',
  doubtShort: 'Doubt',
  keyHint: (key: number): string => `Key ${key}`,
  secondsLeft: (seconds: number): string => `${seconds} seconds left`,
  flags: 'Red flags',
  flagCount: (found: number, total: number): string => `Red flags ${found}/${total}`,
  lockedFlag: 'Locked red flag',
  videoCall: 'Video call',
  cctvCam: 'CAM 03 · BUILDING B · 2F',
  rec: 'REC',
  desk41: '41',

  // Ending and debrief
  endingLabel: 'Ending',
  continueToDebrief: 'What really happens',
  flagsTitle: 'The eight red flags',
  seen: 'You saw this one',
  notSeen: 'You did not get this far',
  whatToDo: 'If a stranger texts you',
  report: 'Where to report a scam in the US',
  newTab: '(opens in a new tab)',
  comingNext: 'Coming next',
  playAgain: 'Play again',
  toTitle: 'Title',
  taken: (dollars: number): string => `Taken from Mark: ${money(dollars)}`,

  // Check a message
  checkerTitle: 'Check a message',
  checkerIntro: 'Paste a text, email or chat message you received. The checker looks for the signs scammers leave.',
  checkerLabel: 'The message',
  checkerPlaceholder: 'Paste the message here…',
  checkButton: 'Check it',
  clear: 'Clear',
  examplesLabel: 'Or try an example:',
  examples: [
    {
      label: 'A "wrong number"',
      text: "Hi Jessica! Still on for dinner Friday? 😊 Oh, sorry, wrong number. You seem nice though. My auntie taught me crypto trading, it's guaranteed 30% a week. Let's chat on another app?",
    },
    {
      label: 'A "bank" alert',
      text: 'ALERT: your bank account was hacked. To protect your savings, move your money to a safe account today and do not tell anyone. Reply YES to start.',
    },
  ],
  privacy: 'Nothing you paste is stored or sent. It stays on this page and is gone when you leave.',
  riskLabel: 'Risk',
  risk: { low: 'Low', medium: 'Medium', high: 'High' } satisfies Record<Risk, string>,
  signalsTitle: 'Signals found',
  noSignals: 'No known scam signals found. That does not prove it is safe: if a stranger asks for money, stop.',
  matched: 'Matched',
  adviceTitle: 'What to do',
  back: 'Back',
};

export type Strings = typeof en;

export const zh: Strings = {
  docTitle: 'PROMISE.EXE',
  smallScreen: 'PROMISE.EXE 请用电脑浏览器打开，屏幕至少 1280×720。',

  kicker: '一个反诈恐怖游戏',
  tagline: '他们许诺你一份工作。现在轮到你去许诺。',
  play: '开始第一章',
  chapters: '章节',
  locked: '即将推出',
  checkMessage: '查一条可疑消息',
  checkMessageBlurb: '陌生人给你发消息了？贴进来，看看有没有骗局信号。',
  contentNote: '内容提示：人口贩卖、威胁、少量血迹、骗走一个孤独老人的钱。取材于真实的诈骗园区和官方提醒；人物和公司都是虚构的。',
  sound: '声音',
  soundOn: '打开声音',
  muteSound: '静音',
  reduceEffects: '减少特效',
  language: '语言',

  prologue: '开场',
  skip: '跳过',
  next: '下一张',
  youAre: '你要扮成',
  target: '你要骗的人',
  bossGoal: '组长要你',
  yourGoal: '你自己想',
  howTo: [
    '每天话术本都会让你发一句话。你只有 12 秒回复。',
    '照着发、偷偷提醒，或者明着警告。按 1、2、3。',
    '组长在过道里走。他离你越近，偷偷提醒越危险。',
  ],
  sitDown: '坐到 41 号工位',

  system: '银莲工作系统',
  seat: '编号 41 · 扮演 Ava',
  faceSwap: '换脸',
  quota: '业绩',
  suspicion: '组长的怀疑',
  doubt: 'Mark 的疑心',
  monitoring: '监控中',
  online: '在线',
  chatLog: '和 Mark 的聊天',
  supervisor: '组长',
  daySep: (day: number): string => `第 ${day} 天`,
  scriptLabel: (day: number): string => `话术本 · 第 ${day} 天`,
  waiting: 'Mark 在等你回复……',
  watch: {
    far: '他在过道另一头。',
    near: '他走到你这一排了。',
    behind: '他就站在你身后。',
  },
  kind: { follow: '照着发', hint: '偷偷提醒', warn: '明着警告' },
  kindEffect: {
    follow: 'Mark 更信你',
    hint: 'Mark 可能会起疑',
    warn: 'Mark 会大起疑，很危险',
  },
  suspicionShort: '怀疑',
  doubtShort: '疑心',
  keyHint: (key: number): string => `按 ${key}`,
  secondsLeft: (seconds: number): string => `还剩 ${seconds} 秒`,
  flags: '红旗卡',
  flagCount: (found: number, total: number): string => `红旗卡 ${found}/${total}`,
  lockedFlag: '还没解锁的红旗卡',
  videoCall: '视频通话',
  cctvCam: 'CAM 03 · B 栋 · 2F',
  rec: 'REC',
  desk41: '41',

  endingLabel: '结局',
  continueToDebrief: '真实的骗局是这样的',
  flagsTitle: '八张红旗卡',
  seen: '这一局你见过了',
  notSeen: '这一局没走到这里',
  whatToDo: '陌生人给你发消息时',
  report: '在美国去哪里报案',
  newTab: '（在新标签页打开）',
  comingNext: '后面的章节',
  playAgain: '再玩一次',
  toTitle: '回到标题',
  taken: (dollars: number): string => `从 Mark 那里骗走：${money(dollars)}`,

  checkerTitle: '查一条可疑消息',
  checkerIntro: '把你收到的短信、邮件或聊天消息贴进来。它会找出骗子常留下的痕迹。',
  checkerLabel: '消息内容',
  checkerPlaceholder: '把消息贴到这里……',
  checkButton: '查一查',
  clear: '清空',
  examplesLabel: '或者试一个例子：',
  examples: [
    {
      label: '"发错号"',
      text: '嗨 Jessica！周五晚饭还约吗？😊 啊不好意思，发错号了。不过你人好像挺好的。我阿姨教我炒币，稳赚每周 30%。我们换个聊天软件聊吧？',
    },
    {
      label: '"银行"警报',
      text: '警告：你的银行账户被黑了。为了保护你的存款，今天就把钱转到安全账户，不要告诉任何人。回复 YES 开始。',
    },
  ],
  privacy: '你贴的内容不会被保存，也不会被发出去。只留在这个页面上，离开就没了。',
  riskLabel: '风险',
  risk: { low: '低', medium: '中', high: '高' },
  signalsTitle: '找到的信号',
  noSignals: '没找到已知的骗局信号。这不代表它就安全：陌生人一提钱，就停下。',
  matched: '命中',
  adviceTitle: '怎么办',
  back: '返回',
};

export const STRINGS: Readonly<Record<Lang, Strings>> = { en, zh };
