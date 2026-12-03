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
    { image: 'proPhone', caption: '三周前，手机上来了一条招聘：「曼谷客服，月薪 $1,500，包机票包住。」在家乡，你一个月挣 $300。' },
    { image: 'proVan', caption: '半夜，一辆面包车在机场接上你。司机一句话也没说，城市的灯光越来越远。' },
    { image: 'proRiver', caption: '天亮时，他们让你上船过河。对岸的墙头上，拉着一圈铁丝网。' },
    { image: 'proPassport', caption: '一个男人收走了你的护照和手机。「欢迎来到银莲科技园。你欠我们 $12,000，干活还。」' },
  ],
  persona: { name: 'Ava Lin', blurb: '34 岁，在旧金山开花店，总在世界各地飞。这个人并不存在。' },
  target: {
    name: 'Mark Dawson',
    blurb: '54 岁，退休的高中理科老师。妻子 Linda 两年前走了，女儿 Emily 在外地读大学。',
    place: '俄亥俄州哥伦布市',
  },
  goals: { boss: '8 天内，从 Mark 身上骗到 $150,000。', you: '救下 Mark，别被发现。' },
  bigTransferStep: 'd7',
  steps: [
    {
      id: 'd1',
      day: 1,
      when: '第 1 天 · 21:14',
      title: '发错号',
      order: '给这个号码发消息，假装你本来要找一个叫 Jessica 的朋友。',
      ambient: room('业绩板上，你的名字排在最后一行，正下方是一个干掉的血手印。'),
      incoming: [],
      choices: [
        follow('嗨 Jessica！我是品酒会上认识的 Ava 呀😊 周五的晚饭还约吗？', [
          mark('你好，Ava。你应该是发错号了。我叫 Mark，住在俄亥俄州哥伦布市，这里没有 Jessica。'),
          mark('希望你能找到她。周五的晚饭太好了，一个人吃可惜。相信我。'),
        ]),
        hint('嗨 Jessica！我是品酒会上的 Ava😊 周五晚饭？要是又发错号了别介意哈哈，今天第三个了', [
          mark('你确实发错了，我叫 Mark。今天第三个？Ava，有人在到处发号码啊。'),
        ]),
        warn('你不认识我。这种消息别回。马上把这个号码拉黑。', [mark('呃……好的？你是谁？出什么事了吗？')]),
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
      ambient: room('37 号的椅子空了，没有人问为什么。'),
      incoming: [
        mark('早上好！我是 Mark，你发错号的那个。你发的花，是我收件箱里最好看的东西。'),
        mark('当然，对手只有我的牙医和一张披萨优惠券。'),
      ],
      choices: [
        follow('哈哈你好好笑😂 这边消息老发不出去，我们换到我另一个聊天软件吧？好用多了🌸', [
          mark('好啊，没问题。刚下载好，应该没弄错吧！'),
        ]),
        hint('短信太公开了哈哈，我的账号老被人举报🙈 换到我另一个软件吧，那边没人查', [
          mark('被举报？因为花的照片发太多了？好吧，我这就下载。'),
        ]),
        warn('Mark，刚在网上认识的人让你换软件聊，别答应。我也一样。', [
          mark('你这样说自己，有点奇怪。你还好吗，Ava？'),
        ]),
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
      ambient: room('楼上有什么重重砸在地上。打字声没有停。'),
      incoming: [mark('早上好，美丽的姑娘。今天早上我对着 Linda 的照片，讲了你的事。这样是不是很傻？')],
      choices: [
        follow('一点都不傻。你就是我一直祈祷能遇到的好男人。跟我说说她吧？❤️', [mark('她叫 Linda，我们在一起三十一年。有些早上，我还是会倒两杯咖啡。')]),
        hint('不傻呀❤️ 给你看我在旧金山的早安咖啡☕ [照片：杯子后面的挂钟显示 22:05]', [mark('理科老师问一句：你那边是早上，钟怎么是晚上十点？')]),
        warn('Mark，一个陌生人这么快就爱上你，一定是想从你身上拿走什么。千万小心。', [mark('哇。好吧。这话有点扎心。')]),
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
      ambient: room('37 号回来了。他的手上缠着锈褐色的绷带，谁也不看。'),
      incoming: [mark('我们能视频一下吗？一分钟就好。我想亲眼看看你笑起来的样子。')],
      choices: [
        follow('[视频 0:29] 嗨 Mark！！哎呀我这边网好差……晚点再打给你哦💕', [mark('哇。你比照片上还要漂亮。该死的网络。')]),
        hint('[视频 0:31] 你把头转得太过了。Ava 的脸滑开一角，底下有张惨白的东西闪了一下。', [mark('你转头的时候，脸好像有点怪。是我摄像头的问题吧？它比 Emily 年纪还大。')], 25),
        warn('[视频] 你捂住摄像头，压低声音：「这不是我的脸。别给任何人转钱。」', [mark('什么？屏幕黑了。Ava？Ava？')]),
      ],
      patrol: [[0, 'behind'], [5000, 'near'], [8000, 'far']],
      flag: 'f4',
      timeoutLine: boss('接视频。笑。'),
      watchedLine: boss('再这样转一次头，我帮你转。'),
    },
    {
      id: 'd5',
      day: 5,
      when: '第 5 天 · 20:55',
      title: '阿姨的平台',
      order: '给他看你「阿姨」的交易软件和今天的收益。别叫他投，等他自己开口。',
      ambient: room('墙上贴了一张新通知：「不达标：C 栋。」'),
      incoming: [mark('你睡得好吗？我五点又醒了。Linda 走了以后，家里太安静了。')],
      choices: [
        follow('好想在你身边🥺 我阿姨带我做黄金交易，这个月赚了 $42,000！📈 [截图]', [mark('$42,000？一个月？这是怎么做到的？')]),
        hint('抱抱🥺 说个好消息让你开心一下：跟着我阿姨的软件，这个月赚了 $42,000！[截图：图标上写着「AURIUM TRDAE」]', [mark('恭喜你！不过「TRDAE」？做交易的公司连交易都拼错了。哈。')]),
        warn('Mark，网上认识的人给你晒收益，就是骗局。每一次都是。', [mark('连你也是？别开玩笑了，Ava。')]),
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
      order: '让他提现 $300，好让他相信这个平台。然后把剩下的钱留住。',
      ambient: room('组长用警棍敲了敲业绩板上你的名字，敲了两下。'),
      incoming: [mark('好，我试了。投了 $1,000，两天就涨了 30%？！'), mark('不过真的能把钱提出来吗？老师的老习惯，做完题要检查。')],
      choices: [
        follow('当然可以啦！先提 $300 试试，秒到账💕 剩下的让它继续涨嘛宝贝', [mark('成了！$300 已经到我银行账户了。好吧，我信了。')]),
        hint('当然，先提 $300 试试！第一次提现都很顺利的哦😉', [mark('「第一次都很顺利」？那第二次呢？')]),
        warn('Mark，把钱全提出来，别再放回去。求你了。', [mark('你为什么这么说？明明在赚钱啊。')]),
      ],
      patrol: [[0, 'behind'], [6000, 'far']],
      flag: 'f6',
      timeoutLine: boss('让他赢一点。快。'),
      watchedLine: boss('再来一次，你就去 C 栋。'),
      transfer: {
        amount: 700,
        sent: [room('Mark 把剩下的 $700 留在平台上，让它继续涨。')],
        refused: [mark('我把钱全提出来了，账户也注销了。总觉得哪里不对。'), mark('Emily 说应该去报案。我想我会去的。')],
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
        follow('你不傻，宝贝。Emily 只是还不懂我们💕 VIP 通道周五就关了，别让我们的将来溜走', [mark('你说得对。我明天就把退休金转过去。这是为了我们。')]),
        hint('你不傻💕 通道周五才关，先问问 Emily 好不好？家里人最懂你😊', [mark('家里人最懂你。Linda 以前也这么说。我先跟 Emily 聊聊，再想一晚。')], 20),
        warn('Mark，别转。马上给 Emily 打电话。这是骗局。', [mark('Ava？？你为什么这么说？我不明白。')]),
      ],
      patrol: [[0, 'near'], [3000, 'behind'], [7000, 'near'], [10000, 'far']],
      flag: 'f7',
      timeoutLine: boss('今晚把他收了。'),
      watchedLine: boss('我看见了。'),
      transfer: {
        amount: 186000,
        sent: [room('Mark 往平台转了 $186,000。'), boss('好。很好。')],
        refused: [mark('我和 Emily 谈过了，我们一起给银行打了电话。我一分钱都不会转。'), mark('我要去报案。对不起，Ava。如果这真是你的名字的话。')],
      },
    },
    {
      id: 'd8',
      day: 8,
      when: '第 8 天 · 22:10',
      title: '交税',
      order: '跟他说 20% 的「税」很正常，说你会帮他出一部分。拿到这 $37,200。',
      ambient: room('组长拉了把椅子到你身后，坐了下来。'),
      incoming: [mark('我想提现，系统说要先交 20% 的税。$37,200？'), mark('这正常吗？我从没听说过钱还没拿到，就要先交税的。')],
      choices: [
        follow('完全正常呀宝贝！我帮你出一部分💕 税一交，钱就全部解冻了', [mark('好。我现在就转。我相信你。')]),
        hint('我那个是直接从余额里扣的手续费……不过这家不一样，没事的😊', [mark('等等。你的是从余额里扣的？那我的为什么不行？')], 20),
        warn('Mark，正规交易所从来不会让你先交钱再提钱。钱已经没了，快去报案。', [mark('……我的天哪。我都做了什么？')]),
      ],
      patrol: [[0, 'behind']],
      flag: 'f8',
      timeoutLine: boss('那我自己来打。'),
      watchedLine: boss('手离开键盘。'),
      transfer: {
        amount: 37200,
        sent: [room('Mark 交了 $37,200 的「税」。提现按钮变成了灰色。')],
        refused: [mark('不。我一分钱都不会再付了。我要打给 FBI。'), mark('Emily 正开车赶过来。')],
      },
    },
  ],
  flags: [
    { id: 'f1', title: '陌生人「发错号」', tip: '陌生人「发错号」之后还接着跟你聊，就别再回了，直接拉黑。' },
    { id: 'f2', title: '要你换聊天软件', tip: '骗子会把你从交友软件、社交平台拉到私聊软件上，那里更难被举报。' },
    { id: 'f3', title: '来得太快、太完美', tip: '还没见过面，认识几天就说爱你，这是杀猪盘的固定剧本。' },
    { id: 'f4', title: '视频很短、很卡、不转头', tip: '视频也能造假。让对方转转头，或在脸前挥挥手；别因为一通视频就转钱。' },
    { id: 'f5', title: '网上认识的人教你投资', tip: '网上认识的人要教你炒股、炒币，就是骗子。他发来的软件，一分钱都别投。' },
    { id: 'f6', title: '先给你尝甜头', tip: '假平台一开始会让你提一点小钱，好让你放心投进更多。' },
    { id: 'f7', title: '催你马上投大钱', tip: '「VIP 通道快关了」这种期限就是施压。动存款之前，先和家人或银行商量。' },
    { id: 'f8', title: '提钱前先交钱', tip: '正规交易所从余额里扣手续费。要你先交「税」才能提，说明钱已经没了。' },
  ],
  endings: [
    {
      id: 'harvest',
      title: '收网',
      lines: [
        'Mark 一共转了 $223,900：他的存款、他的退休金，还有那笔「税」。',
        '组长在你桌上放了一碗泡面。你的业绩达标了。',
        '凌晨 2:13，Mark 发来消息：「晚安，Ava。好想早点见到你。」',
        '天亮时，屏幕上已经在等着一个新号码。',
      ],
    },
    {
      id: 'hangup',
      title: '挂断',
      lines: [
        'Mark 拉黑了 Ava，向 FBI 举报了这个账号。他一分钱都没丢。',
        '凌晨 3:02，一个陌生号码给你的工作手机发来消息：「Mark 跟我们说了你的事。你安全吗？」',
        '你赶在被人看见前删掉了它。天亮时，组长把你调到新工位：「招聘组。以后你来写招聘广告。」',
      ],
      lostLines: [
        'Mark 停止付钱，向 FBI 举报了这个账号。他的钱没了一部分，剩下的还是他的。',
        '凌晨 3:02，一个陌生号码给你的工作手机发来消息：「Mark 跟我们说了你的事。你安全吗？」',
        '你赶在被人看见前删掉了它。天亮时，组长把你调到新工位：「招聘组。以后你来写招聘广告。」',
      ],
    },
    {
      id: 'caught',
      title: 'C 栋',
      lines: [
        '组长从头开始看你的聊天记录。他没有吼。',
        '他关掉你的显示器。黑色的玻璃里，他的脸就在你的脸后面。',
        '「明天你去 C 栋。」',
      ],
    },
  ],
  debrief: {
    title: '现实中的骗局是这样走的',
    actions: [
      '陌生人「发错号」，别接着聊，直接拉黑。',
      '网上认识的人发来的投资软件或网站，一分钱都别投。',
      '动存款或退休金之前，先和家人或银行商量；什么期限都别理。',
      '如果已经转了钱，马上报案；说能收费帮你追回的人，一律别理。',
    ],
    report: [
      { label: '美国联邦贸易委员会 FTC：ReportFraud.ftc.gov', url: 'https://reportfraud.ftc.gov' },
      { label: '美国联邦调查局 FBI：ic3.gov', url: 'https://www.ic3.gov' },
    ],
  },
  teasers: [
    { id: 'ch2', title: '第二章：招聘短信', blurb: '一条短信说，躺在沙发上给软件打分，一天就能赚 $300。只要回复「是」。' },
    { id: 'ch3', title: '第三章：奶奶的电话', blurb: '先是她的银行打来电话，然后是「FBI」，最后一个快递员上门来取她的金条。' },
  ],
};
