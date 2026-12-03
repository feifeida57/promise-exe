import type { Chapter, Choice, Line } from '../chapter/types';

/*
 * Chapter 1, "Wrong Number" (Simplified Chinese). Same skeleton as ch1.ts: ids, kinds, numbers,
 * patrol times, transfers and line counts match; tests/ch1.zh.test.ts checks it.
 */

const mark = (text: string): Line => ({ from: 'mark', text });
const boss = (text: string): Line => ({ from: 'boss', text });
const room = (text: string): Line => ({ from: 'system', text });

const follow = (text: string, reply: readonly Line[]): Choice => ({ kind: 'follow', text, suspicion: -5, doubt: -3, reply });
const hint = (text: string, reply: readonly Line[], doubt = 15): Choice => ({ kind: 'hint', text, suspicion: 12, doubt, reply });
const warn = (text: string, reply: readonly Line[]): Choice => ({ kind: 'warn', text, suspicion: 35, doubt: 30, reply });

export const chapter: Chapter = {
  id: 'ch1',
  title: '第一章：发错号了',
  prologue: [
    { image: 'proPhone', caption: '三周前，手机上来了一条消息：「曼谷客服，月薪 $1,500，包机票包住。」在家乡，你一个月挣 $300。' },
    { image: 'proVan', caption: '半夜，面包车开出了机场。没人告诉你要去哪儿。' },
    { image: 'proRiver', caption: '他们带你过了一条河。对岸的墙头上，拉着一圈铁丝网。' },
    { image: 'proPassport', caption: '护照和手机都被收走了。「你欠我们 $12,000，干活还。」' },
  ],
  persona: { name: 'Ava Lin', blurb: '34 岁，在旧金山开花店，总在出差。这个人并不存在。' },
  target: { name: 'Mark Dawson', blurb: '54 岁，退休的理科老师，丧偶。Linda 走后，他一直一个人。', place: '俄亥俄州哥伦布市' },
  goals: { boss: '8 天内，从 Mark 身上骗到 $150,000。', you: '救下 Mark，别被发现。' },
  bigTransferStep: 'd7',
  steps: [
    {
      id: 'd1',
      day: 1,
      when: '第 1 天 · 21:14',
      title: '发错号',
      order: '给这个号码发消息，假装你本来要找一个叫 Jessica 的朋友。',
      ambient: room('四十个人在打字，没有一个人抬头。'),
      incoming: [],
      choices: [
        follow('嗨 Jessica！周五的晚饭还约吗？😊', [mark('不好意思，您应该是发错号了。我叫 Mark。'), mark('希望您能找到 Jessica！')]),
        hint('嗨 Jessica！换了新手机，你的号是朋友的朋友给的。大家都说现在陌生人的消息千万别回 哈哈', [mark('哈，他们说得没错。不过您确实发错了，我叫 Mark。')]),
        warn('这种消息别回。把这个号码拉黑。', [mark('呃……好的？请问您是哪位？')]),
      ],
      patrol: [[0, 'far']],
      flag: 'f1',
      timeoutLine: boss('太慢了。我替你发了。'),
      watchedLine: boss('这是什么？删掉。'),
    },
    {
      id: 'd2',
      day: 2,
      when: '第 2 天 · 20:40',
      title: '换个地方聊',
      order: '把他拉到另一个聊天软件上，那边没人能举报你。',
      ambient: room('37 号的椅子空着。没人说为什么。'),
      incoming: [mark('早上好！是 Ava 吧？你发的花真好看，让我一整天心情都很好。'), mark('这个软件是不是也老把你踢下线？')],
      choices: [
        follow('对呀，卡死了！我们换到我另一个软件聊吧，那个好用多了🌸', [mark('好啊，没问题。已经加你了。')]),
        hint('这边老有人查号，专查把人拉去别的软件聊的……我们还是换过去吧？🙈', [mark('专查这种人？嗯……好吧。')]),
        warn('Mark，网上不管谁让你换个软件聊，都别答应。我也一样。', [mark('这话说得有点奇怪。你还好吗？')]),
      ],
      patrol: [[0, 'far'], [7000, 'near']],
      flag: 'f2',
      timeoutLine: boss('磨蹭什么。把他拉过去。'),
      watchedLine: boss('我就在你背后看着。'),
    },
    {
      id: 'd3',
      day: 3,
      when: '第 3 天 · 22:05',
      title: '好得不像真的',
      order: '猛追他。说他就是你求来的那个人。问问他亡妻的事。',
      ambient: room('楼上传来一声闷响。打字声没有停。'),
      incoming: [mark('早上好，美丽的姑娘。我对着亡妻的照片，讲了你的事。这样是不是很傻？')],
      choices: [
        follow('一点都不傻。你就是我一直祈祷能遇到的好男人。跟我说说她吧？❤️', [mark('她叫 Linda，我们在一起三十年。到现在，我早上还是会摆两个咖啡杯。')]),
        hint('不傻呀❤️ 给你看我在旧金山的早安咖啡☕ [照片：杯子后面的挂钟显示 22:05]', [mark('哈，你的钟差得也太多了。还是说你一夜没睡？')]),
        warn('Mark，一个陌生人这么快就爱上你，一定是想从你身上拿走什么。小心。', [mark('哇。好吧。这话有点扎心。')]),
      ],
      patrol: [[0, 'near'], [4000, 'far'], [9000, 'near']],
      flag: 'f3',
      timeoutLine: boss('回他。甜一点。现在。'),
      watchedLine: boss('小心点，41。'),
    },
    {
      id: 'd4',
      day: 4,
      when: '第 4 天 · 21:30',
      title: '视频通话',
      order: '在换脸软件里戴上 Ava 的脸。三十秒，笑，说网卡，然后挂断。',
      ambient: room('37 号回来了。他的手上缠着一条带血的毛巾。他谁也不看。'),
      incoming: [mark('我们能视频一下吗？一分钟就好。我想看看你笑起来的样子。')],
      choices: [
        follow('[视频 0:29] 嗨 Mark！哎呀网好卡……我晚点再打给你哦💕', [mark('哇。你比照片上还要漂亮。')]),
        hint('[视频 0:31] 你把头转得太过了。那张脸滑开一角，底下有张惨白的东西闪了一下。', [mark('刚才你的脸好像有点怪。是我摄像头的问题吧？')], 25),
        warn('[视频] 你捂住摄像头，压低声音：「这不是我的脸。别给任何人转钱。」', [mark('什么？屏幕黑了。Ava？')]),
      ],
      patrol: [[0, 'behind'], [5000, 'near'], [8000, 'far']],
      flag: 'f4',
      timeoutLine: boss('接视频。笑。'),
      watchedLine: boss('再那样转一次头，我拧断你的脖子。'),
    },
    {
      id: 'd5',
      day: 5,
      when: '第 5 天 · 20:55',
      title: '阿姨的平台',
      order: '给他看你「阿姨」的交易软件和今天的收益。别叫他投，等他自己开口。',
      ambient: room('墙上贴了一张新通知：「不达标：C 栋。」'),
      incoming: [mark('你今天过得怎么样？我这边很安静。Linda 走了以后，一直都太安静了。')],
      choices: [
        follow('我阿姨在一家黄金交易公司，跟着她做，这个月赚了 $42,000！📈 [截图]', [mark('$42,000？！这是怎么做到的？')]),
        hint('跟着我阿姨的平台，这个月赚了 $42,000！[截图：图标上写着「AURIUM TRDAE」]', [mark('TRDAE？他们图标上的字是不是拼错了？哈哈。')]),
        warn('Mark，网上认识的人给你晒收益，就是骗局。每一次都是。', [mark('连你也是？别开玩笑了。')]),
      ],
      patrol: [[0, 'far'], [3000, 'near'], [6000, 'behind']],
      flag: 'f5',
      timeoutLine: boss('给他看钱。快。'),
      watchedLine: boss('话术本上没有这句。'),
    },
    {
      id: 'd6',
      day: 6,
      when: '第 6 天 · 21:20',
      title: '先尝甜头',
      order: '让他提现 $300，好让他相信这个平台。然后把他留住。',
      ambient: room('组长用警棍敲了敲业绩板上你的名字。敲了两下。'),
      incoming: [mark('好，我试了。投了 $1,000，两天就涨了 30%？！'), mark('真的能把钱提出来吗？')],
      choices: [
        follow('当然可以啦！先提 $300 试试，秒到账💕', [mark('成了！$300 到我银行账户了。好吧，我信了。')]),
        hint('当然，先提 $300 试试。第一次提现都很顺利的哦😉', [mark('「第一次都很顺利」？那第二次呢？')]),
        warn('Mark，把钱提出来，别再放回去。求你了。', [mark('你为什么这么说？明明在赚钱啊。')]),
      ],
      patrol: [[0, 'behind'], [6000, 'far']],
      flag: 'f6',
      timeoutLine: boss('让他赢一点。快。'),
      watchedLine: boss('再来一次，你就去 C 栋。'),
      transfer: {
        amount: 700,
        sent: [room('Mark 把剩下的 $700 留在了平台上。')],
        refused: [mark('我把 $300 提出来了，账户也注销了。总觉得哪里不对。'), mark('我女儿说应该去报案。我想我会去的。')],
      },
    },
    {
      id: 'd7',
      day: 7,
      when: '第 7 天 · 23:38',
      title: '我们的将来',
      order: '说 Emily 是在吃醋。催他赶在周五「VIP 通道」关闭前，把退休金转进来。',
      ambient: room('两个保安把 52 号的男人往 C 栋拖。他的一只拖鞋留在了过道上。'),
      incoming: [mark('Emily 说我疯了。她让我离这个软件远一点。'), mark('Ava，我是不是在犯傻？')],
      choices: [
        follow('Emily 只是还不懂我们。VIP 通道周五就关了，千万别错过呀💕', [mark('你说得对。我明天就把退休金转过去。这是为了我们。')]),
        hint('你问过 Emily 怎么想吗？聪明的女孩子，说的话要听哦😊', [mark('她确实很聪明。让我再想一晚。')], 20),
        warn('Mark，别转。给 Emily 打电话。这是骗局。', [mark('Ava？？你为什么这么说？')]),
      ],
      patrol: [[0, 'near'], [3000, 'behind'], [7000, 'near'], [10000, 'far']],
      flag: 'f7',
      timeoutLine: boss('今晚把他收了。'),
      watchedLine: boss('我看见了。'),
      transfer: {
        amount: 186000,
        sent: [room('Mark 往平台转了 $186,000。'), boss('好。很好。')],
        refused: [mark('我和 Emily 谈过了，也给银行打了电话。我一分钱都不会转。'), mark('我要去报案。对不起，Ava。如果你真的是 Ava 的话。')],
      },
    },
    {
      id: 'd8',
      day: 8,
      when: '第 8 天 · 22:10',
      title: '交税',
      order: '跟他说 20% 的「税」很正常，说你会帮他出一部分。拿到这 $37,200。',
      ambient: room('组长拉了把椅子到你身后，坐了下来。'),
      incoming: [mark('我想提现，系统说要先交 20% 的税。$37,200？'), mark('这正常吗？')],
      choices: [
        follow('完全正常呀宝贝！我帮你出一部分。税一交，钱就全部解冻了💕', [mark('好。我现在就转。我相信你。')]),
        hint('正规交易所都是直接从余额里扣手续费的……不过这家不一样，没事的😊', [mark('等等。正规的是直接从余额里扣？')], 20),
        warn('Mark，正规交易所从来不会让你先交钱再提钱。钱已经没了，快去报案。', [mark('……我的天哪。')]),
      ],
      patrol: [[0, 'behind']],
      flag: 'f8',
      timeoutLine: boss('那我自己来打。'),
      watchedLine: boss('手离开键盘。'),
      transfer: {
        amount: 37200,
        sent: [room('Mark 交了 $37,200 的「税」。提现按钮变成了灰色。')],
        refused: [mark('不。我一分钱都不会再付了。我要打给 FBI。'), mark('Emily 正在赶过来。')],
      },
    },
  ],
  flags: [
    { id: 'f1', title: '陌生人「发错号」', tip: '很多骗局都从一条发给「错号」的热情消息开始。别接着聊。' },
    { id: 'f2', title: '要你换聊天软件', tip: '骗子会把你从交友软件、社交平台上拉走，因为在那里他们可能被举报。' },
    { id: 'f3', title: '来得太快、太完美', tip: '认识没几天就说你是他命中注定的人，这是在一步步套住你。' },
    { id: 'f4', title: '视频很短、很卡、不转头', tip: '让对方转转头，或者在脸前挥挥手。换脸会糊掉、走样。' },
    { id: 'f5', title: '网上认识的人教你投资', tip: '网上认识的人发给你的投资软件，一分钱都别投。' },
    { id: 'f6', title: '先给你尝甜头', tip: '骗局会先让你提一点小钱，骗到你的信任，再开口要大钱。' },
    { id: 'f7', title: '催你马上投大钱', tip: '「马上行动」「为了我们的将来」都是在施压。动存款之前，先和家人商量。' },
    { id: 'f8', title: '提钱前先交钱', tip: '正规交易所从余额里扣手续费。要你先交「税」才能提，说明钱已经没了。' },
  ],
  endings: [
    {
      id: 'harvest',
      title: '收网',
      lines: [
        'Mark 一共转了 $223,900。那是他的全部。',
        '组长赏你一碗泡面。你的业绩达标了。',
        '凌晨 2:13，Mark 发来消息：「晚安，Ava。好想早点见到你。」',
        '明天，他们会给你换一个新号码。',
      ],
    },
    {
      id: 'hangup',
      title: '挂断',
      lines: [
        'Mark 把你拉黑了，还向 FBI 举报了这个账号。',
        '他一分钱都没有丢。',
        '凌晨 3:02，一个陌生号码给你的工作手机发来消息：「Mark 跟我们说了你的事。你安全吗？」',
      ],
      lostLines: [
        'Mark 在最后一笔钱之前停了手，向 FBI 报了案。',
        '他的钱没了一部分，但没有全没。',
        '凌晨 3:02，一个陌生号码给你的工作手机发来消息：「Mark 跟我们说了你的事。你安全吗？」',
      ],
    },
    {
      id: 'caught',
      title: 'C 栋',
      lines: [
        '组长看完了你的聊天记录。他没有吼。',
        '他关掉你的屏幕。黑色的玻璃里，他就站在你身后。',
        '「明天调你去 C 栋。」',
      ],
    },
  ],
  debrief: {
    title: '现实中的骗局是这样走的',
    actions: [
      '收到「发错号」的消息，别接着聊。',
      '陌生人发给你的投资软件，一分钱都别投。',
      '动存款之前，先和家人商量。',
      '如果已经转了钱，马上报案；说能收费帮你追回的人，一律别理。',
    ],
    report: [
      { label: '美国联邦贸易委员会 FTC：ReportFraud.ftc.gov', url: 'https://reportfraud.ftc.gov' },
      { label: '美国联邦调查局 FBI：ic3.gov', url: 'https://www.ic3.gov' },
    ],
  },
  teasers: [
    { id: 'ch2', title: '第二章：招聘短信', blurb: '一条短信说，给软件打分，一天就能赚 $300。只要回复「是」。' },
    { id: 'ch3', title: '第三章：奶奶的电话', blurb: '先是她的银行打来电话，然后是「FBI」，最后一个快递员上门来取她的金条。' },
  ],
};
