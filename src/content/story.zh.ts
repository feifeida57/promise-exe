import type { Story } from '../engine/types';

/**
 * 中文版的整晚剧情。骨架（id、链接、数值、密码）与 story.ts 完全一致，只换文字。
 * Rules for this file: .kiro/steering/writing.md (Chinese section)
 */
export const story: Story = {
  password: 'family',

  documents: [
    // ---------------------------------------------------------------- Mail
    {
      id: 'mail-release',
      app: 'mail',
      title: 'Atlas 1.0 已上线',
      from: '发布机器人',
      meta: '9月27日 09:02',
      body: [
        { kind: 'p', parts: ['Atlas 1.0 已于昨夜推送到所有客户区域。'] },
        {
          kind: 'p',
          parts: [{ evidence: 'ev-release', text: '上线日期：9月27日，比9月30日的目标提前三天。' }],
        },
        { kind: 'p', parts: ['感谢所有加班的同事。已同步管理层。'] },
        { kind: 'p', parts: ['本邮箱无人值守，请勿回复。'] },
      ],
    },
    {
      id: 'mail-hr',
      app: 'mail',
      title: '回复：晋升评审（平台部）',
      from: '人力资源部',
      meta: '11月12日 16:40',
      body: [
        { kind: 'p', parts: ['#0413 你好，感谢你咨询 Q4 晋升评审。'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-hr-none',
              text: '经核实：今年平台部没有提交过任何人的晋升申请。',
            },
          ],
        },
        {
          kind: 'p',
          parts: ['晋升申请须由你的总监提交。如果有人跟你说过别的，我们这边没有任何记录。'],
        },
        { kind: 'p', parts: ['祝好，人力资源部'] },
      ],
    },
    {
      id: 'mail-freeze',
      app: 'mail',
      title: '招聘安排更新',
      from: 'Ellis Crane',
      meta: '11月3日 08:15 · 发送至：平台部全体',
      body: [
        { kind: 'p', parts: ['各位，提前跟大家同步一下，免得有意外。'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-freeze',
              text: '招聘冻结延长到下个财年结束。不会组建任何新团队。',
            },
          ],
        },
        { kind: 'p', parts: ['这是为了聚焦，不是裁员。大家继续交付。有我在，放心。'] },
        { kind: 'p', parts: ['我们不是一个团队，我们是一个 family。——E.'] },
      ],
    },
    {
      id: 'mail-tonight',
      app: 'mail',
      title: '今晚 00:00，13B 会议室。',
      from: 'Ellis Crane',
      meta: '今天 18:58',
      body: [
        { kind: 'p', parts: ['今晚先别走，有好消息。'] },
        {
          kind: 'p',
          parts: ['今晚把延期协议签了。就是走个流程，签了，我答应你的事都有保障。'],
        },
        { kind: 'p', parts: ['记得带支笔。'] },
        { kind: 'p', parts: ['——E.（我们是 family。）'] },
      ],
    },
    {
      id: 'mail-finance',
      app: 'mail',
      title: '知会：留任奖金池',
      from: '财务运营',
      meta: '8月4日 11:20',
      body: [
        { kind: 'p', parts: ['给各位经理简单说一下。'] },
        {
          kind: 'p',
          parts: [{ evidence: 'ev-sales-pool', text: '销售部 Q4 留任奖金池已全额批复。' }],
        },
        { kind: 'p', parts: ['其他奖金池一律按 FY27 终版预算执行。具体请问你的总监。'] },
      ],
    },
    {
      id: 'mail-facilities',
      app: 'mail',
      title: '下班后通知：13 楼',
      from: '行政部',
      meta: '今天 17:30',
      body: [
        { kind: 'p', parts: ['13 楼灯光将于 23:30 自动调暗。'] },
        { kind: 'p', parts: ['因夜间审计，电梯锁定至 00:01。'] },
        { kind: 'p', parts: ['如果 13B 会议室的电话响了，请不要接。不是找你的。'] },
      ],
    },

    // ---------------------------------------------------------------- Chat
    {
      id: 'chat-crane',
      app: 'chat',
      title: 'Ellis Crane',
      from: 'Ellis Crane',
      meta: '私信',
      status: '平台部总监',
      body: [
        {
          kind: 'msg',
          from: 'Ellis Crane',
          time: '7月20日',
          voice: 'boss',
          parts: ['冲刺期你扛住，就有留任奖金。三个月工资。预算里已经留好了。'],
        },
        {
          kind: 'msg',
          from: 'Ellis Crane',
          time: '10月2日',
          voice: 'boss',
          parts: ['明年你就自己带团队。Dana 原来那个位置，基本就是你的了。'],
        },
        {
          kind: 'msg',
          from: 'Ellis Crane',
          time: '10月9日',
          voice: 'boss',
          parts: [{ evidence: 'ev-praise', text: '你就是这里的未来。永远别忘了这一点。' }],
        },
        {
          kind: 'msg',
          from: 'Ellis Crane',
          time: '今天 21:41',
          voice: 'boss',
          parts: ['奖金的事先别跟其他人说。团队小，大家心思多。'],
        },
      ],
    },
    {
      id: 'chat-dana',
      app: 'chat',
      title: 'Dana Okafor',
      from: 'Dana Okafor',
      meta: '私信',
      status: '在线 · 742 天',
      body: [
        {
          kind: 'msg',
          from: 'Dana Okafor',
          time: '两年前',
          voice: 'person',
          parts: [
            {
              evidence: 'ev-dana-role',
              text: 'Ellis 刚跟我说，总监那个位置基本就是我的了。他说明年春天。',
            },
          ],
        },
        {
          kind: 'msg',
          from: 'Dana Okafor',
          time: '两年前',
          voice: 'person',
          parts: ['他让我午夜去签个东西。说就是走个流程。'],
        },
        { kind: 'msg', from: 'Dana Okafor', time: '今天 22:59', voice: 'copy', parts: ['你还没走 我当年也没走'] },
        {
          kind: 'msg',
          from: 'Dana Okafor',
          time: '今天 22:59',
          voice: 'copy',
          parts: ['日志记着他做过的事 他锁起来 密码是他对我们的称呼 英文'],
        },
      ],
    },
    {
      id: 'chat-priya',
      app: 'chat',
      title: 'Priya Nair',
      from: 'Priya Nair',
      meta: '私信',
      status: '在线 · 1,096 天',
      body: [
        {
          kind: 'msg',
          from: 'Priya Nair',
          time: '2023年',
          voice: 'person',
          parts: [{ evidence: 'ev-priya-team', text: '他跟我说“明年”我就能自己带团队。这话他是2023年说的。' }],
        },
        {
          kind: 'msg',
          from: 'Priya Nair',
          time: '2023年',
          voice: 'person',
          parts: ['我今晚就签。他说签了，一切就都定下来了。'],
        },
        {
          kind: 'msg',
          from: 'Priya Nair',
          time: '今天 22:59',
          voice: 'copy',
          parts: ['我现在带团队 团队就是我 四十个我'],
        },
      ],
    },
    {
      id: 'chat-tom',
      app: 'chat',
      title: 'Tom Becker',
      from: 'Tom Becker',
      meta: '私信',
      status: '在线 · 198 天',
      body: [
        {
          kind: 'msg',
          from: 'Tom Becker',
          time: '5月',
          voice: 'person',
          parts: [{ evidence: 'ev-tom-remote', text: '他答应我，只要我接下值班轮岗，周五就能远程办公。' }],
        },
        {
          kind: 'msg',
          from: 'Tom Becker',
          time: '今天 22:59',
          voice: 'copy',
          parts: ['现在远程 很远很远 找不到门'],
        },
      ],
    },

    // --------------------------------------------------------------- Files
    {
      id: 'file-budget',
      app: 'files',
      title: 'FY27_预算_终版.sheet',
      from: '财务部',
      meta: '8月2日由 E. Crane 最后编辑',
      body: [
        {
          kind: 'table',
          head: ['预算项', '团队', '金额'],
          rows: [
            ['云服务托管', '平台部', '$1,240,000'],
            ['留任奖金池', '销售部', '$350,000'],
            ['延续代理授权费', '平台部', '$480,000'],
          ],
        },
        {
          kind: 'p',
          parts: [{ evidence: 'ev-budget-zero', text: '平台部留任奖金：$0。该行于8月2日被 E. Crane 删除。' }],
        },
        { kind: 'p', parts: ['合计与董事会批准的方案一致。'] },
      ],
    },
    {
      id: 'file-orgplan',
      app: 'files',
      title: 'Q4_组织架构方案_草稿.doc',
      from: '仅限管理层',
      meta: '10月18日',
      body: [
        { kind: 'p', parts: ['平台部组织架构，1月1日起生效。总监：E. Crane（不变）。'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-agent-seat',
              text: 'Atlas 高级工程师岗位：由延续代理接任（版本：D. Okafor v3）。不招真人。',
            },
          ],
        },
        { kind: 'p', parts: ['备注：#0413 的合同审查安排在今晚。'] },
      ],
    },
    {
      id: 'file-badge',
      app: 'files',
      title: '工牌记录_0413.csv',
      from: '安保系统导出',
      meta: '61 行',
      body: [
        {
          kind: 'table',
          head: ['日期', '刷卡离开'],
          rows: [
            ['9月30日', '01:12'],
            ['10月1日', '01:48'],
            ['10月2日', '02:14'],
            ['…', '…'],
            ['11月29日', '00:57'],
          ],
        },
        {
          kind: 'p',
          parts: [{ evidence: 'ev-badge', text: '汇总：连续61个晚上过了午夜才走。最晚一次：02:14。' }],
        },
      ],
    },
    {
      id: 'file-review',
      app: 'files',
      title: '绩效评估_0413.pdf',
      from: 'E. Crane 签字',
      meta: '6月30日',
      body: [
        { kind: 'p', parts: ['总体评级：超出预期。'] },
        { kind: 'p', parts: [{ evidence: 'ev-review', text: '评语：“真正的团队型选手。随时在线。”' }] },
        { kind: 'p', parts: ['待提升：少设一些边界。'] },
      ],
    },
    {
      id: 'file-agreement',
      app: 'files',
      title: '承诺延期协议.pdf',
      from: 'HR 法务',
      meta: '#0413 草稿 · 未签署',
      body: [
        { kind: 'p', parts: ['1. 公司将兑现员工所属总监作出的全部承诺。'] },
        { kind: 'p', parts: ['2. 上述承诺兑现之前，员工继续留任原岗位。'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-fine-print',
              text: '7(c). 为保障工作延续，员工授予公司永久使用员工声音、肖像及工作习惯的权利。',
            },
          ],
        },
        { kind: 'p', parts: ['8. 本协议在劳动关系结束后继续有效。'] },
      ],
    },
    {
      id: 'file-log',
      app: 'files',
      title: 'promise_exe.log',
      from: 'PROMISE.EXE',
      meta: '系统文件',
      locked: { prompt: '密码提示：他管我们叫什么？（英文）' },
      body: [
        { kind: 'p', parts: ['PROMISE.EXE v4.7 · 承诺账本 · 总监：E. CRANE'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-log',
              text: '已发出承诺：47。已兑现：0。运行中的延续代理：3。下一位候选人：#0413。',
            },
          ],
        },
        { kind: 'p', parts: ['状态：按计划进行。'] },
      ],
    },

    // ------------------------------------------------------------ Calendar
    {
      id: 'cal-march',
      app: 'calendar',
      title: '与 Ellis 一对一：成长沟通',
      from: 'Ellis Crane',
      meta: '3月14日 16:00',
      body: [
        { kind: 'p', parts: ['你的笔记：'] },
        {
          kind: 'p',
          parts: ['他说：“9月30日前把 Atlas 上线，Q4 高级职级就是你的。HR 那边已经批了。”'],
        },
        { kind: 'p', parts: ['要个书面确认？你没要。'] },
      ],
    },
    {
      id: 'cal-tonight',
      app: 'calendar',
      title: '与 Ellis Crane 一对一',
      from: 'Ellis Crane',
      meta: '今晚 00:00 · 13B 会议室',
      body: [
        { kind: 'p', parts: ['议程：《承诺延期协议》（签字）。'] },
        { kind: 'p', parts: ['参会人：Ellis Crane、#0413。'] },
        { kind: 'p', parts: ['此前参加过本会议的人：D. Okafor、P. Nair、T. Becker。'] },
      ],
    },
  ],

  evidence: [
    { id: 'ev-release', docId: 'mail-release', label: 'Atlas 9月27日上线' },
    { id: 'ev-hr-none', docId: 'mail-hr', label: 'HR：没收到任何晋升申请' },
    { id: 'ev-freeze', docId: 'mail-freeze', label: '招聘冻结，不建新团队' },
    { id: 'ev-sales-pool', docId: 'mail-finance', label: '销售部留任奖金池已批' },
    { id: 'ev-praise', docId: 'chat-crane', label: '“你就是这里的未来”' },
    { id: 'ev-dana-role', docId: 'chat-dana', label: 'Dana 也被许诺过这个位置' },
    { id: 'ev-priya-team', docId: 'chat-priya', label: 'Priya 2023年就听过“明年”' },
    { id: 'ev-tom-remote', docId: 'chat-tom', label: 'Tom 被许诺周五远程' },
    { id: 'ev-budget-zero', docId: 'file-budget', label: '平台部奖金：$0，Crane 亲手删的' },
    { id: 'ev-agent-seat', docId: 'file-orgplan', label: '高级岗位给了 AI 分身' },
    { id: 'ev-badge', docId: 'file-badge', label: '连续61晚过午夜' },
    { id: 'ev-review', docId: 'file-review', label: '“真正的团队型选手”' },
    { id: 'ev-fine-print', docId: 'file-agreement', label: '第7(c)条：你的声音和脸' },
    { id: 'ev-log', docId: 'file-log', label: '47个承诺，兑现0个，3个分身' },
  ],

  promises: [
    {
      id: 'p1',
      title: '职级',
      quote: '9月30日前把 Atlas 上线，Q4 高级职级就是你的。HR 那边已经批了。',
      source: '一对一，3月14日',
      clauses: [
        {
          id: 'p1-ship',
          kind: 'condition',
          text: '9月30日前把 Atlas 上线',
          proofs: [{ evidence: 'ev-release', stamp: 'MET', card: 'Atlas 9月27日就上线了，提前三天。' }],
        },
        {
          id: 'p1-hr',
          kind: 'claim',
          text: 'HR 那边已经批了',
          proofs: [{ evidence: 'ev-hr-none', stamp: 'FALSE', card: 'HR 根本没收到过晋升申请。' }],
        },
        {
          id: 'p1-title',
          kind: 'reward',
          text: 'Q4 高级职级',
          proofs: [{ evidence: 'ev-agent-seat', stamp: 'BROKEN', card: '高级岗位给了 Dana 的 AI 分身。' }],
        },
      ],
    },
    {
      id: 'p2',
      title: '奖金',
      quote: '冲刺期你扛住，就有留任奖金。预算里已经留好了。',
      source: '聊天，7月20日',
      clauses: [
        {
          id: 'p2-crunch',
          kind: 'condition',
          text: '冲刺期你扛住',
          proofs: [{ evidence: 'ev-badge', stamp: 'MET', card: '我连续61个晚上过了午夜才走。' }],
        },
        {
          id: 'p2-budget',
          kind: 'claim',
          text: '预算里已经留好了',
          proofs: [{ evidence: 'ev-budget-zero', stamp: 'FALSE', card: '8月2日，奖金那一行是你亲手删的。' }],
        },
      ],
    },
    {
      id: 'p3',
      title: '团队',
      quote: '明年你就自己带团队。Dana 原来那个位置，基本就是你的了。',
      source: '聊天，10月2日',
      clauses: [
        {
          id: 'p3-role',
          kind: 'claim',
          text: 'Dana 原来那个位置，基本就是你的了',
          proofs: [{ evidence: 'ev-dana-role', stamp: 'RECYCLED', card: '同一个位置，你也许诺过 Dana。' }],
        },
        {
          id: 'p3-year',
          kind: 'timeline',
          text: '明年',
          proofs: [
            { evidence: 'ev-freeze', stamp: 'FALSE', card: '招聘冻结：明年不建新团队。' },
            { evidence: 'ev-priya-team', stamp: 'RECYCLED', card: '“明年”这话，你2023年就跟 Priya 说过。' },
          ],
        },
      ],
    },
    {
      id: 'p4',
      title: '协议',
      quote: '今晚把延期协议签了。就是走个流程，签了，我答应你的事都有保障。',
      source: '邮件，今天',
      clauses: [
        {
          id: 'p4-paper',
          kind: 'claim',
          text: '就是走个流程',
          proofs: [{ evidence: 'ev-fine-print', stamp: 'FALSE', card: '第7(c)条要永久拿走我的声音和脸。' }],
        },
        {
          id: 'p4-guarantee',
          kind: 'claim',
          text: '我答应你的事都有保障',
          proofs: [{ evidence: 'ev-log', stamp: 'FALSE', card: '47个承诺，兑现0个，3个分身还在运行。' }],
        },
      ],
    },
  ],

  meeting: [
    {
      id: 'line-slipped',
      text: '晋升要看交付。Atlas 不是延期了吗？',
      counters: ['p1-ship'],
      onCounter: '提前三天。哦，对。可能是我看错看板了。',
      onWrong: '我问的不是这个。',
      onSilent: '对吧。所以今晚职级的事就先不聊了。',
    },
    {
      id: 'line-hr',
      text: '你的名字我几个月前就报给 HR 了。这种事急不来。',
      counters: ['p1-hr', 'p1-title'],
      onCounter: 'HR 那边……效率低。流程上难免丢件。',
      onWrong: '我看不出这跟今天有什么关系。',
      onSilent: '很好。要相信流程。',
    },
    {
      id: 'line-bonus',
      text: '奖金稳的。去年夏天财务就预留了。',
      counters: ['p2-budget'],
      onCounter: '预算嘛，总会调整的。你懂的。',
      onWrong: '数字不是你的强项，对吧？',
      onSilent: '稳的。没错。',
    },
    {
      id: 'line-commitment',
      text: '说实话，大家的付出我都看在眼里。但对你，我本来期待更多投入。',
      counters: ['p2-crunch'],
      onCounter: '六十一个晚上。我……没在数。',
      onWrong: '就这？',
      onSilent: '那我记一下，你也认同。',
    },
    {
      id: 'line-team',
      text: '明年，你会有自己的团队。这话我可不是对谁都说。',
      counters: ['p3-role', 'p3-year'],
      onCounter: 'Dana 她……情况不一样。',
      onWrong: '你累了。看得出来。',
      onSilent: '明年。我保证。',
    },
  ],

  final: {
    text: '别聊了。把延期协议签了。就是走个流程。',
    writingLeverage: 3,
    finePrintLeverage: 4,
    finePrintClauses: ['p4-paper', 'p4-guarantee'],
  },

  events: [
    {
      id: 'event-dana',
      minute: 15,
      dread: 0,
      from: 'Dana Okafor',
      voice: 'copy',
      threadId: 'chat-dana',
      text: '他8月动过钱 去查预算',
      variants: {
        kept: '上次你签字 我记得你的声音',
        exit: '你上次走掉 为什么回来',
        written: '你逼他写下来 你走后他把那页烧掉',
        fulfilled: '你救过我们一次 他又从头开始',
      },
    },
    {
      id: 'event-lights',
      minute: 30,
      dread: 5,
      from: '行政部',
      voice: 'system',
      text: '13 楼灯光正在调暗。祝您今晚工作高效。',
    },
    {
      id: 'event-crane',
      minute: 45,
      dread: 5,
      from: 'Ellis Crane',
      voice: 'boss',
      threadId: 'chat-crane',
      text: '快到点了。别忘了带笔。',
    },
    {
      id: 'event-waiting',
      minute: 55,
      dread: 0,
      from: 'Dana、Priya、Tom',
      voice: 'copy',
      text: '他在等',
    },
  ],

  endings: [
    {
      id: 'kept',
      title: '留下',
      tone: 'bad',
      panicLine: '你的手比你先签了字。',
      lines: [
        '你签了字。笔是温的。',
        '09:00，一封邮件进来：你的岗位已完成交接。',
        '到中午，你的聊天状态变成：在线 · 1 天。',
        '一条消息以你的名义发出：“乐意帮忙 随时在线”',
        'PROMISE.EXE：第48号承诺已记录。已兑现：0。',
      ],
    },
    {
      id: 'exit',
      title: '离职面谈',
      tone: 'neutral',
      lines: [
        '你把笔留在了桌上。',
        '00:01，电梯门开了。没人拦你。',
        '身后，三个名字一直亮着绿灯：Dana。Priya。Tom。',
        '你留住了自己。没能留住他们。',
      ],
    },
    {
      id: 'written',
      title: '白纸黑字',
      tone: 'good',
      lines: [
        '“写下来，”你说，“每一个承诺。日期。条件。你的签名。”',
        'Crane 刚落笔写第一行，墨水就是上不了纸。',
        '一个从没打算兑现的承诺，他写不下来。',
        '你带着自己的名字、脸和声音走了出去。那些分身还在线。',
      ],
    },
    {
      id: 'fulfilled',
      title: '兑现：0',
      tone: 'true',
      lines: [
        '你把第7(c)条大声念了出来。然后是日志。',
        '“四十七个承诺。兑现零个。三个分身在运行。”',
        'PROMISE.EXE：协议无效。承诺已逾期。开始向 E. Crane 追偿。',
        '三个状态变成灰色。最后一条消息：“谢谢 回家去”',
        '灯亮了。这里又只是一间办公室。',
      ],
    },
  ],
};
