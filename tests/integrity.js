// Integrity checks added by the November 2026 studio audit. Exits non-zero on any failure.
// Covers: one carving per heaven, extra enemies, best times, Toa unlock, damaged-save recovery, secret rewards, taps kept during hit-stop,
// last-pressed direction wins, and the bad-position safety net.
const puppeteer = require('puppeteer-core'), path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ticks = (p, n) => p.evaluate(n => new Promise(r => { const t0 = G.S.time; (function f() { if (G.S.time - t0 >= n) r(); else setTimeout(f, 10); })(); }), n);   // wait for n game frames
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const p = await b.newPage(); await p.setViewport({ width: 1152, height: 720 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => G.S.mode === 'title');
  const fails = []; const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) fails.push(name); };

  const carv = await p.evaluate(() => { const o = []; for (let n = 1; n <= 13; n++) { G.S.got = []; G.S.lore = []; G.S.mode = 'play'; G.loadLevel(n, false); o.push(G.World.L.items.filter(i => i.k === 'carving').length); } return o.join(''); });
  check('one carving in every heaven', carv === '1111111111111', carv);

  const got = await p.evaluate(() => { G.S.lore = []; G.S.got = []; G.S.mode = 'play'; G.loadLevel(8, false); const L = G.World.L, P = G.World.P, q = L.pous[L.pous.length - 1]; P.x = q.x - 20; P.y = q.y + 36 - P.h; for (let i = 0; i < 40; i++) { P.x += 1; G.World.updateItems(); } return G.S.lore.includes(8); });
  check('added carving can be collected at its pou', got);

  const sec = await p.evaluate(() => { G.S.mode = 'play'; G.loadLevel(4, false); const L = G.World.L, P = G.World.P, g = L.items.find(i => i.k === 'glyph'); const f0 = G.S.feathers, m0 = G.S.maxMana; P.x = g.x; P.y = g.y; G.World.updateItems(); return G.S.feathers - f0 === 1 && G.S.maxMana - m0 === 5; });
  check('a secret gives a sacred feather', sec);

  await p.evaluate(() => localStorage.setItem('tanes-ascent-save-v1', JSON.stringify({ auto: { n: 99, ab: 'oops', lore: [1, 'x', 40], maxHp: -5, score: 'lots', check: { n: 3, x: NaN }, ts: 1 } })));
  await p.reload(); await p.waitForFunction(() => G.S.mode === 'title');
  const cont = await p.evaluate(() => { try { return G.loadSlot('auto') && G.S.n === 13 && Array.isArray(G.S.ab) && G.S.maxHp >= 50; } catch (e) { return false; } });
  check('a damaged save loads without crashing', cont);

  await p.evaluate(() => { localStorage.clear(); G.S.mode = 'play'; G.loadLevel(1, false); }); await sleep(800);
  for (let i = 0; i < 30 && await p.evaluate(() => G.S.mode !== 'play'); i++) { await p.keyboard.press('Enter'); await sleep(250); }
  await p.evaluate(() => new Promise(r => { const f = () => G.World.P.on ? r() : requestAnimationFrame(f); f(); }));
  const y0 = await p.evaluate(() => { window.__minY = 1e9; window.__stop = 0; (function f() { window.__minY = Math.min(window.__minY, G.World.P.y); if (!window.__stop) requestAnimationFrame(f); })(); G.hitstop(8); return G.World.P.y; });
  await p.keyboard.down('Space'); await ticks(p, 3); await p.keyboard.up('Space'); await ticks(p, 40);
  const rose = await p.evaluate(y0 => { window.__stop = 1; return y0 - window.__minY; }, y0);
  check('a jump pressed during hit-stop still happens', rose > 10, 'rose ' + Math.round(rose) + 'px');

  await p.keyboard.down('ArrowLeft'); await ticks(p, 8); await p.keyboard.down('ArrowRight'); await ticks(p, 15);
  const xa = await p.evaluate(() => G.World.P.x); await ticks(p, 15); const xb = await p.evaluate(() => G.World.P.x);
  await p.keyboard.up('ArrowLeft'); await p.keyboard.up('ArrowRight');
  check('left then right: last pressed wins', xb > xa);

  await p.evaluate(() => { G.World.P.x = NaN; }); await ticks(p, 5);
  check('bad position is repaired', await p.evaluate(() => isFinite(G.World.P.x) && G.S.mode === 'play'));

  const ex = await p.evaluate(() => { const o = {}; G.prefs.diff = 'normal'; G.S.mode = 'play'; G.loadLevel(5, false); o.bats5 = G.World.L.enemies.filter(e => e.type === 'bat').length;
    G.loadLevel(2, false); G.S.mode = 'play'; G.S.time += 120; G.levelComplete(); o.bestT = G.S.bestT[2] > 0;
    G.prefs.toaUnlocked = false; G.loadLevel(13, false); G.startEnding(); o.toa = G.prefs.toaUnlocked === true;
    G.Cine.finish && G.Cine.finish(); G.prefs.diff = 'toa'; G.S.mode = 'play'; G.loadLevel(1, false); o.pous = G.World.L.pous.length; G.prefs.diff = 'normal'; return o; });
  check('quiet heavens now have pekapeka', ex.bats5 >= 2, 'bats in Rangi Tuarima: ' + ex.bats5);
  check('best time recorded on clearing a heaven', ex.bestT);
  check('finishing unlocks Toa mode', ex.toa);
  check('Toa mode has fewer pou', ex.pous === 3, 'pou in Papatuanuku: ' + ex.pous);
  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
