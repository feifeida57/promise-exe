import type { Chapter, Choice, Line } from '../chapter/types';

/*
 * Chapter 1, "Wrong Number" (English). Ids, kinds, numbers, patrol times, transfers and the length
 * and speakers of every line array are the skeleton that ch1.zh.ts must match; only the words differ.
 */

const mark = (text: string): Line => ({ from: 'mark', text });
const boss = (text: string): Line => ({ from: 'boss', text });
const room = (text: string): Line => ({ from: 'system', text });

const follow = (text: string, reply: readonly Line[]): Choice => ({ kind: 'follow', text, suspicion: -5, doubt: -3, reply });
const hint = (text: string, reply: readonly Line[], doubt = 15): Choice => ({ kind: 'hint', text, suspicion: 12, doubt, reply });
const warn = (text: string, reply: readonly Line[]): Choice => ({ kind: 'warn', text, suspicion: 35, doubt: 30, reply });

export const chapter: Chapter = {
  id: 'ch1',
  title: 'Chapter 1: Wrong Number',
  prologue: [
    { image: 'proPhone', caption: 'Three weeks ago, a job ad on your phone: "Customer service in Bangkok. $1,500 a month, flight and room included." Back home you made $300.' },
    { image: 'proVan', caption: 'A van met you at the airport after midnight. The driver never said a word, and the city lights ran out.' },
    { image: 'proRiver', caption: 'At dawn they put you on a boat across a river. The walls on the far bank had wire on top.' },
    { image: 'proPassport', caption: 'A man took your passport and your phone. "Welcome to Silver Lotus Tech Park. You owe us $12,000. Work it off."' },
  ],
  persona: { name: 'Ava Lin', blurb: '34, owns a flower shop in San Francisco, always flying somewhere nice. She does not exist.' },
  target: {
    name: 'Mark Dawson',
    blurb: '54, retired high school science teacher. Lost his wife, Linda, two years ago. His daughter Emily is away at college.',
    place: 'Columbus, Ohio',
  },
  goals: { boss: 'Take $150,000 from Mark in 8 days.', you: 'Save Mark. Don\'t get caught.' },
  bigTransferStep: 'd7',
  steps: [
    {
      id: 'd1',
      day: 1,
      when: 'Day 1 · 9:14 PM',
      title: 'Wrong number',
      order: 'Text the number as if you meant to reach a friend named Jessica.',
      ambient: room('Your name is last on the quota board, right under a dried red handprint.'),
      incoming: [],
      choices: [
        follow('Hi Jessica! It\'s Ava from the wine tasting 😊 Are we still on for dinner Friday?', [
          mark('Hi Ava. I think you have the wrong number. I\'m Mark, in Columbus, Ohio. No Jessica here, I\'m afraid.'),
          mark('I hope you find her. Friday dinner is too good to waste on eating alone. Trust me.'),
        ]),
        hint('Hi Jessica! It\'s Ava from the wine tasting 😊 Dinner Friday? Sorry if this is the wrong number again lol, third one today', [
          mark('Wrong number, I\'m afraid. I\'m Mark. Third one today? Somebody is handing out a lot of numbers, Ava.'),
        ]),
        warn('You don\'t know me. Don\'t answer texts like this one. Block this number now.', [mark('Uh... okay? Who is this? Is everything all right?')]),
      ],
      patrol: [[0, 'far']],
      flag: 'f1',
      timeoutLine: boss('Too slow. I sent it for you.'),
      watchedLine: boss('What was that? Delete it.'),
    },
    {
      id: 'd2',
      day: 2,
      when: 'Day 2 · 8:40 PM',
      title: 'Switch apps',
      order: 'Move him to another chat app, where nobody can report your account.',
      ambient: room('The chair at desk 37 is empty, and nobody asks why.'),
      incoming: [
        mark('Good morning! Mark here, your wrong number. Those flower photos you sent beat everything else in my inbox.'),
        mark('Granted, the competition was my dentist and a pizza coupon.'),
      ],
      choices: [
        follow('Haha you\'re funny 😂 My texts keep failing here, can we switch to my other chat app? It\'s so much easier 🌸', [
          mark('Sure, why not. Just downloaded it. I think I did it right!'),
        ]),
        hint('Texting is so public lol, my account keeps getting reported 🙈 Let\'s move to my other app where nobody checks?', [
          mark('Reported? For what, too many flower photos? Okay, downloading it now.'),
        ]),
        warn('Mark, if someone you just met online asks you to switch apps, say no. Even me.', [
          mark('That\'s an odd thing to say about yourself. Are you okay, Ava?'),
        ]),
      ],
      patrol: [[0, 'far'], [7000, 'near']],
      flag: 'f2',
      timeoutLine: boss('Too slow. Move him.'),
      watchedLine: boss('I am reading every word.'),
    },
    {
      id: 'd3',
      day: 3,
      when: 'Day 3 · 10:05 PM',
      title: 'Too good to be true',
      order: 'Love-bomb him: tell him he is the man you prayed for, then ask about his wife.',
      ambient: room('Something heavy hits the floor upstairs, and the typing doesn\'t stop.'),
      incoming: [mark('Good morning, beautiful. I told Linda\'s photo about you this morning. Is that crazy?')],
      choices: [
        follow('Not crazy at all. You\'re the kind of man I\'ve prayed for. Tell me about her? ❤️', [
          mark('Her name was Linda. Thirty-one years. Some mornings I still pour two cups of coffee.'),
        ]),
        hint('Not crazy ❤️ Here\'s my morning coffee in San Francisco ☕ [photo: behind the cup, a wall clock reads 10:05 PM]', [
          mark('Science teacher question: if it\'s morning out there, why does your clock say 10 at night?'),
        ]),
        warn('Mark, when a stranger falls for you this fast, they want something. Please be careful.', [mark('Wow. Okay. That stung a little.')]),
      ],
      patrol: [[0, 'near'], [4000, 'far'], [9000, 'near']],
      flag: 'f3',
      timeoutLine: boss('Answer him. Sweet. Now.'),
      watchedLine: boss('Careful, 41.'),
    },
    {
      id: 'd4',
      day: 4,
      when: 'Day 4 · 9:30 PM',
      title: 'The video call',
      order: 'Wear Ava\'s face in the face-swap app: thirty seconds, smile, blame the connection, hang up.',
      ambient: room('Desk 37 is back, his hand wrapped in a rust-brown bandage, and he won\'t look at anyone.'),
      incoming: [mark('Could we video chat? Just for a minute. I\'d love to see that smile for real.')],
      choices: [
        follow('[video call 0:29] Hi Mark!! Ugh, my connection is so bad here... call you later, okay? 💕', [
          mark('Wow. You\'re even prettier than your pictures. Darn internet.'),
        ]),
        hint('[video call 0:31] You turn your head too far. Ava\'s face slides, and something pale flickers underneath.', [
          mark('Your face did something strange when you turned. My camera, I guess? It\'s older than Emily.'),
        ], 25),
        warn('[video call] You cover the lens and whisper: "This is not my face. Don\'t send anyone money."', [
          mark('What? The screen went black. Ava? Ava?'),
        ]),
      ],
      patrol: [[0, 'behind'], [5000, 'near'], [8000, 'far']],
      flag: 'f4',
      timeoutLine: boss('Pick up the call. Smile.'),
      watchedLine: boss('Turn your head again and I will turn it for you.'),
    },
    {
      id: 'd5',
      day: 5,
      when: 'Day 5 · 8:55 PM',
      title: 'Auntie\'s app',
      order: 'Show him your "auntie\'s" trading app and today\'s profit, and let him be the one to ask.',
      ambient: room('A new notice goes up on the wall: "Missed quota: Building C."'),
      incoming: [mark('How did you sleep? I was up at five again. The house is too quiet since Linda.')],
      choices: [
        follow('Aww I wish I was there 🥺 My auntie got me into gold trading, I made $42,000 this month! 📈 [screenshot]', [
          mark('$42,000? In one month? How does that even work?'),
        ]),
        hint('Aww 🥺 Here\'s some good news to cheer you up: my auntie\'s app made me $42,000! [screenshot: the logo reads "AURIUM TRDAE"]', [
          mark('Congratulations! Though "TRDAE"? A trading company that can\'t spell trade. Ha.'),
        ]),
        warn('Mark, if someone you met online shows you their profits, it\'s a scam. Every single time.', [mark('Even you? Come on, Ava.')]),
      ],
      patrol: [[0, 'far'], [3000, 'near'], [6000, 'behind']],
      flag: 'f5',
      timeoutLine: boss('Show him the money. Now.'),
      watchedLine: boss('That is not the script.'),
    },
    {
      id: 'd6',
      day: 6,
      when: 'Day 6 · 9:20 PM',
      title: 'A taste of winning',
      order: 'Let him withdraw $300 so he trusts the platform, then keep the rest of his money in.',
      ambient: room('The supervisor taps your name on the quota board with his baton, twice.'),
      incoming: [
        mark('Okay, I tried it. Put in $1,000. Up 30% in two days?!'),
        mark('Can I actually take money out, though? Old teacher habit. I like to check the work.'),
      ],
      choices: [
        follow('Of course! Try $300, it\'s instant 💕 Then let the rest keep growing, babe', [
          mark('It worked! $300 in my bank already. Okay, I\'m a believer.'),
        ]),
        hint('Sure, take out $300! The first withdrawal always goes through 😉', [
          mark('"The first one always goes through"? What about the second one?'),
        ]),
        warn('Take all your money out and leave it out, Mark. Please.', [mark('Why would you say that? It\'s working.')]),
      ],
      patrol: [[0, 'behind'], [6000, 'far']],
      flag: 'f6',
      timeoutLine: boss('Let him win a little. Hurry.'),
      watchedLine: boss('One more like that and you go to Building C.'),
      transfer: {
        amount: 700,
        sent: [room('Mark leaves $700 on the platform to keep growing.')],
        refused: [
          mark('I pulled out every cent and closed the account. Something about it felt off.'),
          mark('Emily says I should report it. I think I will.'),
        ],
      },
    },
    {
      id: 'd7',
      day: 7,
      when: 'Day 7 · 11:38 PM',
      title: 'Our future',
      order: 'Call Emily jealous and get his retirement savings in before the "VIP window" closes Friday.',
      ambient: room('Two guards drag the man from desk 52 toward Building C, and one of his sandals stays behind in the aisle.'),
      incoming: [
        mark('Emily says I\'m being crazy. She wants me to stay away from this app.'),
        mark('Ava, am I being a fool?'),
      ],
      choices: [
        follow('You\'re not a fool, babe. Emily just doesn\'t get us yet 💕 The VIP window closes Friday, don\'t let our future slip away', [
          mark('You\'re right. I\'ll move the 401(k) tomorrow. It\'s for us.'),
        ]),
        hint('You\'re no fool 💕 The window closes Friday, but ask Emily first, okay? Family knows best 😊', [
          mark('Family knows best. Linda used to say that. I\'ll talk to Emily and sleep on it.'),
        ], 20),
        warn('Mark, don\'t send it. Call Emily right now. This is a scam.', [mark('Ava?? Why would you say that? I don\'t understand.')]),
      ],
      patrol: [[0, 'near'], [3000, 'behind'], [7000, 'near'], [10000, 'far']],
      flag: 'f7',
      timeoutLine: boss('Close him. Tonight.'),
      watchedLine: boss('I saw that.'),
      transfer: {
        amount: 186000,
        sent: [room('Mark transfers $186,000 to the platform.'), boss('Good. Very good.')],
        refused: [
          mark('I talked to Emily. We called the bank together. I\'m not sending anything.'),
          mark('I\'m reporting this. I\'m sorry, Ava. If that\'s even your name.'),
        ],
      },
    },
    {
      id: 'd8',
      day: 8,
      when: 'Day 8 · 10:10 PM',
      title: 'The tax',
      order: 'Tell him the 20% "tax" is normal, offer to cover part of it, and get the $37,200.',
      ambient: room('The supervisor drags a chair up behind you and sits down.'),
      incoming: [
        mark('I tried to withdraw. It says I owe a 20% tax first. $37,200?'),
        mark('Is that normal? I\'ve never heard of paying the tax before you get the money.'),
      ],
      choices: [
        follow('Totally normal, babe! I\'ll chip in part of it 💕 Pay the tax and everything unlocks', [
          mark('Okay. Sending it now. I trust you.'),
        ]),
        hint('Mine just took the fees out of my balance... but this one\'s different, it\'s fine 😊', [
          mark('Wait. Yours took it out of the balance? Then why can\'t mine?'),
        ], 20),
        warn('Mark, a real exchange never makes you pay to withdraw. The money is gone. Report it.', [
          mark('...Oh God. What have I done?'),
        ]),
      ],
      patrol: [[0, 'behind']],
      flag: 'f8',
      timeoutLine: boss('Then I will type it myself.'),
      watchedLine: boss('Hands off the keyboard.'),
      transfer: {
        amount: 37200,
        sent: [room('Mark pays the $37,200 "tax", and the withdraw button turns gray.')],
        refused: [
          mark('No. I\'m not paying another cent. I\'m calling the FBI.'),
          mark('Emily is driving over right now.'),
        ],
      },
    },
  ],
  flags: [
    { id: 'f1', title: 'A wrong-number text', tip: 'When a stranger texts the "wrong number" and then keeps chatting, stop replying and block the number.' },
    { id: 'f2', title: 'Asked to switch apps', tip: 'Scammers move you off dating and social sites to a private chat app, where they are harder to report.' },
    { id: 'f3', title: 'Love that comes too fast', tip: 'Someone who says they love you within days, before you have ever met, is following a romance scam script.' },
    { id: 'f4', title: 'A short, glitchy video call', tip: 'Video can be faked, so ask them to turn their head or wave a hand across their face, and never send money because of a call.' },
    { id: 'f5', title: 'Investment tips from an online friend', tip: 'Anyone you met online who wants to teach you trading or crypto is a scammer, so never invest on an app they send you.' },
    { id: 'f6', title: 'A small win first', tip: 'Fake platforms let you cash out a little at first, so you trust them with much more.' },
    { id: 'f7', title: 'Pressure to move big money now', tip: 'A deadline like a "VIP window" is pressure, so talk to family or your bank before you move any savings.' },
    { id: 'f8', title: 'Pay before you can withdraw', tip: 'A real exchange takes fees from your balance, so a "tax" you must pay first means the money is already gone.' },
  ],
  endings: [
    {
      id: 'harvest',
      title: 'Harvest',
      lines: [
        'Mark sent $223,900: his savings, his 401(k), and the "tax".',
        'The supervisor sets a cup of instant noodles on your desk. You made quota.',
        'At 2:13 AM Mark texts: "Goodnight, Ava. I can\'t wait to finally meet you."',
        'In the morning, a new number is waiting on your screen.',
      ],
    },
    {
      id: 'hangup',
      title: 'Hang Up',
      lines: [
        'Mark blocked Ava and reported the account to the FBI. He kept every dollar.',
        'At 3:02 AM an unknown number texts your work phone: "Mark told us about you. Are you safe?"',
        'You delete it before anyone sees. At dawn the supervisor moves you to a new desk: "Recruiting. You write the job offers now."',
      ],
      lostLines: [
        'Mark stopped paying and reported the account to the FBI. Some of his money is gone. The rest is still his.',
        'At 3:02 AM an unknown number texts your work phone: "Mark told us about you. Are you safe?"',
        'You delete it before anyone sees. At dawn the supervisor moves you to a new desk: "Recruiting. You write the job offers now."',
      ],
    },
    {
      id: 'caught',
      title: 'Building C',
      lines: [
        'The supervisor reads your chat from the top. He doesn\'t shout.',
        'He switches off your monitor. In the black glass, his face is right behind yours.',
        '"Tomorrow you go to Building C."',
      ],
    },
  ],
  debrief: {
    title: 'How the real scam works',
    actions: [
      'If a stranger texts the "wrong number," don\'t keep chatting. Block the number.',
      'Never invest on an app or site that someone you met online sends you.',
      'Talk to family or your bank before you move savings or a 401(k), and ignore any deadline.',
      'If you already paid, report it now, and ignore anyone who offers to recover your money for a fee.',
    ],
    report: [
      { label: 'FTC: ReportFraud.ftc.gov', url: 'https://reportfraud.ftc.gov' },
      { label: 'FBI: ic3.gov', url: 'https://www.ic3.gov' },
    ],
  },
  teasers: [
    { id: 'ch2', title: 'Chapter 2: The Recruiter', blurb: 'A text offers $300 a day to rate apps from your couch. Just reply YES.' },
    { id: 'ch3', title: 'Chapter 3: Grandma\'s Phone', blurb: 'First her bank calls. Then "the FBI." Then a courier comes for her gold.' },
  ],
};
