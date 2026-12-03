// End-to-end run of the built game in Ego Lite. Start it with `npm run e2e`.
// It serves dist/ on 127.0.0.1 while it runs, plays Chapter 1 to all three endings, checks what unit
// tests cannot see (timing, cut-ins, reduced effects, layout, contrast, the checker, Chinese, audio
// start, network, page errors) and saves screenshots to docs/screenshots.
const ROOT = '__ROOT__';
const SHOTS = `${ROOT}/docs/screenshots`;
const http = await import('node:http');
const fs = await import('node:fs/promises');
const path = await import('node:path');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};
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
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
// Ending lines fade in one by one (the last starts 3.3 s in); wait for them before a screenshot.
const endingShot = async (name) => {
  await page.waitForTimeout(4000);
  await shot(name);
};
const click = async (selector, label) => {
  await page.waitForSelector(selector, { timeout: 10000 });
  await page.click(selector, label ? { label } : undefined);
};
const bodyText = () => page.evaluate(() => document.body.innerText);
const rootData = () => page.evaluate(() => ({ ...document.documentElement.dataset }));
// WCAG contrast of an element's text against its own face, with its opacity applied over what is behind it.
const contrastOf = (selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return 0;
    const rgba = (value) => {
      const n = (value.match(/[\d.]+/g) ?? []).map(Number);
      const a = n.length > 3 ? n[3] : 1;
      if (value.startsWith('rgb')) return { c: n.slice(0, 3), a };
      if (value.startsWith('color(srgb')) return { c: n.slice(0, 3).map((v) => v * 255), a };
      throw new Error(`contrastOf cannot read the color ${value}`);
    };
    const over = (top, a, back) => top.map((v, i) => v * a + back[i] * (1 - a));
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
const imageOk = (selector) =>
  page.evaluate(async (s) => {
    const img = document.querySelector(s);
    if (!img) return false;
    if (!img.complete) await new Promise((resolve) => img.addEventListener('load', resolve, { once: true }));
    return img.naturalWidth > 0;
  }, selector);
// The desk's layout: each choice's parts inside its button, one full-screen effects layer, a top bar with nothing cut off.
const deskLayout = () =>
  page.evaluate(() => {
    const inside = (r, box) => r.top >= box.top - 1 && r.bottom <= box.bottom + 1 && r.left >= box.left - 1 && r.right <= box.right + 1;
    const effects = [...document.querySelectorAll('.opt')].map((o) => {
      const line = o.querySelector('.opt-fx');
      return line !== null && line.textContent.trim().length > 0 && [...o.children].every((c) => inside(c.getBoundingClientRect(), o.getBoundingClientRect()));
    });
    const top = document.querySelector('.ws-top');
    const brand = top?.querySelector('.brand');
    return {
      effects: effects.length === 3 && effects.every(Boolean),
      layers: document.querySelectorAll('.fx').length,
      brand: brand ? brand.scrollWidth <= brand.clientWidth : false,
      topFits: top ? [...top.children].every((c) => inside(c.getBoundingClientRect(), top.getBoundingClientRect())) : false,
    };
  });
// The newest chat line is fully in view.
const chatEnd = () =>
  page.evaluate(() => {
    const box = document.querySelector('.msgs');
    const last = box?.lastElementChild;
    if (!box || !last) return { ok: false };
    const b = box.getBoundingClientRect();
    const r = last.getBoundingClientRect();
    return { ok: r.top >= b.top - 1 && r.bottom <= b.bottom + 1, waiting: document.querySelector('.wait') !== null, below: Math.round(r.bottom - b.bottom) };
  });

// One step of the chapter: wait for its choices to come alive, wait `delay` ms on its clock, answer.
// Every answered step also records whether its script column or red-flag footer hides anything.
const overflows = [];
const live = () => page.waitForSelector('css=.opt.follow:not([disabled])', { timeout: 15000 });
const answered = () =>
  page.waitForFunction(() => document.querySelector('.opt.follow')?.disabled === true, undefined, { timeout: 5000 });
const measureFit = async () => {
  const m = await page.evaluate(() => {
    const s = document.querySelector('.script');
    const f = document.querySelector('.flags');
    return { step: s.querySelector('h2')?.textContent ?? '', script: s.scrollHeight - s.clientHeight, flags: f.scrollWidth - f.clientWidth };
  });
  if (m.script > 2 || m.flags > 2) overflows.push(JSON.stringify(m));
};
const answer = async (kind, delay = 300) => {
  await live();
  await measureFit();
  if (delay > 0) await page.waitForTimeout(delay);
  await click(`css=.opt.${kind}:not([disabled])`, `Answer: ${kind}`);
  await answered();
};
const toDesk = async () => {
  const where = await page.evaluate(() => (document.querySelector('.prologue') ? 'prologue' : document.querySelector('.intro') ? 'intro' : 'other'));
  if (where === 'prologue') await click('css=.prologue .btn.primary', 'Skip the prologue');
  await page.waitForSelector('css=.intro', { timeout: 10000 });
  await click('css=.intro .btn.primary', 'Sit down at desk 41');
  await page.waitForSelector('css=.desk', { timeout: 10000 });
};
const ending = async () => {
  await page.waitForSelector('css=.ending-card', { timeout: 20000 });
  return page.evaluate(() => document.querySelector('.ending-card h1')?.textContent ?? '');
};
// Latin words left on a Chinese screen, apart from names, the logo, the app typo, agencies and report sites.
const KEPT_LATIN = ['promise.exe', 'ava', 'lin', 'mark', 'dawson', 'linda', 'emily', 'jessica', 'aurium', 'trdae', 'vip', 'ftc', 'fbi', 'ic3', 'reportfraud.ftc.gov', 'ic3.gov', 'english', 'rec', 'cam'];
const englishLeft = (text) => {
  let rest = text.toLowerCase();
  for (const word of KEPT_LATIN) rest = rest.split(word).join(' ');
  return [...new Set(rest.match(/[a-z]{3,}/g) ?? [])];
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
  check((await rootData()).effects === 'reduced', 'the OS reduced-motion setting turns effects off');
  await page.cdp('Emulation.setEmulatedMedia', { features: [] });
  await page.waitForFunction(() => document.documentElement.dataset.effects === 'full', undefined, { timeout: 5000 }).catch(() => {});
  check((await rootData()).effects === 'full', 'effects are full by default');

  // ---------------------------------------------------------------- title (R1)
  const title = await page.evaluate(() => ({
    open: document.querySelectorAll('.chapter--open').length,
    locked: document.querySelectorAll('.title-screen .chapter--locked').length,
    checker: document.querySelector('.checker-link') !== null,
    langs: [...document.querySelectorAll('.title-screen [aria-pressed]')].map((b) => b.textContent),
  }));
  check(
    title.open === 1 && title.locked === 2 && title.checker && title.langs.join('|') === 'English|中文',
    `R1.1 title: Chapter 1, two locked chapters, the checker, English and 中文 (${JSON.stringify(title)})`,
  );
  // Sound off keeps the run silent and exercises the toggle. The audio engine still starts, muted.
  await click("loc=role:checkbox[name='Sound']", 'Turn sound off');
  await shot('01-title');

  // ---------------------------------------------------------------- run 1: harvest, with a timeout (R2, R3, R4, R5)
  await click('css=.chapter--open', 'Play Chapter 1');
  await page.waitForSelector('css=.prologue', { timeout: 10000 });
  check(await imageOk('.prologue img'), 'R2.1 the prologue photo loads');
  await page.waitForTimeout(1300); // the caption's rise animation
  const caption = await page.evaluate(() => {
    const r = document.querySelector('.prologue-caption').getBoundingClientRect();
    return { left: Math.round(r.left), right: Math.round(r.right), window: innerWidth };
  });
  check(caption.left >= 0 && caption.right <= caption.window, `R2.1 the caption sits inside the window (${JSON.stringify(caption)})`);
  await shot('02-prologue');
  await click('css=.prologue .btn:has-text("Skip")', 'Skip the prologue');
  await page.waitForSelector('css=.intro');
  const intro = await bodyText();
  check(intro.includes('Ava Lin') && intro.includes('Mark Dawson') && intro.includes('Take $150,000'), 'R2.2 the intro names Ava, Mark and both goals');
  await shot('03-intro');
  await click('css=.intro .btn.primary', 'Sit down at desk 41');
  await page.waitForSelector('css=.desk');
  await live();
  const fit = await page.evaluate(() => {
    const screen = document.querySelector('.screen').getBoundingClientRect();
    const opts = [...document.querySelectorAll('.opt')].map((o) => o.getBoundingClientRect());
    const script = document.querySelector('.script');
    return {
      inside: opts.every((r) => r.top >= screen.top - 1 && r.bottom <= screen.bottom + 1 && r.left >= screen.left - 1 && r.right <= screen.right + 1),
      scrolls: script.scrollHeight > script.clientHeight + 2,
      count: opts.length,
    };
  });
  check(fit.count === 3 && fit.inside && !fit.scrolls, `R3.1 three choices fit on the monitor without scrolling (${JSON.stringify(fit)})`);
  const layout = await deskLayout();
  check(layout.effects && layout.layers === 1, `R3.1 each choice shows its effect in words inside its button (${JSON.stringify(layout)})`);
  check(layout.brand && layout.topFits, `the top bar fits, nothing cut off (${JSON.stringify(layout)})`);
  check((await contrastOf('.opt.follow')) >= 4.5 && (await contrastOf('.opt.warn')) >= 4.5, 'R10.3 choice text keeps 4.5:1 at the start');
  await shot('04-desk-d1');

  // d1: let the clock run out.
  await page.waitForFunction(() => document.querySelector('.opt.follow')?.disabled === true, undefined, { timeout: 16000 });
  const afterTimeout = await page.evaluate(() => ({
    boss: [...document.querySelectorAll('.m--boss')].map((m) => m.textContent).join(' | '),
    ava: [...document.querySelectorAll('.m--ava')].length,
  }));
  check(afterTimeout.boss.includes('I sent it for you') && afterTimeout.ava === 1, `R3.2 the clock runs out and the supervisor sends the script line (${afterTimeout.boss})`);

  await answer('follow'); // d2
  // d3 opens with him walking over: the CCTV cut-in.
  const walkCut = await page.waitForSelector('css=.cctv', { timeout: 8000 }).then(() => true).catch(() => false);
  check(walkCut, 'R4.2 a CCTV cut-in when he starts toward you');
  await answer('follow'); // d3
  // d4 opens with him behind you.
  const behindCut = await page.waitForSelector('css=.cctv', { timeout: 8000 }).then(() => true).catch(() => false);
  check(behindCut, 'R4.2 a CCTV cut-in when he arrives behind you');
  if (behindCut) {
    check(await imageOk('.cctv img'), 'R4.2 the CCTV photo loads');
    await shot('05-cctv-behind');
  }
  await live();
  const behind = await page.evaluate(() => ({
    reflection: document.querySelector('.reflection--on') !== null,
    shadow: Number(getComputedStyle(document.querySelector('.shadow')).opacity),
    rec: document.querySelector('.rec--on') !== null,
  }));
  check(behind.reflection && behind.shadow >= 0.6 && behind.rec, `R4.1 behind you: his reflection, his shadow on the desk, the monitoring light (${JSON.stringify(behind)})`);
  const chat = await chatEnd();
  check(chat.ok && chat.waiting, `R3.1 Mark's newest line stays in view above "Mark is waiting" (${JSON.stringify(chat)})`);
  await shot('06-desk-d4-behind');
  for (let i = 4; i < 8; i++) await answer('follow'); // d4-d7
  await answer('follow'); // d8
  const harvest = await ending();
  check(harvest === 'Harvest', `R5.3 following the script ends in Harvest (${harvest})`);
  check(overflows.length === 0, `R3.1 on every day the choices and red flags fit, nothing hidden (${overflows.join(' | ')})`);
  check((await bodyText()).includes('$223,900'), 'R5.3 the ending says what Mark lost');
  await endingShot('07-ending-harvest');
  await click('css=.ending-card .btn.primary', 'What really happens');
  await page.waitForSelector('css=.debrief');
  const debrief = await page.evaluate(() => ({
    cards: document.querySelectorAll('.flag-card').length,
    seen: document.querySelectorAll('.flag-card--seen').length,
    links: [...document.querySelectorAll('.report-links a')].map((a) => `${a.getAttribute('href')} ${a.getAttribute('target')}`),
    teasers: document.querySelectorAll('.debrief .chapter--locked').length,
  }));
  check(
    debrief.cards === 8 && debrief.seen === 8 && debrief.teasers === 2 && debrief.links.some((l) => l.startsWith('https://reportfraud.ftc.gov _blank')) && debrief.links.some((l) => l.startsWith('https://www.ic3.gov _blank')),
    `R6.1 debrief: 8 red flags seen, FTC and FBI links in a new tab, two teasers (${JSON.stringify(debrief)})`,
  );
  await shot('08-debrief');

  // ---------------------------------------------------------------- run 2: hang up, hints timed while he is away
  await click('css=.debrief-actions .btn.primary', 'Play again');
  await toDesk();
  await answer('hint', 800); // d1: far
  await answer('hint', 800); // d2: far until 7 s
  await live();
  await answer('hint', 5200); // d3: far from 4 s to 9 s
  await live();
  await page.waitForTimeout(8800); // d4: far from 8 s
  await click('css=.opt.hint:not([disabled])', 'Make the face-swap slip');
  const glitch = await page.waitForSelector('css=.face-glitch', { timeout: 3000 }).then(() => true).catch(() => false);
  check(glitch, 'd4 hint: the face-swap slips and the Noh mask flickers');
  if (glitch) await shot('09-face-swap-slips');
  await answered();
  await answer('follow'); // d5
  await answer('follow'); // d6: he refuses the transfer
  const hangup = await ending();
  check(hangup === 'Hang Up', `R5.1 hints that land while he is away end in Hang Up (${hangup})`);
  check((await bodyText()).includes('He kept every dollar'), 'R5.4 nothing lost: Hang Up uses its full lines');
  await endingShot('10-ending-hangup');
  await click('css=.ending-card .btn.primary', 'What really happens');
  await page.waitForSelector('css=.debrief');
  check((await page.evaluate(() => document.querySelectorAll('.flag-card--seen').length)) === 6, 'R6.1 a run that stops at day 6 has seen 6 red flags');

  // ---------------------------------------------------------------- run 3: caught, with reduced effects
  await click('css=.debrief-actions .btn.ghost', 'Back to the title');
  await page.waitForSelector('css=.title-screen');
  await click("loc=role:checkbox[name='Reduce effects']", 'Reduce effects');
  await page.waitForFunction(() => document.documentElement.dataset.effects === 'reduced', undefined, { timeout: 3000 }).catch(() => {});
  check((await rootData()).effects === 'reduced', 'R4.2 the Reduce effects toggle works');
  await click('css=.chapter--open', 'Play Chapter 1');
  await toDesk();
  await answer('warn', 300); // d1
  await answer('warn', 300); // d2
  await answer('warn', 300); // d3
  await live();
  const reducedCut = await page.evaluate(() => document.querySelector('.cctv') !== null);
  check(!reducedCut, 'R4.2 no CCTV cut-in with reduced effects');
  const mood = (await rootData()).dread;
  check(mood === 'dread' || mood === 'panic', `R4.3 the room darkens as suspicion rises (${mood})`);
  check((await contrastOf('.opt.follow')) >= 4.5, 'R10.3 choice text keeps 4.5:1 under a dark mood');
  await shot('11-desk-dread');
  await answer('warn', 300); // d4: behind you
  const caught = await ending();
  check(caught === 'Building C', `R5.2 warnings while he stands behind you end in Building C (${caught})`);
  await endingShot('12-ending-caught');
  await click('css=.ending-card .btn.primary', 'What really happens');
  await page.waitForSelector('css=.debrief');
  await click('css=.debrief-actions .btn.ghost', 'Back to the title');
  await page.waitForSelector('css=.title-screen');
  await click("loc=role:checkbox[name='Reduce effects']", 'Effects back on');

  // ---------------------------------------------------------------- the checker (R7)
  await click('css=.checker-link', 'Check a message');
  await page.waitForSelector('css=.checker');
  await click('css=.checker-actions .btn:not(.primary):not(.ghost) >> nth=0', 'Try an example');
  await page.waitForSelector('css=.checker-result', { timeout: 5000 });
  const checked = await page.evaluate(() => ({
    risk: document.querySelector('.risk')?.className ?? '',
    signals: document.querySelectorAll('.signals > *').length,
    marks: document.querySelectorAll('.checked-text mark').length,
  }));
  check(checked.signals > 0 && /risk--(medium|high)/.test(checked.risk) && checked.marks > 0, `R7.1 an example shows its signals, the matched words and a risk (${JSON.stringify(checked)})`);
  await shot('13-checker');
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  const sample = await page.evaluate(() => document.querySelector('#checker-text')?.value ?? '');
  check(sample.length > 0 && !stored.includes(sample.slice(0, 24)), 'R7.2 the pasted text is not stored');
  await click('css=.checker .back', 'Back');
  await page.waitForSelector('css=.title-screen');

  // ---------------------------------------------------------------- Chinese (R9)
  await page.goto(`${base}?lang=zh`, { timeout: 30000 });
  await page.waitForSelector('css=.title-screen');
  const zhTitle = await page.evaluate(() => ({ lang: document.documentElement.lang, text: document.body.innerText }));
  const titleLeft = englishLeft(zhTitle.text);
  check(zhTitle.lang === 'zh-CN' && zhTitle.text.includes('第一章') && titleLeft.length === 0, `R9.1 ?lang=zh opens a Chinese title (${zhTitle.lang}; ${titleLeft.join(', ')})`);
  await shot('14-zh-title');
  await click('css=.chapter--open', 'Play Chapter 1 in Chinese');
  await toDesk();
  await live();
  const zhDesk = await bodyText();
  const deskLeft = englishLeft(zhDesk);
  check(zhDesk.includes('照着发') && zhDesk.includes('偷偷提醒') && zhDesk.includes('明着警告') && deskLeft.length === 0, `R9.1 the desk is Chinese (${deskLeft.join(', ')})`);
  const zhLayout = await deskLayout();
  check(zhLayout.effects && zhLayout.brand && zhLayout.topFits, `R9.1 the Chinese desk keeps the same layout (${JSON.stringify(zhLayout)})`);
  await shot('15-zh-desk');
  overflows.length = 0;
  for (let i = 0; i < 8; i++) await answer('follow'); // d1-d8 in Chinese
  const zhHarvest = await ending();
  check(zhHarvest === '收网' && (await bodyText()).includes('$223,900'), `R9.1 the Chinese chapter plays to the same Harvest ($223,900) (${zhHarvest})`);
  check(overflows.length === 0, `R9.1 on every Chinese day the choices and red flags fit (${overflows.join(' | ')})`);

  const foreign = await page.evaluate(
    (origin) => performance.getEntriesByType('resource').map((e) => e.name).filter((name) => !name.startsWith(origin)),
    base,
  );
  check(foreign.length === 0, `R10.1 no request leaves the local server (${JSON.stringify(foreign)})`);

  await collect();
  const errors = cdpEvents
    .filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params?.type === 'error'))
    .map((e) => JSON.stringify(e.params).slice(0, 300));
  check(errors.length === 0, `no page errors (${errors.length}) ${errors.join(' | ')}`);
  const audio = cdpEvents.filter((e) => e.method?.startsWith('WebAudio.'));
  const running = audio.some((e) => e.method === 'WebAudio.contextChanged' && e.params?.context?.contextState === 'running');
  const nodes = audio.filter((e) => e.method === 'WebAudio.audioNodeCreated').length;
  check(running && nodes > 0, `R8.2 the audio engine starts after the first click (running: ${running}, nodes: ${nodes})`);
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
