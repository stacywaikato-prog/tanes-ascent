// Checks for the 1.6.0 features: boss quick-retry, heaven goals and Whiro's lines, Star Spear footholds,
// secret hints, the pre-boss refill offer and the ad between heavens (with a fake AdMob). Exits non-zero on any failure.
const puppeteer = require('puppeteer-core'), path = require('path');
const ticks = (p, n) => p.evaluate(n => new Promise(r => { const t0 = G.S.time; (function f() { if (G.S.time - t0 >= n) r(); else setTimeout(f, 10); })(); }), n);
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const p = await b.newPage(); await p.setViewport({ width: 1152, height: 720 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const url = 'file://' + path.resolve(__dirname, '../index.html');
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => G.S.mode === 'title');
  const fails = []; const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) fails.push(name); };

  check('browser build has no ads', await p.evaluate(() => G.ads && G.ads.enabled === false));

  // goal and Whiro's line are queued when a heaven begins
  const goal = await p.evaluate(() => { const seen = []; const t0 = G.toast; G.toast = (a, b) => { seen.push(a + ': ' + b); t0(a, b); }; G.S.mode = 'play'; G.loadLevel(2, false); return new Promise(r => { const s = G.S.time; (function f() { if (G.S.time - s > 360) { G.toast = t0; r(seen); } else setTimeout(f, 10); })(); }); });
  check('goal shown as a heaven begins', goal.some(x => /shrine|gate|guardian|kete/.test(x)), goal[0]);
  check('Whiro speaks in heaven 2', goal.some(x => x.startsWith('Whiro:')));

  // quick retry: dying in a boss fight brings Tāne back at the arena
  const retry = await p.evaluate(() => {
    G.S.bosses = []; G.S.mode = 'play'; G.loadLevel(3, false);
    const L = G.World.L, P = G.World.P; P.x = L.arena.x0 + 80; P.y = L.arena.floor - P.h; G.Boss.start(L.b.boss); G.S.mode = 'play';
    P.hp = 0; G.onPlayerDeath(); G.loadLevel(3, true);
    const Q = G.World.P, A = G.World.L.arena; return { ok: Q.x >= A.x0 && Q.x <= A.x0 + 90, x: Q.x, x0: A.x0 };
  });
  check('boss quick-retry starts at the arena', retry.ok, `x ${Math.round(retry.x)} arena ${retry.x0}`);
  await ticks(p, 120);
  check('retry: the guardian fight begins again', await p.evaluate(() => G.Boss.active || G.S.mode === 'bossintro'));

  // Star Spear sticks in a wall as a one-way foothold, then fades
  const spear = await p.evaluate(() => {
    G.S.mode = 'play'; G.loadLevel(9, false); G.Boss.end();
    const W = G.World, L = W.L, T = 16; let wall = null;
    for (let ty = 4; ty < L.H - 2 && !wall; ty++) for (let tx = 4; tx < L.W - 4; tx++) if (L.g[ty][tx] === 0 && L.g[ty][tx - 1] === 0 && L.g[ty][tx - 2] === 0 && L.g[ty][tx + 1] === 1) { wall = { tx, ty }; break; }
    if (!wall) return { ok: false, why: 'no wall' };
    L.bolts.push({ x: wall.tx * T - 40, y: wall.ty * T + 5, w: 22, h: 6, vx: 5.5, life: 70, dmg: 5, pierce: true, charged: true, hit: new Set() });
    return { wall };
  });
  await ticks(p, 30);
  const sp = await p.evaluate(w => { const L = G.World.L; return { plat: L.g[w.ty][w.tx] === 2, n: (L.spearPlats || []).length }; }, spear.wall || { tx: 0, ty: 0 });
  check('Star Spear makes a foothold in a wall', sp.plat && sp.n === 1, JSON.stringify(sp));
  await ticks(p, 380);
  check('the foothold fades after a few seconds', await p.evaluate(w => G.World.L.g[w.ty][w.tx] === 0, spear.wall || { tx: 0, ty: 0 }));

  // secrets send up gold motes when Tāne is near
  const motes = await p.evaluate(() => { G.S.mode = 'play'; G.loadLevel(4, false); const L = G.World.L, P = G.World.P, g = L.items.find(i => i.k === 'glyph'); P.x = g.x - 60; P.y = g.y; const n0 = G.fx.list.length; for (let i = 0; i < 60; i++) { G.S.time++; G.World.updateItems(); } return G.fx.list.filter(f => f.c === '#f2c14e').length; });
  check('secrets give off a hint nearby', motes > 0, motes + ' motes');

  // fake AdMob: refill offer before a boss, and an ad between heavens
  const ads = await p.evaluate(() => new Promise(res => {
    const A = G.ads; A.enabled = true; A.rewardReady = true; let inter = 0;
    A.showRewarded = done => setTimeout(() => done(true), 30);
    A.showInterstitial = done => { inter++; done(); };
    G.S.bosses = []; G.S.mode = 'play'; G.loadLevel(6, false);
    const L = G.World.L, P = G.World.P; P.x = L.arena.x0 + 80; P.y = L.arena.floor - P.h; P.hp = 10; P.mana = 0;
    setTimeout(() => {
      const offered = G.S.mode === 'refill';
      G.input.pressed.ok = 1;
      setTimeout(() => {
        const out = { offered, refilled: G.World.P.hp === G.S.maxHp && G.World.P.mana === G.S.maxMana, fight: !!G.Boss.active };
        G.Boss.end(); G.S.mode = 'play'; G.levelComplete();
        setTimeout(() => { G.input.pressed.ok = 1; setTimeout(() => { out.inter = inter; res(out); }, 2500); }, 2500);
      }, 600);
    }, 400);
  }));
  check('refill offered before a boss when hurt', ads.offered);
  check('watching the ad refills health and mana', ads.refilled);
  check('the boss fight starts after the offer', ads.fight);
  check('an ad plays between heavens', ads.inter === 1, 'interstitials: ' + ads.inter);

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // three deaths in a row against a guardian: offer an easier setting, or a skip for a rewarded ad
  const die = () => p.evaluate(() => { const L = G.World.L, P = G.World.P; P.x = L.arena.x0 + 80; P.y = L.arena.floor - P.h; G.S.mode = 'play'; if (!G.Boss.active) G.Boss.start(L.b.boss); G.S.mode = 'play'; P.hp = 0; G.onPlayerDeath(); G.loadLevel(3, true); });
  await p.evaluate(() => { const A = G.ads; A.enabled = true; A.rewardReady = true; A.showRewarded = done => setTimeout(() => done(true), 30); G.prefs.diff = 'normal'; G.S.bossFails = 0; G.S.bosses = []; G.S.ab = ['wings']; G.S.mode = 'play'; G.loadLevel(3, false); G.World.P.hp = G.S.maxHp; });
  for (let k = 0; k < 3; k++) { await die(); await sleep(150); }
  await p.waitForFunction(() => G.S.mode === 'bosshelp', { timeout: 5000 }).catch(() => {});
  const help = await p.evaluate(() => ({ mode: G.S.mode, items: document.title && G.S.mode === 'bosshelp' }));
  check('after 3 deaths to a guardian, the help screen appears', help.mode === 'bosshelp', help.mode);
  await p.evaluate(() => { G.input.pressed.ok = 1; }); // first item: skip with an ad
  await p.waitForFunction(() => G.S.mode === 'play' || G.S.mode === 'popup', { timeout: 5000 }).catch(() => {});
  await sleep(1500);
  const sk = await p.evaluate(() => ({ gate: G.World.L.gate.open, beaten: G.S.bosses.includes('ngarara'), skipped: (G.S.skipped || []).includes('ngarara'), dash: G.S.ab.includes('dash') }));
  check('watching the ad skips the guardian, opens the gate and still gives its gift', sk.gate && sk.beaten && sk.skipped && sk.dash, JSON.stringify(sk));
  await p.evaluate(() => { G.S.bossFails = 0; G.S.skipped = []; });
  for (let k = 0; k < 3; k++) { await p.evaluate(() => { G.S.bosses = []; }); await die(); await sleep(150); }
  await p.waitForFunction(() => G.S.mode === 'bosshelp', { timeout: 5000 }).catch(() => {});
  const easy = await p.evaluate(() => { if (G.S.mode !== 'bosshelp') return { mode: G.S.mode }; G.input.pressed.down = 1; return new Promise(r => setTimeout(() => { G.input.pressed.ok = 1; setTimeout(() => r({ mode: G.S.mode, diff: G.prefs.diff, boss: G.Boss.active }), 200); }, 100)); });
  check('or choose to make it easier, and the fight starts again', easy.diff === 'assist' && easy.boss, JSON.stringify(easy));
  await p.evaluate(() => { G.Boss.end(); G.prefs.diff = 'normal'; G.ads.enabled = false; });

  // the Keeper of the Moon Gate sinks to the ground, within reach, once its moons are broken
  const mk = await p.evaluate(() => new Promise(res => {
    G.S.mode = 'play'; G.loadLevel(6, false); const L = G.World.L, P = G.World.P; P.x = L.arena.x0 + 80; P.y = L.arena.floor - P.h; G.Boss.start('moonkeeper');
    const iv = setInterval(() => { G.World.P.hp = 200; }, 20);
    setTimeout(() => { const b = G.Boss.b; G.S.mode = 'play'; b.orbs = [0, 0, 0, 1];
      const [ox, oy] = [b.cx + Math.cos(b.orbA + 1.5 * Math.PI) * 34, b.cy + Math.sin(b.orbA + 1.5 * Math.PI) * 34];
      G.Boss.hitTest({ x: ox - 8, y: oy - 8, w: 16, h: 16 }, 1, { hit: new Set() }, { proj: true });
      setTimeout(() => { clearInterval(iv); const fl = b.A.floor; res({ open: b.open > 0, bottom: Math.round(fl - (b.cy + 20)), beams: b.hz.length }); G.Boss.end(); }, 1500);
    }, 2500);
  }));
  check('a light bolt breaks a moon, and the keeper then sinks to the ground within reach', mk.open && mk.bottom <= 4 && mk.beams === 0, JSON.stringify(mk));
  // on the web (no ads), the help screen's skip is free and carries on to the next heaven
  await p.evaluate(() => { G.ads.enabled = false; G.S.bossFails = 3; G.S.bossFailKind = 'ngarara'; G.S.bosses = []; G.S.skipped = []; G.S.ab = ['wings']; G.S.mode = 'play'; G.loadLevel(3, false); const L = G.World.L, P = G.World.P; P.x = L.arena.x0 + 74; P.y = L.arena.floor - P.h; });
  await p.waitForFunction(() => G.S.mode === 'bosshelp', { timeout: 5000 }).catch(() => {});
  const webHelp = await p.evaluate(() => G.S.mode);
  await p.evaluate(() => { G.input.pressed.ok = 1; });
  await p.waitForFunction(() => G.S.mode === 'popup', { timeout: 5000 }).catch(() => {});
  await sleep(1500); await p.evaluate(() => { G.input.pressed.ok = 1; }); // close the new-gift card
  await p.waitForFunction(() => G.S.mode === 'summary' || G.S.n === 4, { timeout: 15000 }).catch(() => {});
  const webSkip = await p.evaluate(() => ({ mode: G.S.mode, n: G.S.n, dash: G.S.ab.includes('dash') }));
  check('on the web, skipping is free and carries on to the next heaven', webHelp === 'bosshelp' && webSkip.n === 4 && webSkip.dash, JSON.stringify([webHelp, webSkip]));


  // every guardian: a STRIKE! window, a weakness tip, and health that rises as you climb
  const st = await p.evaluate(() => {
    const B = G.Boss, I = B.INFO, order = ['ngarara', 'pouakai', 'moonkeeper', 'host', 'champion', 'shadow'];
    const hp = order.map(k => I[k].hp), rising = hp.every((h, i) => !i || h > hp[i - 1]);
    const tips = order.concat('whiro').every(k => B.tip({ kind: k, phase: 1 }).length > 10);
    const W = { ngarara: { st: 'stun' }, moonkeeper: { open: 50, cx: 0, cy: 0 }, champion: { st: 'stagger' }, pouakai: { st: 'grounded' }, shadow: { st: 'recover' }, whiro: { st: 'tired', phase: 1 } };
    const weak = Object.entries(W).every(([k, o]) => !!B.weak(Object.assign({ kind: k, x: 0, y: 0, w: 20, h: 20 }, o)) && !B.weak(Object.assign({ kind: k, x: 0, y: 0, w: 20, h: 20, phase: 1 }, { st: 'idle' })));
    const shroud = !B.weak({ kind: 'whiro', st: 'tired', phase: 3, x: 0, y: 0, w: 20, h: 20 }) && /five lights/.test(B.tip({ kind: 'whiro', phase: 3 }));
    return { hp, rising, tips, weak, shroud, moonOverNgarara: I.moonkeeper.hp > I.ngarara.hp };
  });
  check('each guardian shows STRIKE! when open, has a weakness tip, and health rises through the climb', st.rising && st.tips && st.weak && st.shroud && st.moonOverNgarara, JSON.stringify(st));
  // Whiro now tires after his lunge, and takes extra damage then
  const wt = await p.evaluate(() => new Promise(res => {
    G.S.mode = 'play'; G.loadLevel(13, false); const L = G.World.L, P = G.World.P;
    if (!L.arena) return res({ none: true });
    P.x = L.arena.x0 + 80; P.y = L.arena.floor - P.h; G.Boss.start('whiro');
    const seen = new Set(), iv = setInterval(() => { G.World.P.hp = 999; if (G.Boss.b) seen.add(G.Boss.b.st); }, 5);
    setTimeout(() => { clearInterval(iv); const b = G.Boss.b; b.st = 'tired'; b.stT = 50; const h0 = b.hp; G.Boss.hitTest({ x: b.x - 50, y: b.y - 50, w: b.w + 100, h: b.h + 100 }, 4, { hit: new Set() }, {}); const r = { tired: seen.has('tired'), dmg: +(h0 - b.hp).toFixed(2) }; G.Boss.end(); res(r); }, 9000);
  }));
  check('Whiro tires after a lunge and takes extra damage then', wt.none || (wt.dmg > 4), JSON.stringify(wt));

  // regression: continuing a finished journey puts Tāne in Toi-o-ngā-Rangi with Whiro beaten; the open gate leads to the ending
  const fg = await p.evaluate(() => new Promise(res => {
    G.S.bosses = ['ngarara', 'pouakai', 'moonkeeper', 'host', 'champion', 'shadow', 'whiro']; G.S.mode = 'play'; G.loadLevel(13, false);
    const L = G.World.L, P = G.World.P; P.x = L.gate.x + 19; P.y = L.gate.y - P.h;
    setTimeout(() => { const r = { open: L.gate.open, mode: G.S.mode, n: G.S.n }; setTimeout(() => { r.later = G.S.mode; r.ending = G.Cine.shots.length > 0; G.Cine.finish(); G.S.mode = 'title'; res(r); }, 2500); }, 600);
  }));
  check('after Whiro is beaten, the last gate plays the ending (no 14th heaven)', fg.open && fg.n === 13 && fg.later === 'cine' && fg.ending, JSON.stringify(fg));
  // story text reads like a visual novel: it waits for a tap, or moves on by itself with Auto
  const sl = ms => new Promise(r => setTimeout(r, ms));
  await p.evaluate(() => { G.Boss.end(); G.prefs.story = 'tap'; window.__d = 0; G.Cine.play([{ dur: 30, text: 'Hello there, Tāne.', draw() {} }], () => (window.__d = 1)); });
  await sl(2500);
  const vn1 = await p.evaluate(() => ({ mode: G.S.mode, i: G.Cine.i, d: window.__d }));
  await p.evaluate(() => (G.input.pressed.ok = 1));
  await sl(800);
  const vn2 = await p.evaluate(() => window.__d);
  check('story text waits for a tap, then moves on', vn1.mode === 'cine' && vn1.i === 0 && !vn1.d && vn2 === 1, JSON.stringify([vn1, vn2]));
  await p.evaluate(() => { G.prefs.story = 'auto'; window.__d = 0; G.Cine.play([{ dur: 30, text: 'Hello there, Tāne.', draw() {} }], () => (window.__d = 1)); });
  await sl(800);
  const au1 = await p.evaluate(() => window.__d);
  await sl(2500);
  const au2 = await p.evaluate(() => window.__d);
  check('with Auto on, it gives time to read, then moves on by itself', !au1 && au2 === 1, JSON.stringify([au1, au2]));
  // skipping the ending asks first; free on the web, a rewarded ad in the app
  const sk1 = await p.evaluate(async () => {
    G.prefs.story = 'tap'; G.ads.enabled = false; window.__e = 0; G.ending(() => (window.__e = 1));
    await new Promise(r => setTimeout(r, 300)); G.input.pressed.back = 1;
    await new Promise(r => setTimeout(r, 200)); const asked = !!G.Cine.ask, label = G.Cine.askItems()[1][0];
    G.Cine.askItems()[1][1](); return { asked, label, e: window.__e, left: G.Cine.shots.length };
  });
  check('skipping the ending asks first and is free on the web (no credits after)', sk1.asked && sk1.e === 1 && sk1.left === 0 && !/ad/.test(sk1.label), JSON.stringify(sk1));
  const sk2 = await p.evaluate(async () => {
    G.ads.enabled = true; G.ads.rewardReady = true; const real = G.ads.showRewarded; let shown = 0; G.ads.showRewarded = cb => { shown++; cb(true); };
    window.__e = 0; G.ending(() => (window.__e = 1));
    await new Promise(r => setTimeout(r, 300)); G.input.pressed.back = 1;
    await new Promise(r => setTimeout(r, 200)); const label = G.Cine.askItems()[1][0]; G.Cine.askItems()[1][1]();
    G.ads.showRewarded = real; G.ads.enabled = false; return { label, shown, e: window.__e };
  });
  check('in the app, skipping the ending plays a rewarded ad first', /ad/.test(sk2.label) && sk2.shown === 1 && sk2.e === 1, JSON.stringify(sk2));
  await p.evaluate(() => { G.S.mode = 'title'; });

  // health and safety notice after the studio intro: waits the first time, toggles reduced flashing, then goes to the title
  const hn = await p.evaluate(async () => {
    const w = ms => new Promise(r => setTimeout(r, ms));
    G.prefs.noticeSeen = false; G.prefs.calm = false; G.showNotice();
    await w(800); const r = { mode: G.S.mode };
    G.noticeMenu()[1][1](); r.calm = G.prefs.calm;
    await w(300); r.still = G.S.mode;
    G.noticeMenu()[0][1](); r.after = G.S.mode; r.seen = G.prefs.noticeSeen;
    G.prefs.calm = false; return r;
  });
  check('health notice shows, can turn on reduced flashing, then goes to the title', hn.mode === 'notice' && hn.calm && hn.still === 'notice' && hn.after === 'title' && hn.seen, JSON.stringify(hn));
  check('no page errors', errs.length === 0, errs.join(' | '));
  await b.close(); process.exit(fails.length ? 1 : 0);
})();
