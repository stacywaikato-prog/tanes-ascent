// Fights each of the three newer guardians (Pouākai, the Hollow Host, Shadow Tāne) by script:
// checks the arena exists, the AI cycles through its attack states, the fight can be won, and nothing throws.
const puppeteer = require('puppeteer-core'), path = require('path');
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const wait = (p, fn, ms = 8000) => p.waitForFunction(fn, { timeout: ms, polling: 20 });
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const p = await b.newPage(); await p.setViewport({ width: 1152, height: 720 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(p, () => G.S.mode === 'title');
  const fails = []; const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) fails.push(name); };
  for (const [n, kind, want] of [[4, 'pouakai', ['circle', 'wind', 'dive', 'grounded', 'rise']], [8, 'host', ['drift', 'wind', 'swarm']], [11, 'shadow', ['idle', 'wind', 'dash', 'recover']]]) {
    const ok = await p.evaluate((n, kind) => {
      G.S.bosses = []; G.S.ab = ['wings', 'dash', 'shield', 'burst', 'spear']; G.S.mode = 'play'; G.loadLevel(n, false);
      const L = G.World.L, P = G.World.P;
      if (!L.arena || L.b.boss !== kind) return false;
      P.x = L.arena.x0 + 80; P.y = L.arena.floor - P.h; G.Boss.start(kind);
      window.__seen = new Set(); window.__iv = setInterval(() => { if (G.Boss.b) { window.__seen.add(G.Boss.b.st); P.hp = P.maxHp || 100; } }, 5);
      return true;
    }, n, kind);
    check(`${kind}: arena and guardian in heaven ${n}`, ok);
    if (!ok) continue;
    await wait(p, () => G.S.mode === 'play');
    await p.evaluate(() => new Promise(r => { const t0 = G.S.time; (function f() { if (G.S.time - t0 > 1500) r(); else setTimeout(f, 10); })(); }));
    const seen = await p.evaluate(() => [...window.__seen]);
    check(`${kind}: cycles through its attacks`, want.every(s => seen.includes(s)), seen.join(','));
    // win the fight: strikes that land anywhere in the arena
    const won = await p.evaluate(() => new Promise(res => {
      let hits = 0;
      const A = G.World.L.arena, box = { x: A.x0, y: A.top, w: A.x1 - A.x0, h: A.floor - A.top };
      (function f() {
        const B = G.Boss;
        if (!B.active) { clearInterval(window.__iv); return res({ won: !!G.World.L.bossDone, hits }); }
        if (G.S.mode === 'play' && B.b && !B.b.dying && hits < 400) { const big = hits % 3 === 0; B.hitTest(box, 2, { hit: new Set() }, { heavy: big }); hits++; }
        setTimeout(f, 30);
      })();
    }));
    check(`${kind}: can be defeated and the gate opens`, won.won && (await p.evaluate(() => G.World.L.gate.open)), won.hits + ' strikes');
  }
  check('no script errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  if (fails.length) { console.log(fails.length + ' failed'); process.exit(1); }
  console.log('all guardian checks passed');
})();
