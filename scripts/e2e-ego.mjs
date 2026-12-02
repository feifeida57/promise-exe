// End-to-end run of the built game in Ego Lite. Start it with `npm run e2e`.
// It serves dist/ on 127.0.0.1 while it runs, plays three nights, checks what unit tests cannot see
// (themes, reduced effects, Your Ledger, audio start, network, page errors) and saves screenshots.
const ROOT = '__ROOT__';
const SHOTS = `${ROOT}/docs/screenshots`;
const http = await import('node:http');
const fs = await import('node:fs/promises');
const path = await import('node:path');

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const dist = path.join(ROOT, 'dist');
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    let file = path.join(dist, decodeURIComponent(url.pathname));
    if (!file.startsWith(dist)) {
      res.writeHead(403).end();
      return;
    }
    if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');
    const body = await fs.readFile(file);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;
await fs.mkdir(SHOTS, { recursive: true });

const task = await taskSpace('promise-exe e2e');
const page = task.page('p1');
const log = [];
const failures = [];
const cdpEvents = [];

const check = (ok, what) => {
  log.push(`${ok ? 'ok  ' : 'FAIL'} ${what}`);
  if (!ok) failures.push(what);
};
const collect = async () => cdpEvents.push(...(await page.events()));
const shot = async (name) => {
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const click = async (selector, label) => {
  await page.waitForSelector(selector, { timeout: 8000 });
  await page.click(selector, label ? { label } : undefined);
};
const bodyText = () => page.evaluate(() => document.body.innerText);
const rootData = () => page.evaluate(() => ({ ...document.documentElement.dataset }));
const animationOf = (selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    return el ? getComputedStyle(el).animationName : null;
  }, selector);
// WCAG contrast of an element's text against its own face, with its opacity applied over what is behind it.
const contrastOf = (selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return 0;
    // Computed colors come as rgb()/rgba(), or as color(srgb r g b / a) in 0..1 for color-mix().
    // Mid-transition Chrome may report oklab(); call this only once transitions have settled.
    const rgba = (value) => {
      const n = (value.match(/[\d.]+/g) ?? []).map(Number);
      const a = n.length > 3 ? n[3] : 1;
      if (value.startsWith('rgb')) return { c: n.slice(0, 3), a };
      if (value.startsWith('color(srgb')) return { c: n.slice(0, 3).map((v) => v * 255), a };
      throw new Error(`contrastOf cannot read the color ${value}`);
    };
    const over = (top, a, base) => top.map((v, i) => v * a + base[i] * (1 - a));
    const lum = (c) => {
      const [r, g, b] = c.map((v) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    let backdrop = [0, 0, 0];
    for (let node = el.parentElement; node; node = node.parentElement) {
      const bg = rgba(getComputedStyle(node).backgroundColor);
      if (bg.a >= 0.8) {
        backdrop = bg.c;
        break;
      }
    }
    const style = getComputedStyle(el);
    const opacity = Number(style.opacity);
    const fill = rgba(style.backgroundColor);
    const face = over(over(fill.c, fill.a, backdrop), opacity, backdrop);
    const ink = over(rgba(style.color).c, opacity, backdrop);
    const [hi, lo] = [lum(ink), lum(face)].sort((a, b) => b - a);
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 10) / 10;
  }, selector);
const talkTop = () => page.evaluate(() => Math.round(document.querySelector('.talk-top').getBoundingClientRect().top));
// An SVG <image> has no load state of its own: decode the same file in an <img>.
const imageLoads = (selector) =>
  page.evaluate(async (s) => {
    const el = document.querySelector(s);
    if (!el) return false;
    const img = new Image();
    img.src = new URL(el.getAttribute('href') ?? '', document.baseURI).href;
    try {
      await img.decode();
      return img.naturalWidth > 0;
    } catch {
      return false;
    }
  }, selector);
// Vertical scale of an element's current transform (1 when it has none).
const scaleYOf = (selector) =>
  page.evaluate((s) => {
    const t = getComputedStyle(document.querySelector(s)).transform;
    return t === 'none' ? 1 : new DOMMatrix(t).d;
  }, selector);
