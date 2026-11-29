// Phone layout: on a touch screen the page never scrolls, the game fills the screen in landscape,
// portrait shows the turn-sideways screen, full screen is offered on a tap, and desktop stays a normal page.
const puppeteer = require('puppeteer-core'), path = require('path');
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  const fails = []; const check = (n, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (info ? '  ' + info : '')); if (!ok) fails.push(n); };
  const open = async (w, h, mob) => {
    const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.setViewport({ width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob ? 2.75 : 1 });
    if (mob) { const s = await p.createCDPSession(); await s.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); }
    await p.goto(url); await p.waitForFunction(() => G.S.mode === 'title', { timeout: 20000 });
    p.errs = errs; return p;
  };
  const info = p => p.evaluate(() => { const c = document.getElementById('cab').getBoundingClientRect(); return { phone: document.documentElement.classList.contains('phone'), scroll: document.documentElement.scrollHeight - innerHeight, h: Math.round(c.height), w: Math.round(c.width), vh: innerHeight, vw: innerWidth, rotate: getComputedStyle(document.querySelector('.rotate')).display, full: G.phone && G.phone.canFull }; });

  let p = await open(851, 393, true), i = await info(p);
  check('phone landscape: app layout, nothing to scroll', i.phone && i.scroll <= 0, JSON.stringify(i));
  check('phone landscape: the game fills the screen height', Math.abs(i.h - i.vh) <= 2 || Math.abs(i.w - i.vw) <= 2);
  await p.touchscreen.touchStart(420, 200); await p.touchscreen.touchMove(420, 40); await p.touchscreen.touchEnd();
  check('phone landscape: a swipe does not move the page', (await p.evaluate(() => scrollY)) === 0);
  check('phone landscape: full screen is requested on a tap', i.full === true);
  check('no script errors (phone)', !p.errs.length, p.errs.join(' | ')); await p.close();

  p = await open(393, 851, true); i = await info(p);
  check('phone portrait: shows the turn-sideways screen', i.rotate !== 'none'); await p.close();

  p = await open(1280, 720, false); i = await info(p);
  check('desktop: stays a normal page with the notes below', !i.phone && i.rotate === 'none'); await p.close();

  await b.close();
  if (fails.length) { console.log(fails.length + ' failed'); process.exit(1); }
  console.log('all phone checks passed');
})();
