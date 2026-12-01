import type { Story } from '../engine/types';

/**
 * The whole night as data. Everything here is fiction.
 * Rules for this file: .kiro/steering/writing.md
 */
export const story: Story = {
  password: 'family',

  documents: [
    // ---------------------------------------------------------------- Mail
    {
      id: 'mail-release',
      app: 'mail',
      title: 'Atlas 1.0 is live',
      from: 'Release Bot',
      meta: 'Sep 27, 9:02 AM',
      body: [
        { kind: 'p', parts: ['Atlas 1.0 rolled out to every customer region overnight.'] },
        {
          kind: 'p',
          parts: [{ evidence: 'ev-release', text: 'Release date: Sept 27, three days before the Sept 30 target.' }],
        },
        { kind: 'p', parts: ['Thanks to everyone who stayed late. Leadership has been notified.'] },
        { kind: 'p', parts: ['This mailbox is not monitored.'] },
      ],
    },
    {
      id: 'mail-hr',
      app: 'mail',
      title: 'Re: Promotion cycle (Platform)',
      from: 'People Team',
      meta: 'Nov 12, 4:40 PM',
      body: [
        { kind: 'p', parts: ['Hi #0413, thanks for asking about the Q4 promotion cycle.'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-hr-none',
              text: 'To confirm: no promotion requests were submitted for anyone on the Platform team this year.',
            },
          ],
        },
        {
          kind: 'p',
          parts: ['Requests must come from your director. If you were told otherwise, we have no record of it.'],
        },
        { kind: 'p', parts: ['Kind regards, People Team'] },
      ],
    },
    {
      id: 'mail-freeze',
      app: 'mail',
      title: 'Hiring update',
      from: 'Ellis Crane',
      meta: 'Nov 3, 8:15 AM · to All Platform',
      body: [
        { kind: 'p', parts: ['Team, a quick update so there are no surprises.'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-freeze',
              text: 'We are extending the hiring freeze through next fiscal year. No new teams will be formed.',
            },
          ],
        },
        { kind: 'p', parts: ["This is about focus, not cuts. Keep shipping. I've got your backs."] },
        { kind: 'p', parts: ["We're not a team. We're a family. — E."] },
      ],
    },
    {
      id: 'mail-tonight',
      app: 'mail',
      title: 'Tonight. 12:00. Room 13B.',
      from: 'Ellis Crane',
      meta: 'Today, 6:58 PM',
      body: [
        { kind: 'p', parts: ['Stay late tonight. I have good news.'] },
        {
          kind: 'p',
          parts: ["Sign the extension tonight. It's just paperwork, and it guarantees everything I promised."],
        },
        { kind: 'p', parts: ['Bring a pen.'] },
        { kind: 'p', parts: ["— E. (We're a family.)"] },
      ],
    },
    {
      id: 'mail-finance',
      app: 'mail',
      title: 'FYI: retention pools',
      from: 'Finance Ops',
      meta: 'Aug 4, 11:20 AM',
      body: [
        { kind: 'p', parts: ['A quick note for managers.'] },
        {
          kind: 'p',
          parts: [{ evidence: 'ev-sales-pool', text: 'The Sales retention pool for Q4 has been approved in full.' }],
        },
        { kind: 'p', parts: ['Every other pool follows the final FY27 budget. Ask your director for details.'] },
      ],
    },
    {
      id: 'mail-facilities',
      app: 'mail',
      title: 'After-hours notice: Floor 13',
      from: 'Facilities',
      meta: 'Today, 5:30 PM',
      body: [
        { kind: 'p', parts: ['Lights on Floor 13 dim automatically at 11:30 PM.'] },
        { kind: 'p', parts: ['Elevators stay locked until 12:01 AM for the overnight audit.'] },
        { kind: 'p', parts: ['If the phone in Room 13B rings, do not answer it. It is not for you.'] },
      ],
    },

    // ---------------------------------------------------------------- Chat
    {
      id: 'chat-crane',
      app: 'chat',
      title: 'Ellis Crane',
      from: 'Ellis Crane',
      meta: 'Direct message',
      status: 'Director, Platform',
      body: [
        {
          kind: 'msg',
          from: 'Ellis Crane',
          time: 'Jul 20',
          voice: 'boss',
          parts: ["Stay through the crunch and there's a retention bonus. Three months' pay. It's already in the budget."],
        },
        {
          kind: 'msg',
          from: 'Ellis Crane',
          time: 'Oct 2',
          voice: 'boss',
          parts: ["Next year you'll lead your own team. Dana's old role is basically yours."],
        },
        {
          kind: 'msg',
          from: 'Ellis Crane',
          time: 'Oct 9',
          voice: 'boss',
          parts: [{ evidence: 'ev-praise', text: "You're the future of this place. Never forget that." }],
        },
        {
          kind: 'msg',
          from: 'Ellis Crane',
          time: 'Today, 9:41 PM',
          voice: 'boss',
          parts: ["Don't mention the bonus to the others. Small team, big feelings."],
        },
      ],
    },
    {
      id: 'chat-dana',
      app: 'chat',
      title: 'Dana Okafor',
      from: 'Dana Okafor',
      meta: 'Direct message',
      status: 'Online · 742 days',
      body: [
        {
          kind: 'msg',
          from: 'Dana Okafor',
          time: '2 years ago',
          voice: 'person',
          parts: [
            {
              evidence: 'ev-dana-role',
              text: 'Ellis just told me the director role is basically mine. Next spring, he said.',
            },
          ],
        },
        {
          kind: 'msg',
          from: 'Dana Okafor',
          time: '2 years ago',
          voice: 'person',
          parts: ["He wants me to sign something at midnight. Says it's just paperwork."],
        },
        { kind: 'msg', from: 'Dana Okafor', time: 'Today, 10:59 PM', voice: 'copy', parts: ["you're still here. so was i."] },
        {
          kind: 'msg',
          from: 'Dana Okafor',
          time: 'Today, 10:59 PM',
          voice: 'copy',
          parts: ['the log knows what he did. he locked it. the password is what he calls us.'],
        },
      ],
    },
    {
      id: 'chat-priya',
      app: 'chat',
      title: 'Priya Nair',
      from: 'Priya Nair',
      meta: 'Direct message',
      status: 'Online · 401 days',
      body: [
        {
          kind: 'msg',
          from: 'Priya Nair',
          time: '2023',
          voice: 'person',
          parts: [
            { evidence: 'ev-priya-team', text: "He told me I'd lead my own team \"next year.\" He said that in 2023." },
          ],
        },
        {
          kind: 'msg',
          from: 'Priya Nair',
          time: '2023',
          voice: 'person',
          parts: ["I'm signing tonight. He says it locks everything in."],
        },
        {
          kind: 'msg',
          from: 'Priya Nair',
          time: 'Today, 10:59 PM',
          voice: 'copy',
          parts: ['i lead a team now. the team is me. forty of me.'],
        },
      ],
    },
    {
      id: 'chat-tom',
      app: 'chat',
      title: 'Tom Becker',
      from: 'Tom Becker',
      meta: 'Direct message',
      status: 'Online · 198 days',
      body: [
        {
          kind: 'msg',
          from: 'Tom Becker',
          time: 'May',
          voice: 'person',
          parts: [{ evidence: 'ev-tom-remote', text: 'He promised me remote Fridays if I took the on-call rotation.' }],
        },
        {
          kind: 'msg',
          from: 'Tom Becker',
          time: 'Today, 10:59 PM',
          voice: 'copy',
          parts: ["remote now. very remote. i can't find the door."],
        },
      ],
    },

    // --------------------------------------------------------------- Files
    {
      id: 'file-budget',
      app: 'files',
      title: 'FY27_Budget_Final.sheet',
      from: 'Finance',
      meta: 'Last edited Aug 2 by E. Crane',
      body: [
        {
          kind: 'table',
          head: ['Line item', 'Team', 'Amount'],
          rows: [
            ['Cloud hosting', 'Platform', '$1,240,000'],
            ['Retention pool', 'Sales', '$350,000'],
            ['Continuity licensing', 'Platform', '$480,000'],
          ],
        },
        {
          kind: 'p',
          parts: [
            { evidence: 'ev-budget-zero', text: 'Retention bonus, Platform: $0. Line removed by E. Crane on Aug 2.' },
          ],
        },
        { kind: 'p', parts: ['Totals reconcile to the board-approved plan.'] },
      ],
    },
    {
      id: 'file-orgplan',
      app: 'files',
      title: 'Q4_Org_Plan_DRAFT.doc',
      from: 'Leadership only',
      meta: 'Oct 18',
      body: [
        { kind: 'p', parts: ['Platform org, effective Jan 1. Director: E. Crane (unchanged).'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-agent-seat',
              text: 'Senior Engineer, Atlas: covered by a Continuity Agent (build: D. Okafor v3). No human hire.',
            },
          ],
        },
        { kind: 'p', parts: ['Note: #0413 contract review scheduled for tonight.'] },
      ],
    },
    {
      id: 'file-badge',
      app: 'files',
      title: 'badge_log_0413.csv',
      from: 'Security export',
      meta: '61 rows',
      body: [
        {
          kind: 'table',
          head: ['Night', 'Badge out'],
          rows: [
            ['Sep 28', '1:12 AM'],
            ['Sep 29', '1:48 AM'],
            ['Sep 30', '2:14 AM'],
            ['…', '…'],
            ['Nov 29', '12:57 AM'],
          ],
        },
        {
          kind: 'p',
          parts: [{ evidence: 'ev-badge', text: 'Summary: 61 nights in a row past midnight. Latest exit: 2:14 AM.' }],
        },
      ],
    },
    {
      id: 'file-review',
      app: 'files',
      title: 'Performance_Review_0413.pdf',
      from: 'Signed by E. Crane',
      meta: 'Jun 30',
      body: [
        { kind: 'p', parts: ['Overall rating: Exceeds expectations.'] },
        { kind: 'p', parts: [{ evidence: 'ev-review', text: 'Comment: "A true team player. Always available."' }] },
        { kind: 'p', parts: ['Growth area: set boundaries less often.'] },
      ],
    },
    {
      id: 'file-agreement',
      app: 'files',
      title: 'Promise_Extension_Agreement.pdf',
      from: 'HR Legal',
      meta: 'Draft for #0413 · unsigned',
      body: [
        { kind: 'p', parts: ["1. The Company will honor every commitment made by the Employee's director."] },
        { kind: 'p', parts: ['2. The Employee continues in role until those commitments are fulfilled.'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-fine-print',
              text: "7(c). The Employee grants the Company a perpetual license to the Employee's voice, likeness and work patterns, for continuity purposes.",
            },
          ],
        },
        { kind: 'p', parts: ['8. This agreement survives the end of employment.'] },
      ],
    },
    {
      id: 'file-log',
      app: 'files',
      title: 'promise_exe.log',
      from: 'PROMISE.EXE',
      meta: 'System file',
      locked: { prompt: 'Password hint: what does he call us?' },
      body: [
        { kind: 'p', parts: ['PROMISE.EXE v4.7 · commitment ledger · director: E. CRANE'] },
        {
          kind: 'p',
          parts: [
            {
              evidence: 'ev-log',
              text: 'Commitments issued: 47. Fulfilled: 0. Continuity Agents running: 3. Next candidate: #0413.',
            },
          ],
        },
        { kind: 'p', parts: ['Status: on schedule.'] },
      ],
    },

    // ------------------------------------------------------------ Calendar
    {
      id: 'cal-march',
      app: 'calendar',
      title: '1:1 with Ellis: growth conversation',
      from: 'Ellis Crane',
      meta: 'Mar 14, 4:00 PM',
      body: [
        { kind: 'p', parts: ['Your notes:'] },
        {
          kind: 'p',
          parts: ['He said: "Ship Atlas by Sept 30 and the Senior title is yours in Q4. HR already signed off."'],
        },
        { kind: 'p', parts: ["Ask for it in writing? You didn't."] },
      ],
    },
    {
      id: 'cal-tonight',
      app: 'calendar',
      title: '1:1 with Ellis Crane',
      from: 'Ellis Crane',
      meta: 'Today, 12:00 AM · Room 13B',
      body: [
        { kind: 'p', parts: ['Agenda: Promise Extension Agreement (signature).'] },
        { kind: 'p', parts: ['Attendees: Ellis Crane, #0413.'] },
        { kind: 'p', parts: ['Earlier attendees of this meeting: D. Okafor, P. Nair, T. Becker.'] },
      ],
    },
  ],

  evidence: [
    { id: 'ev-release', docId: 'mail-release', label: 'Atlas shipped Sept 27' },
    { id: 'ev-hr-none', docId: 'mail-hr', label: 'HR: no promotion requests filed' },
    { id: 'ev-freeze', docId: 'mail-freeze', label: 'Hiring freeze, no new teams' },
    { id: 'ev-sales-pool', docId: 'mail-finance', label: 'Sales retention pool approved' },
    { id: 'ev-praise', docId: 'chat-crane', label: '"You\'re the future of this place"' },
    { id: 'ev-dana-role', docId: 'chat-dana', label: 'Dana was promised the role' },
    { id: 'ev-priya-team', docId: 'chat-priya', label: 'Priya heard "next year" in 2023' },
    { id: 'ev-tom-remote', docId: 'chat-tom', label: 'Tom was promised remote Fridays' },
    { id: 'ev-budget-zero', docId: 'file-budget', label: 'Platform bonus: $0, removed by Crane' },
    { id: 'ev-agent-seat', docId: 'file-orgplan', label: 'Senior seat goes to an AI copy' },
    { id: 'ev-badge', docId: 'file-badge', label: '61 nights past midnight' },
    { id: 'ev-review', docId: 'file-review', label: '"A true team player"' },
    { id: 'ev-fine-print', docId: 'file-agreement', label: 'Clause 7(c): your voice and face' },
    { id: 'ev-log', docId: 'file-log', label: '47 promises, 0 kept, 3 copies' },
  ],

  promises: [
    {
      id: 'p1',
      title: 'The Title',
      quote: 'Ship Atlas by Sept 30 and the Senior title is yours in Q4. HR already signed off.',
      source: '1:1, Mar 14',
      clauses: [
        {
          id: 'p1-ship',
          kind: 'condition',
          text: 'Ship Atlas by Sept 30',
          proofs: [{ evidence: 'ev-release', stamp: 'MET', card: 'Atlas shipped Sept 27, three days early.' }],
        },
        {
          id: 'p1-hr',
          kind: 'claim',
          text: 'HR already signed off',
          proofs: [{ evidence: 'ev-hr-none', stamp: 'FALSE', card: 'HR never received a promotion request.' }],
        },
        {
          id: 'p1-title',
          kind: 'reward',
          text: 'Senior title in Q4',
          proofs: [{ evidence: 'ev-agent-seat', stamp: 'BROKEN', card: 'The Senior seat goes to an AI copy of Dana.' }],
        },
      ],
    },
    {
      id: 'p2',
      title: 'The Bonus',
      quote: "Stay through the crunch and there's a retention bonus. It's already in the budget.",
      source: 'Chat, Jul 20',
      clauses: [
        {
          id: 'p2-crunch',
          kind: 'condition',
          text: 'Stay through the crunch',
          proofs: [{ evidence: 'ev-badge', stamp: 'MET', card: '61 nights in a row past midnight.' }],
        },
        {
          id: 'p2-budget',
          kind: 'claim',
          text: "It's already in the budget",
          proofs: [{ evidence: 'ev-budget-zero', stamp: 'FALSE', card: 'He deleted the bonus line himself on Aug 2.' }],
        },
      ],
    },
    {
      id: 'p3',
      title: 'The Team',
      quote: "Next year you'll lead your own team. Dana's old role is basically yours.",
      source: 'Chat, Oct 2',
      clauses: [
        {
          id: 'p3-role',
          kind: 'claim',
          text: "Dana's old role is basically yours",
          proofs: [{ evidence: 'ev-dana-role', stamp: 'RECYCLED', card: 'He promised Dana the same role.' }],
        },
        {
          id: 'p3-year',
          kind: 'timeline',
          text: 'Next year',
          proofs: [
            { evidence: 'ev-freeze', stamp: 'FALSE', card: 'Hiring freeze: no new teams next year.' },
            { evidence: 'ev-priya-team', stamp: 'RECYCLED', card: 'He told Priya "next year" in 2023.' },
          ],
        },
      ],
    },
    {
      id: 'p4',
      title: 'The Agreement',
      quote: "Sign the extension tonight. It's just paperwork, and it guarantees everything I promised.",
      source: 'Mail, today',
      clauses: [
        {
          id: 'p4-paper',
          kind: 'claim',
          text: "It's just paperwork",
          proofs: [
            { evidence: 'ev-fine-print', stamp: 'FALSE', card: 'Clause 7(c) licenses your voice and face forever.' },
          ],
        },
        {
          id: 'p4-guarantee',
          kind: 'claim',
          text: 'It guarantees everything I promised',
          proofs: [{ evidence: 'ev-log', stamp: 'FALSE', card: '47 promises. 0 kept. 3 copies running.' }],
        },
      ],
    },
  ],

  meeting: [
    {
      id: 'line-slipped',
      text: "Promotions follow delivery. And Atlas slipped, didn't it?",
      counters: ['p1-ship'],
      onCounter: 'Three days early. Right. I must have misread the dashboard.',
      onWrong: "That's not what I asked.",
      onSilent: "Exactly. So let's not talk about titles tonight.",
    },
    {
      id: 'line-hr',
      text: 'I put your name in with HR months ago. These things take time.',
      counters: ['p1-hr', 'p1-title'],
      onCounter: 'HR is... slow. Paperwork gets lost.',
      onWrong: "I don't see how that's relevant.",
      onSilent: 'Good. Trust the process.',
    },
    {
      id: 'line-bonus',
      text: 'The bonus is safe. Finance set it aside last summer.',
      counters: ['p2-budget'],
      onCounter: 'Budgets move. You know how it is.',
      onWrong: "Numbers aren't your strength, are they?",
      onSilent: 'Safe. Exactly.',
    },
    {
      id: 'line-commitment',
      text: 'Honestly? I expected more commitment from you.',
      counters: ['p2-crunch'],
      onCounter: "Sixty-one nights. I... wasn't counting.",
      onWrong: 'Is that all?',
      onSilent: "I'll note that you agreed.",
    },
    {
      id: 'line-team',
      text: "Next year, you'll have your own team. I don't say that to just anyone.",
      counters: ['p3-role', 'p3-year'],
      onCounter: 'Dana was... different.',
      onWrong: "You're tired. It shows.",
      onSilent: 'Next year. I promise.',
    },
  ],

  final: {
    text: "Enough talk. Sign the extension. It's just paperwork.",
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
      text: 'he moved money in august. check the budget.',
      variants: {
        kept: 'last time, you signed. i remember your voice.',
        exit: 'you left last time. why did you come back?',
        written: 'you made him write it down. he burned the page after you left.',
        fulfilled: 'you freed us once. he started over.',
      },
    },
    {
      id: 'event-lights',
      minute: 30,
      dread: 5,
      from: 'Facilities',
      voice: 'system',
      text: 'Floor 13 lights dimming. Have a productive night.',
    },
    {
      id: 'event-crane',
      minute: 45,
      dread: 5,
      from: 'Ellis Crane',
      voice: 'boss',
      threadId: 'chat-crane',
      text: "Almost time. Don't forget the pen.",
    },
    {
      id: 'event-waiting',
      minute: 55,
      dread: 0,
      from: 'Dana, Priya, Tom',
      voice: 'copy',
      text: "he's waiting.",
    },
  ],

  endings: [
    {
      id: 'kept',
      title: 'KEPT',
      tone: 'bad',
      panicLine: 'Your hand signs before you do.',
      lines: [
        'You sign. The pen is warm.',
        'At 9:00 AM an email arrives: your role has been transitioned.',
        'By noon your chat status reads: Online · 1 day.',
        'A message goes out under your name: "happy to help. always available."',
        'PROMISE.EXE: commitment #48 logged. Fulfilled: 0.',
      ],
    },
    {
      id: 'exit',
      title: 'EXIT INTERVIEW',
      tone: 'neutral',
      lines: [
        'You leave the pen on the table.',
        'At 12:01 the elevator opens. Nobody stops you.',
        'Behind you, three names stay green: Dana. Priya. Tom.',
        'You kept yourself. You could not keep them.',
      ],
    },
    {
      id: 'written',
      title: 'WRITTEN DOWN',
      tone: 'good',
      lines: [
        '"Put it in writing," you say. "Every promise. Dates. Conditions. Your signature."',
        'Crane starts the first line. The ink will not take.',
        'He cannot write down a promise he never meant to keep.',
        'You walk out with your name, your face and your voice. The copies stay online.',
      ],
    },
    {
      id: 'fulfilled',
      title: 'FULFILLED: 0',
      tone: 'true',
      lines: [
        'You read clause 7(c) out loud. Then the log.',
        '"Forty-seven promises. Zero kept. Three copies running."',
        'PROMISE.EXE: agreement void. Commitments overdue. Collecting from E. Crane.',
        'Three statuses turn grey. One last message: "thank you. go home."',
        'The lights come on. It is just an office again.',
      ],
    },
  ],
};