const openApp = (name) => click(`css=.dock-btn:has-text("${name}")`);
// R11.4: Latin words left on a Chinese screen, apart from names, the logo, the product, file names,
// the password and acronyms that Chinese offices write in Latin letters. Case is ignored, since CSS
// shows some names in capitals.
const KEPT_LATIN = ['promise.exe', 'promise_exe.log', 'hollowmere', 'ellis', 'crane', 'dana', 'okafor', 'priya', 'nair', 'tom', 'becker', 'atlas', 'family', '.sheet', '.doc', '.csv', '.pdf', 'english'];
const englishLeft = (text) => {
  let rest = text.toLowerCase();
  for (const word of KEPT_LATIN) rest = rest.split(word).join(' ');
  return [...new Set(rest.match(/[a-z]{3,}/g) ?? [])];
};
const read = async (app, docTitle, clipText) => {
  await openApp(app);
  await click(`css=.doc-item:has-text("${docTitle}")`);
  if (clipText) await click(`css=.clip:has-text("${clipText}")`, 'Clip evidence');
};
const pin = async (clause, chip) => {
  await click(`css=.clause:has-text("${clause}")`, 'Pick a clause');
  await click(`css=.chip:has-text("${chip}")`, 'Pick evidence');
  await click('css=.pin-bar .btn', 'Pin it');
};
const goToRoom = async () => {
  await click('css=.topbar-actions .btn:has-text("Room 13B")');
  await click('css=.topbar-actions .btn:has-text("Click again")', 'Go to the meeting');
  await page.waitForSelector('css=.meeting');
};
const staySilent = async (times) => {
  for (let i = 0; i < times; i++) await click('css=.btn:has-text("Stay silent")');
};
const wrongPins = async (clauses) => {
  await openApp('Ledger');
  for (const clause of clauses) await pin(clause, 'Sales retention pool');
};

