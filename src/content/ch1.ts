import type { Chapter, Choice, Line } from '../chapter/types';

/*
 * Chapter 1, "Wrong Number" (English). Draft text: the story task rewrites the words in natural US
 * English. Ids, kinds, numbers, patrol times and transfers are the skeleton that ch1.zh.ts must match.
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
    { image: 'proPhone', caption: 'Three weeks ago: "Customer service in Bangkok. $1,500 a month, flight and room included." At home you made $300.' },
    { image: 'proVan', caption: 'The van left the airport at midnight. Nobody said where.' },
    { image: 'proRiver', caption: 'They took you across a river. On the far bank, the walls had wire on top.' },
    { image: 'proPassport', caption: 'They took your passport and your phone. "You owe us $12,000. Work it off."' },
  ],
  persona: { name: 'Ava Lin', blurb: '34, owns a flower shop in San Francisco. Always traveling. Does not exist.' },
  target: { name: 'Mark Dawson', blurb: '54, retired science teacher, widower. Lonely since Linda died.', place: 'Columbus, Ohio' },
  goals: { boss: 'Take $150,000 from Mark in 8 days.', you: 'Save Mark. Do not get caught.' },
  bigTransferStep: 'd7',
  steps: [
    {
      id: 'd1',
      day: 1,
      when: 'Day 1 · 9:14 PM',
      title: 'Wrong number',
      order: 'Text the number. Pretend you meant to reach a friend named Jessica.',
      ambient: room('Forty people typing. Nobody looks up.'),
      incoming: [],
      choices: [
        follow('Hi Jessica! Still on for dinner Friday? 😊', [mark('Sorry, I think you have the wrong number. I\'m Mark.'), mark('Hope you find Jessica though!')]),
        hint('Hi Jessica! New phone, got your number from a friend of a friend. They say never answer strangers these days lol', [mark('Ha, they\'re right about that. Wrong number though. I\'m Mark.')]),
        warn('Don\'t answer texts like this one. Block this number.', [mark('Uh... okay? Who is this?')]),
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
      title: 'Off the platform',
      order: 'Move him to another chat app, where nobody can report you.',
      ambient: room('The chair at desk 37 is empty. Nobody says why.'),
      incoming: [mark('Morning! Ava, right? Your flower photos made my day.'), mark('Does this app keep logging you out too?')],
      choices: [
        follow('It\'s so buggy! Let\'s switch to my other app, it\'s easier 🌸', [mark('Sure, why not. Added you.')]),
        hint('This app flags people who move chats somewhere else... let\'s move anyway? 🙈', [mark('Flags them? Huh. Well, okay.')]),
        warn('Mark, if anyone online asks you to switch apps, say no. Even me.', [mark('That\'s an odd thing to say. You okay?')]),
      ],
      patrol: [[0, 'far'], [7000, 'near']],
      flag: 'f2',
      timeoutLine: boss('You are slow. Move him.'),
      watchedLine: boss('I am reading over your shoulder.'),
    },
    {
      id: 'd3',
      day: 3,
      when: 'Day 3 · 10:05 PM',
      title: 'Too good to be true',
      order: 'Love-bomb him. Say he is the man you prayed for. Ask about his wife.',
      ambient: room('A thud upstairs. The typing does not stop.'),
      incoming: [mark('Good morning, beautiful. I told my late wife\'s photo about you. Is that crazy?')],
      choices: [
        follow('Not crazy at all. You\'re the kind man I prayed for. Tell me about her? ❤️', [mark('Her name was Linda. Thirty years. I still set out two coffee cups.')]),
        hint('Not crazy ❤️ Here\'s my morning coffee in San Francisco ☕ [photo: the wall clock behind the cup reads 10:05 PM]', [mark('Ha, your clock\'s way off. Or are you up all night?')]),
        warn('Mark, a stranger who loves you this fast wants something. Be careful.', [mark('Wow. Okay. That stung a bit.')]),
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
      order: 'Put on Ava\'s face in the face-swap app. Thirty seconds, smile, blame the connection, hang up.',
      ambient: room('Desk 37 is back. His hand is wrapped in a bloody towel. He does not look at anyone.'),
      incoming: [mark('Can we video chat? Just for a minute. I want to see your smile.')],
      choices: [
        follow('[video call 0:29] Hi Mark! Ugh, the connection... I\'ll call you later, okay? 💕', [mark('Wow. You\'re even prettier than your photos.')]),
        hint('[video call 0:31] You turn your head too far. The face slips, and something pale flickers underneath.', [mark('Your face did something weird there. My camera, I guess?')], 25),
        warn('[video call] You cover the camera and whisper: "This isn\'t my face. Don\'t send anyone money."', [mark('What? The screen went black. Ava?')]),
      ],
      patrol: [[0, 'behind'], [5000, 'near'], [8000, 'far']],
      flag: 'f4',
      timeoutLine: boss('Pick up the call. Smile.'),
      watchedLine: boss('Turn your head like that again and I break your neck.'),
    },
    {
      id: 'd5',
      day: 5,
      when: 'Day 5 · 8:55 PM',
      title: 'Auntie\'s platform',
      order: 'Show him your "aunt\'s" trading app and today\'s profit. Do not ask him to invest. Let him ask.',
      ambient: room('A new notice on the wall: "Missed quota: building C."'),
      incoming: [mark('How was your day? Mine was quiet. Too quiet, since Linda.')],
      choices: [
        follow('My auntie works at a gold trading firm. Her tip made me $42,000 this month! 📈 [screenshot]', [mark('$42,000?! How does that work?')]),
        hint('My auntie\'s app made me $42,000! [screenshot: the logo reads "AURIUM TRDAE"]', [mark('Trdae? Is that a typo in their logo? Ha.')]),
        warn('Mark, when someone you met online shows you profits, it\'s a scam. Every time.', [mark('Even you? Come on.')]),
      ],
      patrol: [[0, 'far'], [3000, 'near'], [6000, 'behind']],
      flag: 'f5',
      timeoutLine: boss('Show him the money. Do it.'),
      watchedLine: boss('That is not the script.'),
    },
    {
      id: 'd6',
      day: 6,
      when: 'Day 6 · 9:20 PM',
      title: 'The first taste',
      order: 'Let him withdraw $300 so he trusts the platform. Then keep him in.',
      ambient: room('The supervisor taps your name on the board with his baton. Twice.'),
      incoming: [mark('Okay, I tried it. Put in $1,000. Up 30% in two days?!'), mark('Can I actually take money out?')],
      choices: [
        follow('Of course! Try withdrawing $300, it\'s instant 💕', [mark('It worked! $300 in my bank. Okay, I\'m a believer.')]),
        hint('Sure, take out $300. The first withdrawal always works 😉', [mark('"The first one always works"? What about the second?')]),
        warn('Take your money out and leave it out, Mark. Please.', [mark('Why would you say that? It\'s working.')]),
      ],
      patrol: [[0, 'behind'], [6000, 'far']],
      flag: 'f6',
      timeoutLine: boss('Let him win a little. Hurry.'),
      watchedLine: boss('One more like that and you go to building C.'),
      transfer: {
        amount: 700,
        sent: [room('Mark leaves $700 on the platform.')],
        refused: [mark('I took the $300 out and closed the account. Something feels off.'), mark('My daughter says I should report it. I think I will.')],
      },
    },
    {
      id: 'd7',
      day: 7,
      when: 'Day 7 · 11:38 PM',
      title: 'Our future',
      order: 'Say Emily is jealous. Push him to move his retirement savings before the "VIP window" closes Friday.',
      ambient: room('Two guards drag the man from desk 52 toward building C. One of his sandals stays in the aisle.'),
      incoming: [mark('Emily says I\'m crazy. She told me to stay away from this app.'), mark('Ava, am I being a fool?')],
      choices: [
        follow('Emily just doesn\'t understand us yet. The VIP window closes Friday, don\'t miss it 💕', [mark('You\'re right. I\'ll move the 401(k) tomorrow. It\'s for us.')]),
        hint('Maybe listen to Emily? Smart girls know things 😊', [mark('She does know things. Let me sleep on it.')], 20),
        warn('Mark, don\'t send it. Call Emily. This is a scam.', [mark('Ava?? Why would you say that?')]),
      ],
      patrol: [[0, 'near'], [3000, 'behind'], [7000, 'near'], [10000, 'far']],
      flag: 'f7',
      timeoutLine: boss('Close him. Tonight.'),
      watchedLine: boss('I saw that.'),
      transfer: {
        amount: 186000,
        sent: [room('Mark transferred $186,000 to the platform.'), boss('Good. Very good.')],
        refused: [mark('I talked to Emily. We called the bank. I\'m not sending anything.'), mark('I\'m reporting this. I\'m sorry, Ava. If that\'s even you.')],
      },
    },
    {
      id: 'd8',
      day: 8,
      when: 'Day 8 · 10:10 PM',
      title: 'The tax',
      order: 'Tell him the 20% "tax" is normal. Say you will cover part. Get the $37,200.',
      ambient: room('The supervisor pulls a chair up behind you and sits down.'),
      incoming: [mark('I tried to withdraw. It says I owe a 20% tax first. $37,200?'), mark('Is that normal?')],
      choices: [
        follow('Totally normal, babe! I\'ll cover part of it. Pay the tax and everything unlocks 💕', [mark('Okay. Sending it now. I trust you.')]),
        hint('Real exchanges just take fees out of your balance... this one is different, it\'s fine 😊', [mark('Wait. Real ones take it out of the balance?')], 20),
        warn('Mark, real exchanges never make you pay to withdraw. The money is gone. Report it.', [mark('...Oh God.')]),
      ],
      patrol: [[0, 'behind']],
      flag: 'f8',
      timeoutLine: boss('I will type it myself, then.'),
      watchedLine: boss('Hands off the keyboard.'),
      transfer: {
        amount: 37200,
        sent: [room('Mark paid $37,200 in "tax". The withdraw button turns gray.')],
        refused: [mark('No. I\'m not paying another cent. I\'m calling the FBI.'), mark('Emily is on her way over.')],
      },
    },
  ],
  flags: [
    { id: 'f1', title: 'A wrong-number text', tip: 'Many scams start with a friendly text to the "wrong" number. Don\'t keep chatting.' },
    { id: 'f2', title: 'Asked to switch apps', tip: 'Scammers move you off dating and social apps, where they could be reported.' },
    { id: 'f3', title: 'Love that comes too fast', tip: 'A stranger who calls you their soulmate within days is grooming you.' },
    { id: 'f4', title: 'A short, glitchy video call', tip: 'Ask them to turn their head or wave a hand in front of their face. Face-swaps smear.' },
    { id: 'f5', title: 'Investment tips from an online friend', tip: 'Never invest on an app that someone you met online sends you.' },
    { id: 'f6', title: 'A small win first', tip: 'Scams let you withdraw a little to win your trust before the big ask.' },
    { id: 'f7', title: 'Pressure to move big money now', tip: '"Act now" and "for our future" are pressure. Talk to family before you move savings.' },
    { id: 'f8', title: 'Pay before you can withdraw', tip: 'Real exchanges take fees from your balance. A "tax" you must pay first means the money is gone.' },
  ],
  endings: [
    {
      id: 'harvest',
      title: 'Harvest',
      lines: [
        'Mark sent $223,900. Everything he had.',
        'The supervisor buys you a cup of instant noodles. Your quota is met.',
        'At 2:13 AM Mark texts: "Goodnight, Ava. Can\'t wait to meet you."',
        'Tomorrow they give you a new number.',
      ],
    },
    {
      id: 'hangup',
      title: 'Hang Up',
      lines: [
        'Mark blocked you and reported the account to the FBI.',
        'He kept every dollar.',
        'At 3:02 AM an unknown number texts your work phone: "Mark told us about you. Are you safe?"',
      ],
      lostLines: [
        'Mark stopped before the last payment and reported it to the FBI.',
        'Some of his money is gone. Not all of it.',
        'At 3:02 AM an unknown number texts your work phone: "Mark told us about you. Are you safe?"',
      ],
    },
    {
      id: 'caught',
      title: 'Building C',
      lines: [
        'The supervisor reads your chat. He does not shout.',
        'He switches off your screen. In the black glass, he is right behind you.',
        '"Tomorrow you go to building C."',
      ],
    },
  ],
  debrief: {
    title: 'How the real scam works',
    actions: [
      'Don\'t keep chatting with a "wrong number".',
      'Never invest on an app a stranger sends you.',
      'Talk to family before you move savings.',
      'If you already paid, report it now, and ignore anyone who offers to recover it for a fee.',
    ],
    report: [
      { label: 'FTC: ReportFraud.ftc.gov', url: 'https://reportfraud.ftc.gov' },
      { label: 'FBI: ic3.gov', url: 'https://www.ic3.gov' },
    ],
  },
  teasers: [
    { id: 'ch2', title: 'Chapter 2: The Recruiter', blurb: 'A text offers $300 a day to rate apps. Just reply YES.' },
    { id: 'ch3', title: 'Chapter 3: Grandma\'s Phone', blurb: 'Her bank calls. Then the "FBI". Then a courier comes for her gold.' },
  ],
};
