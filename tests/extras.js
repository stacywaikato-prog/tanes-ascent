// Checks for the journey extras: elites, achievements, cosmetics, the map, gift upgrades, side trials and kete fragments,
// hidden light platforms, dark zones, creeping darkness, Aka and Hau, hold toggles, the climb scene and the guardian rush.
const puppeteer = require('puppeteer-core'), path = require('path');
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const ticks = (p, n) => p.evaluate(n => new Promise(r => { const t0 = G.S.time; (function f() { if (G.S.time - t0 >= n) r(); else setTimeout(f, 10); })(); }), n);
const frames = (p, n) => p.evaluate(n => new Promise(r => { let k = 0; (function f() { if (++k >= n) r(); else requestAnimationFrame(f); })(); }), n);
(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const p = await b.newPage(); await p.setViewport({ width: 1152, height: 720 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => G.S.mode === 'title');
  const fails = []; const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) fails.push(name); };
  const load = (n, ab = []) => p.evaluate((n, ab) => { G.S.mode = 'play'; G.S.ab = ab; G.S.bosses = []; G.loadLevel(n, false); G.Boss.end(); return !!G.World.L; }, n, ab);

  // elites appear in later heavens and are tougher
  const el = await p.evaluate(() => { let n = 0, tough = true; for (const k of [6, 8, 10, 12]) { G.S.mode = 'play'; G.loadLevel(k, false); for (const e of G.World.L.enemies) if (e.elite) { n++; if (e.hp < 3) tough = false; } } return { n, tough }; });
  check('elite creatures appear from Rangi 3 on', el.n > 0 && el.tough, el.n + ' elites in four heavens');

  // achievements: unlock, persist, count
  const ach = await p.evaluate(() => { const a = G.achieve('papa'), b = G.achieve('papa'); return { a, b, saved: JSON.parse(localStorage.getItem('tanes-ascent-extras')).ach.papa > 0, n: G.ACH.length }; });
  check('20 achievements, unlock once and persist', ach.a && !ach.b && ach.saved && ach.n === 20, JSON.stringify(ach));

  // cosmetics: a cloak colour changes Tāne's sprite
  const look = await p.evaluate(() => { for (const [id] of G.ACH) G.extras.ach[id] = 1; const before = G.tane('idle', 0).r; G.journey.cycle('cloak', 1); const after = G.tane('idle', 0).r; const c = G.cloak && G.cloak.id; G.journey.cycle('trail', 1); return { diff: before !== after, c, trail: G.trailColor }; });
  check('cloak and trail colours change the look', look.diff && !!look.c && look.trail !== '#7ad8d0', JSON.stringify(look));

  // journey screen and heaven map from the pause menu
  await load(5);
  await p.evaluate(() => { G.S.mode = 'pause'; G.journey.open('root', 'pause'); });
  await frames(p, 5);
  const j = await p.evaluate(() => G.S.mode);
  await p.evaluate(() => G.journey.items()[0][1]()); await frames(p, 5);
  const mp = await p.evaluate(() => G.journey.page);
  await p.evaluate(() => { G.input.pressed.back = 1; }); await frames(p, 3);
  check('journey screen and heaven map open from pause', j === 'journey' && mp === 'map', j + ' / ' + mp);
  await p.evaluate(() => { G.S.mode = 'play'; });

  // gift upgrades cost feathers
  const up = await p.evaluate(() => { G.S.mode = 'pause'; G.journey.open('ups', 'pause'); G.S.ab = ['dash']; G.S.feathers = 20; G.journey.items()[0][1](); const r = { up: !!G.S.up.dash, f: G.S.feathers }; G.S.mode = 'play'; return r; });
  check('Swift Dash bought with feathers', up.up && up.f === 8, JSON.stringify(up));

  // hidden light platforms appear when charged light passes
  await load(5);
  const gh = await p.evaluate(() => { const L = G.World.L, g = L.ghosts[0]; if (!g) return null; L.bolts.push({ x: (g.tx + 1) * 16, y: g.ty * 16, w: 12, h: 6, vx: 0.01, life: 30, dmg: 1, charged: true, hit: new Set() }); return { tx: g.tx, ty: g.ty, items: L.items.length }; });
  await ticks(p, 4);
  const gh2 = gh && await p.evaluate(g => { const L = G.World.L; return { on: L.ghosts[0].on, tile: L.g[g.ty][g.tx + 1], items: L.items.length }; }, gh);
  check('charged light reveals a hidden platform and its reward', gh2 && gh2.on && gh2.tile === 2 && gh2.items === gh.items + 1, JSON.stringify(gh2));

  // dark zones drain mana until cleared by a burst
  await load(8);
  const dz = await p.evaluate(() => { const L = G.World.L, P = G.World.P, z = L.dark[0]; if (!z) return null; P.x = (z.x0 + z.x1) / 2; P.y = 20; P.vy = 0; P.mana = 50; return true; });
  await ticks(p, 60);
  const dz2 = await p.evaluate(() => { const P = G.World.P, m = P.mana, z = G.World.L.dark[0]; clearInterval(window.__dzi); P.x = (z.x0 + z.x1) / 2; P.burstT = 10; return m; });
  await ticks(p, 3);
  const dz3 = await p.evaluate(() => G.World.L.dark[0].gone);
  check('dark zone drains mana, a burst clears it', dz && dz2 < 50 && dz3, 'mana ' + (dz2 && dz2.toFixed(1)));

  // Whiro's darkness creeps in Rangi 10
  await load(11);
  await ticks(p, 300);
  check("Whiro's darkness creeps in the late heavens", await p.evaluate(() => G.World.L.creep > 0));

  // side trial: touch the stone, win, earn a kete fragment
  await load(4);
  const tr = await p.evaluate(() => { const L = G.World.L, P = G.World.P; if (!L.trial) return null; P.x = L.trial.x; P.y = L.trial.y; return true; });
  await new Promise(r => setTimeout(r, 300));
  // trials are optional: touching the stone asks first, and nothing spawns until you say yes
  const ask = tr && await p.evaluate(() => { const L = G.World.L, r = { mode: G.S.mode, spawned: L.enemies.filter(e => e.trial).length }; G.trialMenu()[0][1](); r.after = G.S.mode; r.declined = L.trial.declined; r.active = L.trial.active; return r; });
  await new Promise(r => setTimeout(r, 300));
  const stay = tr && await p.evaluate(() => ({ mode: G.S.mode, active: G.World.L.trial.active }));
  check('touching a trial stone asks first; "Not now" leaves it alone', ask && ask.mode === 'trialask' && !ask.spawned && ask.after === 'play' && ask.declined && !ask.active && stay.mode === 'play' && !stay.active, JSON.stringify([ask, stay]));
  await p.evaluate(() => { G.World.L.trial.declined = false; G.askTrial(G.World.L.trial); G.trialMenu()[1][1](); });
  await ticks(p, 3);
  const tr2 = tr && await p.evaluate(() => { const L = G.World.L; const n = L.enemies.filter(e => e.trial).length; for (const e of L.enemies) if (e.trial) e.dead = true; return { active: L.trial.active, n }; });
  await ticks(p, 3);
  const tr3 = await p.evaluate(() => ({ won: G.World.L.trial && G.World.L.trial.won, frags: G.S.frags }));
  check('side trial starts, is won, gives a kete fragment', tr2 && tr2.active && tr2.n >= 3 && tr3.won && tr3.frags.includes(4), JSON.stringify([tr2, tr3]));

  // Aka pulls Tāne up; Hau slows his fall
  await load(8, ['aka', 'hau']);
  const aka = await p.evaluate(() => { const L = G.World.L, P = G.World.P; const tx = 30, ty = 10; for (let y = ty - 8; y < ty + 3; y++) for (let x = tx - 4; x < tx + 5; x++) L.g[y][x] = 0; L.g[ty - 4][tx] = 2; P.x = tx * 16; P.y = ty * 16; P.vy = 0; P.on = false; G.input.pressed.up = 1; return true; });
  await ticks(p, 2);
  const aka2 = await p.evaluate(() => ({ vy: G.World.P.vy, aka: !!G.World.P.aka }));
  check('Aka Vine pulls Tāne up to a ledge', aka2.aka && aka2.vy < -2, JSON.stringify(aka2));
  const hau = await p.evaluate(() => new Promise(r => { const L = G.World.L, P = G.World.P; for (let y = 2; y < Math.min(L.H - 2, 30); y++) for (let x = 40; x < 46; x++) L.g[y][x] = 0; P.x = 42 * 16; P.y = 4 * 16; P.vy = 3; P.on = false; P.aka = null; G.touchSet('jump', 1); let mx = 0, k = 0; (function f() { if (G.World.P.gliding) mx = Math.max(mx, G.World.P.vy); if (++k > 25) { G.touchSet('jump', 0); r({ mx, g: mx > 0 }); } else setTimeout(f, 16); })(); }));
  check('Breath of Hau glides', hau.g && hau.mx <= 0.81, JSON.stringify(hau));

  // tap-to-toggle charging
  const tog = await p.evaluate(() => new Promise(r => { G.prefs.holdToggle = true; G.World.P.charge = 0; G.World.P.mana = 60; G.input.pressed.light = 1; setTimeout(() => { const c = G.World.P.charge; G.input.pressed.light = 1; setTimeout(() => { r({ c, after: G.World.P.charge, latch: G.World.latch }); G.prefs.holdToggle = false; }, 60); }, 300); }));
  check('tap-to-toggle charging works', tog.c > 5 && tog.after === 0 && !tog.latch, JSON.stringify(tog));

  // the climb scene plays between heavens
  check('a climb scene leads into each heaven', await p.evaluate(() => { G.chapter(5, () => {}); const n = G.Cine.shots.length; G.Cine.finish(); return n === 2; }));

  // guardian rush: unlocked after finishing, never touches the real save
  await p.evaluate(() => { G.S.mode = 'play'; G.loadLevel(2, false); G.S.complete = true; G.save('auto'); G.S.mode = 'title'; });
  const before = await p.evaluate(() => localStorage.getItem(G.SAVE_KEY));
  check('guardian rush unlocks after the climb is finished', await p.evaluate(() => G.rushReady()));
  await p.evaluate(() => G.startRush());
  await p.waitForFunction(() => G.S.rush && G.World.L && G.World.L.n === 3, { timeout: 8000 });
  await p.evaluate(() => { const P = G.World.P, A = G.World.L.arena; P.x = A.x0 + 80; });
  await p.waitForFunction(() => G.Boss.active && G.S.mode === 'play', { timeout: 12000, polling: 50 }).catch(() => {});
  await p.evaluate(() => new Promise(res => { const A = G.World.L.arena, box = { x: A.x0, y: A.top, w: A.x1 - A.x0, h: A.floor - A.top }; let k = 0; (function f() { G.World.P.hp = 200; if (!G.Boss.active || k > 400) return res(); if (G.S.mode === 'play') { G.Boss.hitTest(box, 3, { hit: new Set() }, { heavy: true }); k++; } setTimeout(f, 25); })(); }));
  await p.waitForFunction(() => G.S.rush && G.S.rush.i === 1 && G.World.L.n === 4, { timeout: 12000 }).catch(() => {});
  const rush = await p.evaluate(() => ({ i: G.S.rush && G.S.rush.i, n: G.World.L.n }));
  check('guardian rush moves on to the next guardian', rush.i === 1 && rush.n === 4, JSON.stringify(rush));
  check('guardian rush leaves the real save alone', (await p.evaluate(() => localStorage.getItem(G.SAVE_KEY))) === before);

  check('no script errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  if (fails.length) { console.log(fails.length + ' failed'); process.exit(1); }
  console.log('all extras checks passed');
})();