try {
  await page.cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await page.goto(base, { timeout: 30000 });
  await page.evaluate(() => localStorage.clear());
  await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await page.reload({ timeout: 30000 });
  await page.waitForSelector('css=.title-logo');
  await page.events(); // drop events from before this run
  await page.cdp('Runtime.enable');
  await page.cdp('WebAudio.enable').catch(() => log.push('note WebAudio CDP domain not available'));
  check((await rootData()).effects === 'reduced', 'R1.3 the OS reduced-motion setting turns effects off');
  await page.cdp('Emulation.setEmulatedMedia', { features: [] });
  await page.waitForFunction(() => document.documentElement.dataset.effects === 'full', undefined, { timeout: 5000 }).catch(() => {});
  check((await rootData()).effects === 'full', 'effects are full by default');

  // Sound off keeps this run silent and exercises the toggle. The audio engine still starts, muted.
  await click("loc=role:checkbox[name='Sound']", 'Turn sound off');
  const soundOn = await page.evaluate(
    () => [...document.querySelectorAll('.toggle')].find((l) => l.textContent.trim() === 'Sound')?.querySelector('input')?.checked,
  );
  check(soundOn === false, 'R1.1 the sound toggle switches off');
  await shot('01-title');

  // ---------------------------------------------------------------- night 1: FULFILLED: 0
  await click('css=.btn:has-text("Begin shift")', 'Begin the shift');
  await page.waitForSelector('css=.desktop');
  check(
    await page.evaluate(() =>
      [...document.querySelectorAll('.dock-foot span')].every(
        (s) => s.getBoundingClientRect().height < 1.5 * parseFloat(getComputedStyle(s).lineHeight),
      ),
    ),
    'the meeting note in the sidebar keeps each line whole',
  );
  await read('Mail', 'Atlas 1.0 is live', 'Release date');
  await shot('02-desktop-mail');
  await read('Mail', 'Promotion cycle', 'no promotion requests');
  await read('Mail', 'Hiring update', 'hiring freeze');
  await read('Chat', 'Dana Okafor', 'director role is basically mine');
  await shot('03-chat-copy');
  await read('Files', 'FY27_Budget_Final', 'Retention bonus, Platform');
  await read('Files', 'Q4_Org_Plan_DRAFT', 'Continuity Agent');
  await read('Files', 'badge_log_0413', '61 nights in a row');
  await read('Files', 'Promise_Extension_Agreement', 'perpetual license');
  await click('css=.doc-item:has-text("promise_exe.log")');
  await page.fill('#lock-input', 'Family');
  await click('css=.lock .btn', 'Unlock the log');
  await page.waitForSelector('css=.clip:has-text("Commitments issued")');
  const logMeta = await page.evaluate(() => ({
    head: document.querySelector('.doc-sub')?.textContent ?? '',
    list: document.querySelector('.doc-item.active .doc-meta')?.textContent ?? '',
  }));
  check(
    logMeta.head.endsWith('· unlocked') && logMeta.list.endsWith('· unlocked'),
    `R2.5 once unlocked, the log no longer says locked (${JSON.stringify(logMeta)})`,
  );
  await click('css=.clip:has-text("Commitments issued")', 'Clip evidence');
  await shot('04-log-unlocked');

  await openApp('Ledger');
  for (const [clause, chip] of [
    ['Ship Atlas by Sept 30', 'Atlas shipped Sept 27'],
    ['HR already signed off', 'HR: no promotion requests'],
    ['Senior title in Q4', 'Senior seat goes to an AI copy'],
    ['Stay through the crunch', '61 nights past midnight'],
    ['already in the budget', 'Platform bonus'],
    ["Dana's old role", 'Dana was promised the role'],
    ['Next year', 'Hiring freeze, no new teams'],
    ['just paperwork', 'Clause 7(c)'],
    ['guarantees everything', '47 promises'],
  ]) {
    await pin(clause, chip);
  }
  check((await page.evaluate(() => document.querySelector('.badge--ledger')?.textContent)) === '9/9', 'R3.2 all 9 clauses stamped');
  await page.evaluate(() => document.querySelector('.ledger')?.scrollTo(0, 0));
  await shot('05-ledger-stamped');

  await goToRoom();
  check(
    await page.evaluate(
      () =>
        document.querySelector('.scene .scene-crane path') !== null &&
        document.querySelector('.scene .crane-mask image') !== null &&
        document.querySelector('.scene-paper') === null,
    ),
    'meeting: Crane sits against the blinds in his Noh mask, no agreement on the desk yet',
  );
  check(await imageLoads('.scene .crane-mask image'), 'meeting: the mask photo loads from the build');
  check((await scaleYOf('.scene .crane-mask')) === 1, 'meeting: at first the mask faces you level');
  check(
    (await page.evaluate(() => document.querySelectorAll('.toast').length)) === 0,
    'meeting: notices from the Ledger are cleared when you walk in early',
  );
  await shot('06-meeting');
  const firstTop = await talkTop();
  for (const [i, card] of [
    'Atlas shipped Sept 27, three days early.',
    'HR never received a promotion request.',
    'He deleted the bonus line himself',
    '61 nights in a row past midnight.',
    'He promised Dana the same role.',
  ].entries()) {
    await page.waitForSelector(`text=${i + 1} / 5`, { timeout: 8000 });
    await click(`css=.card:has-text("${card}")`, 'Present a card');
    if (i === 0) {
      await page.waitForTimeout(1600); // the tilt eases in over 1.4 s
      check((await scaleYOf('.scene--cracked .crane-mask')) < 0.98, 'meeting: a counter that lands tips his mask down');
    }
  }
  await page.waitForSelector('css=.final');
  const finalTop = await talkTop();
  check(Math.abs(firstTop - finalTop) <= 2, `meeting: the top row stays put from the first line to the pen (${firstTop} → ${finalTop})`);
  check((await page.evaluate(() => document.querySelectorAll('.pip.on').length)) === 5, 'R5.2 five lines countered');
  check(await page.evaluate(() => document.querySelector('.scene-paper') !== null), 'final offer: the agreement lies on his desk');
  check(
    await page.evaluate(() => [...document.querySelectorAll('.choice')].every((b) => !b.disabled)),
    'R6.2 all four choices open with full leverage',
  );
  await shot('07-final-choice');
  await click('css=.choice:has-text("Read the fine print aloud")', 'Read the fine print');
  await page.waitForSelector('css=.ending');
  await page.waitForTimeout(5200);
  check((await bodyText()).includes('FULFILLED: 0'), 'ending FULFILLED: 0');
  await shot('08-ending-fulfilled');

  // ---------------------------------------------------------------- Your Ledger
  await click('css=.btn:has-text("Your Ledger")', 'Open Your Ledger');
  await page.waitForSelector('css=.your-ledger');
  await click('css=.btn:has-text("Try Crane")', 'Load the example');
  const example = await page.evaluate(() => ({
    rating: document.querySelector('.rating')?.textContent,
    flags: [...document.querySelectorAll('.yl-flags b')].map((b) => b.textContent),
  }));
  check(
    example.rating === 'SHAKY' && example.flags.join(',') === 'Spoken only,No witness',
    `R8.2 R8.5 the example reads SHAKY with two flags (${JSON.stringify(example)})`,
  );
  await shot('09-your-ledger-example');
  await click('css=.btn:has-text("Clear")');
  await page.fill('#yl-who', 'Sam Lee');
  await page.fill('#yl-what', 'A raise, probably');
  await page.fill('#yl-when', 'soon');
  await page.fill('#yl-condition', 'if things go well');
  await click("loc=role:checkbox[name*='sign something']", 'They want a signature');
  const hollow = await page.evaluate(() => ({
    rating: document.querySelector('.rating')?.textContent,
    email: document.querySelector('#yl-email')?.value ?? '',
  }));
  check(hollow.rating === 'HOLLOW', `R8.2 a vague spoken promise that wants a signature reads HOLLOW (${hollow.rating})`);
  check(
    hollow.email.includes('Hi Sam Lee,') && hollow.email.includes('Before I sign anything'),
    'R8.3 the email greets the person and asks for the document before signing',
  );
  check(!(await page.evaluate(() => JSON.stringify({ ...localStorage }))).includes('A raise, probably'), 'R8.4 Your Ledger input is not stored');
  await click('css=.btn:has-text("Copy email")', 'Copy the email');
  await shot('10-your-ledger-hollow');
  await click('css=.btn:has-text("Back")');
  await page.waitForSelector('css=.ending');

  // ---------------------------------------------------------------- night 2: full effects, panic, KEPT
  await click('css=.btn:has-text("Begin night #2")', 'Begin night two');
  await page.waitForSelector('css=.desktop');
  await read('Mail', 'retention pools', 'Sales retention pool');
  await wrongPins(['Ship Atlas by Sept 30', 'HR already signed off', 'Senior title in Q4', 'Stay through the crunch']);
  await read('Mail', 'Hiring update');
  await read('Chat', 'Dana Okafor');
  check((await bodyText()).includes('you freed us once. he started over.'), 'R7.2 on night 2 the AI copy remembers the last ending');
  await wrongPins(['already in the budget']);
  await read('Mail', 'Tonight. 12:00');
  await page.waitForFunction(() => document.documentElement.dataset.dread === 'dread', undefined, { timeout: 5000 }).catch(() => {});
  check((await rootData()).dread === 'dread', 'R4.5 five wrong pins reach the dread band');
  check(
    (await animationOf('.desktop')) === 'flicker' && (await animationOf('.window')) === 'jitter',
    'full effects: the desktop flickers and the window jitters',
  );
  check(
    await page.evaluate(
      () =>
        document.querySelector('.reflection-glare .reflection-glow') !== null &&
        document.querySelector('.reflection-figure') === null,
    ),
    'dread: the window glows in the screen, nobody in the reflection yet',
  );
  const meter = await page.evaluate(() => ({
    name: document.querySelector('.dread-label')?.textContent,
    band: document.querySelector('.dread-band')?.textContent,
  }));
  check(meter.band !== meter.name, `dread: the band label is not the meter's own name (${JSON.stringify(meter)})`);
  await shot('11-band-dread');
  await wrongPins(["Dana's old role", 'Next year']);
  await openApp('Files');
  await click('css=.doc-item:has-text("promise_exe.log")');
  await page.fill('#lock-input', 'team');
  await click('css=.lock .btn', 'Wrong password');
  await click('css=.doc-item:has-text("Performance_Review_0413")');
  const panic = await page.evaluate(() => ({
    band: document.documentElement.dataset.dread,
    decay: document.querySelectorAll('.decay').length,
  }));
  check(panic.band === 'panic' && panic.decay > 0, `R4.5 the panic band decays text (${JSON.stringify(panic)})`);
  check(
    (await page.evaluate(() => document.querySelector('.reflection--panic mask .reflection-figure path') !== null)) &&
      (await animationOf('.reflection--panic .reflection-glare')) === 'reflect-surge',
    'panic: someone stands in the reflection, and it surges now and then',
  );
  check(await imageLoads('.reflection--panic .reflection-face image'), 'panic: his pale mask shows in the reflection');
  await shot('12-band-panic');
  await openApp('Ledger');
  const waitingPin = await contrastOf('.pin-bar .btn');
  await click('css=.topbar-actions .btn:has-text("Room 13B")', 'Arm the room button');
  await page.waitForTimeout(400); // let the button's color transition finish
  const armedRoom = await contrastOf('.topbar-actions .btn.danger');
  await page.evaluate(() => document.activeElement?.blur());
  check(
    waitingPin >= 4.5 && armedRoom >= 4.5,
    `panic: the waiting Pin button and the room confirm stay readable (contrast ${waitingPin} and ${armedRoom}, need 4.5)`,
  );
  await wrongPins(['just paperwork']);
  await page.waitForSelector('css=.meeting');
  check((await bodyText()).includes("You don't remember walking here"), 'R4.4 dread 100 forces the meeting');
  check(
    await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.crane-pose')).transform).a > 1.05),
    'panic: in the meeting he sits closer',
  );
  await shot('13-meeting-panic');
  await staySilent(5);
  const locked = await page.evaluate(() => [...document.querySelectorAll('.choice')].filter((b) => b.disabled).length);
  check(
    locked === 2 && (await bodyText()).includes('both cards from The Agreement'),
    'R6.2 locked choices stay visible but disabled, and say what they need',
  );
  await click('css=.choice:has-text("Sign it")', 'Sign');
  await page.waitForSelector('css=.ending');
  await page.waitForTimeout(4500);
  check((await bodyText()).includes('KEPT'), 'ending KEPT');
  await shot('14-ending-kept');

  // ---------------------------------------------------------------- night 3: reduced effects, EXIT INTERVIEW
  await click('css=.btn:has-text("Title screen")');
  await page.waitForSelector('css=.title-logo');
  check(
    await page.evaluate(() => [...document.querySelectorAll('.title-actions .btn')].some((b) => b.textContent.includes('Your Ledger'))),
    'R8.1 the title offers Your Ledger after an ending',
  );
  await click("loc=role:checkbox[name*='Reduce effects']", 'Reduce effects');
  await click('css=.btn:has-text("Begin night #3")', 'Begin night three');
  await page.waitForSelector('css=.desktop');
  await read('Mail', 'retention pools', 'Sales retention pool');
  await wrongPins(['Ship Atlas by Sept 30', 'HR already signed off', 'Senior title in Q4', 'Stay through the crunch', 'already in the budget']);
  // The theme updates after the render; wait for it instead of reading too early.
  await page.waitForFunction(() => document.documentElement.dataset.dread === 'dread', undefined, { timeout: 5000 }).catch(() => {});
  const reduced = { root: await rootData(), desktop: await animationOf('.desktop'), window: await animationOf('.window') };
  check(
    reduced.root.effects === 'reduced' && reduced.root.dread === 'dread' && reduced.desktop === 'none' && reduced.window === 'none',
    `R1.3 reduce effects: no flicker or shake at the dread band (${JSON.stringify(reduced)})`,
  );
  await goToRoom();
  await staySilent(5);
  await click('css=.choice:has-text("Walk out")', 'Walk out');
  await page.waitForSelector('css=.ending');
  check(
    (await page.evaluate(() => getComputedStyle(document.querySelector('.ending-lines p')).opacity)) === '1',
    'reduce effects: ending text shows at once',
  );
  check((await bodyText()).includes('EXIT INTERVIEW'), 'ending EXIT INTERVIEW');
  check((await page.evaluate(() => document.querySelectorAll('.gallery-item.is-found').length)) === 3, 'gallery shows 3 of 4 endings');
  await shot('15-ending-exit-reduced');

  // R11: the same game in Chinese, picked from the address bar.
  await page.goto(`${base}?lang=zh`, { timeout: 30000 });
  await page.waitForSelector('css=.title-screen');
  const zhTitle = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    pressed: document.querySelector('.title-screen [aria-pressed="true"]')?.textContent ?? '',
    begin: document.querySelector('.title-actions .btn.primary')?.textContent ?? '',
    text: document.body.innerText,
  }));
  check(
    zhTitle.lang === 'zh-CN' && zhTitle.pressed === '中文' && zhTitle.begin.startsWith('开始'),
    `R11.2 ?lang=zh opens the title screen in Chinese (${zhTitle.lang}, ${zhTitle.pressed}, ${zhTitle.begin})`,
  );
  const titleLeft = englishLeft(zhTitle.text);
  check(titleLeft.length === 0, `R11.4 no English is left on the Chinese title screen (${titleLeft.join(', ')})`);
  await shot('16-zh-title');
  await click('css=.btn:has-text("你的账本")', 'Open Your Ledger in Chinese');
  await page.waitForSelector('css=.your-ledger');
  await click('css=.btn:has-text("试试 Crane 的承诺")', 'Load the Chinese example');
  const zhLedger = await page.evaluate(() => ({
    rating: document.querySelector('.rating')?.textContent ?? '',
    email: [...document.querySelectorAll('.your-ledger textarea')].map((t) => t.value).join('\n'),
    text: document.body.innerText,
  }));
  const ledgerLeft = englishLeft(`${zhLedger.text}\n${zhLedger.email}`);
  check(
    zhLedger.rating === '存疑' && zhLedger.email.includes('确认') && ledgerLeft.length === 0,
    `R11.5 Your Ledger reads the example and drafts the email in Chinese (${zhLedger.rating}; ${ledgerLeft.join(', ')})`,
  );
  await shot('19-zh-your-ledger');
  await click('css=.btn:has-text("返回")');
  await page.waitForSelector('css=.title-screen');
  await click('css=.title-actions .btn.primary', 'Begin the shift in Chinese');
  await read('邮件', 'Atlas 1.0 已上线');
  const zhDesk = await bodyText();
  check(zhDesk.includes('上线日期：9月27日') && /\b23:\d\d\b/.test(zhDesk), 'R11.3 the desktop, its mail and its clock are Chinese');
  const deskLeft = englishLeft(zhDesk);
  check(deskLeft.length === 0, `R11.4 no English is left on the Chinese desktop (${deskLeft.join(', ')})`);
  await shot('17-zh-desktop');
  await click('css=.topbar-actions .btn:has-text("13B")');
  await click('css=.topbar-actions .btn:has-text("再点一次")', 'Go to the meeting');
  await page.waitForSelector('css=.meeting');
  const zhMeet = await page.evaluate(() => ({
    text: document.body.innerText,
    label: document.querySelector('.scene')?.getAttribute('aria-label') ?? '',
  }));
  const meetLeft = englishLeft(zhMeet.text);
  check(zhMeet.label.includes('能面') && meetLeft.length === 0, `R11.4 the meeting is Chinese (${meetLeft.join(', ')})`);
  await shot('18-zh-meeting');

  const foreign = await page.evaluate(
    (origin) => performance.getEntriesByType('resource').map((e) => e.name).filter((name) => !name.startsWith(origin)),
    base,
  );
  check(foreign.length === 0, `R9.1 G08 no request leaves the local server (${JSON.stringify(foreign)})`);

  await collect();
  const errors = cdpEvents
    .filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params?.type === 'error'))
    .map((e) => JSON.stringify(e.params).slice(0, 300));
  check(errors.length === 0, `no page errors (${errors.length}) ${errors.join(' | ')}`);
  const audio = cdpEvents.filter((e) => e.method?.startsWith('WebAudio.'));
  const running = audio.some((e) => e.method === 'WebAudio.contextChanged' && e.params?.context?.contextState === 'running');
  const nodes = audio.filter((e) => e.method === 'WebAudio.audioNodeCreated').length;
  check(running && nodes > 0, `R10.4 the audio engine starts after the first click (running: ${running}, nodes: ${nodes})`);
} catch (error) {
  failures.push(`crashed: ${error.message}`);
  log.push(`FAIL crashed: ${error.message}`);
  await page.screenshot({ path: `${SHOTS}/zz-failure.png` }).catch(() => {});
  log.push((await bodyText().catch(() => '')).slice(0, 600));
} finally {
  await page.cdp('Emulation.setEmulatedMedia', { features: [] }).catch(() => {});
  await page.cdp('Emulation.clearDeviceMetricsOverride').catch(() => {});
  server.close();
}
// Long Ego Lite runs can lose stdout, so the report goes to a file the runner reads back.
const verdict = failures.length === 0 ? 'E2E PASS' : `E2E FAIL (${failures.length})`;
const report = [`PROMISE.EXE e2e (Ego Lite) ${new Date().toISOString()}`, ...log, verdict, ''].join('\n');
await fs.writeFile(`${ROOT}/docs/e2e-last-run.txt`, report);
console.log(report);
// Close the run's tab and task space, so repeated runs do not pile up in Ego Lite.
await task.finish({ keep: [] }).catch(() => {});
