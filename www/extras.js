/* Tāne's Ascent — journey extras: achievements, cosmetics, the heaven map, gift upgrades, side trials and kete fragments,
   hidden light platforms, dark zones, Whiro's creeping darkness (Rangi 9–11) and the post-game guardian rush. */
(() => {
  const G = window.G,
    W = G.World,
    T = 16,
    VW = G.VW,
    PH = G.PH;
  const S = () => G.S;

  /* ---------------- cross-journey store (achievements, cosmetics, rush best) ---------------- */
  const KEY = 'tanes-ascent-extras';
  let X = { ach: {}, cloak: 'ochre', trail: 'sky', rushBest: 0 };
  try {
    Object.assign(X, JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {}
  if (!X.ach || typeof X.ach !== 'object') X.ach = {};
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(X));
    } catch (e) {}
  };
  G.extras = X;
  G.onElite = () => {
    X.elites = (X.elites || 0) + 1;
    keep();
  };

  /* ---------------- achievements ---------------- */
  const ACH = [
    ['papa', 'First steps', 'Leave Papatūānuku and enter the first heaven.'],
    ['ngarara', 'Scales turned', 'Defeat Guardian Ngārara.'],
    ['pouakai', 'Grounded', 'Defeat the Pouākai.'],
    ['moonkeeper', 'Moon gate open', 'Defeat the Keeper of the Moon Gate.'],
    ['host', 'The true heart', 'Defeat the Hollow Host.'],
    ['champion', 'Behind the shield', "Defeat Whiro's Shadow Champion."],
    ['shadow', 'Face yourself', 'Defeat Shadow Tāne.'],
    ['whiro', 'The kete come home', 'Defeat Whiro and finish the climb.'],
    ['elite', 'Marked', 'Defeat an elite creature.'],
    ['elite10', 'Hunter of the marked', 'Defeat 10 elite creatures, across every journey.'],
    ['lore13', 'Every carving', 'Find all 13 carvings.'],
    ['glyphs', 'Hidden things', 'Find 5 hidden glyphs.'],
    ['stars', 'Three stars', 'Earn three stars in any heaven.'],
    ['trial', 'Trial won', 'Win a side trial.'],
    ['kete', 'Every fragment', 'Gather all 11 kete fragments.'],
    ['gifts', 'All seven gifts', 'Learn every divine ability.'],
    ['upgrade', 'Sharpened', 'Strengthen a divine ability.'],
    ['purify', 'Light in the dark', 'Clear a dark zone with light.'],
    ['hard', 'Toa', 'Finish the climb on Hard or Toa.'],
    ['rush', 'Seven guardians', 'Win the guardian rush.']
  ];
  G.ACH = ACH;
  const achName = id => (ACH.find(a => a[0] === id) || [])[1];
  const achCount = () => ACH.filter(a => X.ach[a[0]]).length;
  G.achieve = id => {
    if (X.ach[id] || !achName(id)) return false;
    X.ach[id] = Date.now();
    keep();
    G.toast('Achievement: ' + achName(id), achCount() + ' of ' + ACH.length);
    G.audio.sfx('reveal');
    // a newly unlocked colour is worth a mention
    const c = [...CLOAKS, ...TRAILS].find(o => o.need === achCount());
    if (c) G.after(140, () => G.toast('New colour unlocked', c.name + ' (Journey → Cosmetics)'));
    return true;
  };
  const ABILS = ['wings', 'dash', 'shield', 'burst', 'aka', 'spear', 'hau'];
  function poll() {
    const s = S();
    if (!s || s.rush) return;
    if (s.reach >= 2 || s.n >= 2) G.achieve('papa');
    for (const k of ['ngarara', 'pouakai', 'moonkeeper', 'host', 'champion', 'shadow'])
      if (s.bosses.includes(k) && !(s.skipped || []).includes(k)) G.achieve(k); // a skipped guardian earns no achievement
    if (s.complete && !(s.skipped || []).includes('whiro')) G.achieve('whiro');
    if (s.complete && (G.prefs.diff === 'hard' || G.prefs.diff === 'toa' || s.hard)) G.achieve('hard');
    if ((s.elites || 0) >= 1) G.achieve('elite');
    if ((X.elites || 0) >= 10) G.achieve('elite10');
    if (s.lore.length >= 13) G.achieve('lore13');
    if (s.glyphs >= 5) G.achieve('glyphs');
    if (Object.values(s.best || {}).some(v => v >= 3)) G.achieve('stars');
    if ((s.frags || []).length >= 1) G.achieve('trial');
    if ((s.frags || []).length >= 11) G.achieve('kete');
    if (ABILS.every(a => s.ab.includes(a))) G.achieve('gifts');
    if (Object.keys(s.up || {}).length) G.achieve('upgrade');
  }
  setInterval(() => {
    const m = S() && S().mode;
    if (m === 'play' || m === 'summary' || m === 'title') poll();
  }, 1000);

  /* ---------------- cosmetics ---------------- */
  const CLOAKS = [
    { id: 'ochre', name: 'Ochre red', need: 0, pal: null },
    { id: 'forest', name: 'Forest green', need: 3, pal: { cloak: '#2f7a3e', cloakS: '#1b4a24', cloakH: '#6ac46a' } },
    { id: 'night', name: 'Night blue', need: 6, pal: { cloak: '#2a4a8a', cloakS: '#16284e', cloakH: '#5a8ad4' } },
    { id: 'bone', name: 'Bone white', need: 9, pal: { cloak: '#d8ccb0', cloakS: '#9a8c70', cloakH: '#fff6e0' } },
    { id: 'flax', name: 'Flax gold', need: 12, pal: { cloak: '#b8862a', cloakS: '#7a5414', cloakH: '#f2c870' } },
    { id: 'teal', name: 'Kererū teal', need: 15, pal: { cloak: '#2a8a86', cloakS: '#16504e', cloakH: '#6ad4c8' } }
  ];
  const TRAILS = [
    { id: 'sky', name: 'Sky trail', need: 0, c: '#7ad8d0' },
    { id: 'sun', name: 'Sun trail', need: 2, c: '#f2c14e' },
    { id: 'leaf', name: 'Leaf trail', need: 5, c: '#7fd36a' },
    { id: 'star', name: 'Star trail', need: 8, c: '#ffffff' },
    { id: 'dawn', name: 'Dawn trail', need: 11, c: '#ff8a7a' }
  ];
  function applyLook() {
    const c = CLOAKS.find(o => o.id === X.cloak && achCount() >= o.need) || CLOAKS[0];
    G.cloak = c.pal ? { id: c.id, pal: c.pal } : null;
    const tr = TRAILS.find(o => o.id === X.trail && achCount() >= o.need) || TRAILS[0];
    G.trailColor = tr.c;
  }
  applyLook();
  const cycle = (list, key) => d => {
    const ok = list.filter(o => achCount() >= o.need);
    const i = ok.findIndex(o => o.id === X[key]);
    X[key] = ok[(i + d + ok.length) % ok.length].id;
    keep();
    applyLook();
    G.audio.sfx('select');
  };

  /* ---------------- menus ---------------- */
  let page = 'root',
    from = 'pause';
  let prevMood = null;
  const open = (p, f) => {
    page = p;
    from = f;
    if (f === 'pause' && S().mode !== 'journey') {
      prevMood = G.audio.wantMood;
      G.audio.setMood('journey', 1);
    }
    G.ui.prevMode = S().mode;
    S().mode = 'journey';
    G.ui.sel = 0;
  };
  G.extMenu.pause.push(() => ['Journey: map, gifts, achievements', () => open('root', 'pause')]);
  G.extMenu.title.push(() => ['Journey: achievements, cosmetics', () => open('troot', 'title')]);
  const back = () => {
    if (page === 'root' || page === 'troot') {
      S().mode = from;
      G.ui.sel = 0;
      if (from === 'pause' && prevMood) G.audio.setMood(prevMood, 1);
    } else {
      page = from === 'title' ? 'troot' : 'root';
      G.ui.sel = 0;
    }
  };
  const go = p => () => {
    page = p;
    G.ui.sel = 0;
  };
  const UPS = [
    ['dash', 'Swift Dash', 'Dash faster and further.', 12],
    ['shield', 'Deep Shield', 'The shield regrows in 7 seconds, not 10.', 12],
    ['burst', 'Wide Burst', 'Burst reaches further and costs 30 mana.', 15],
    ['aka', 'Long Vine', 'Aka reaches three tiles higher.', 15],
    ['spear', 'Twin Spear', 'Three footholds at once, lasting longer.', 18],
    ['hau', 'Strong Hau', 'Glide more slowly.', 18]
  ];
  function items() {
    const s = S(),
      bk = ['Back', back];
    if (page === 'root')
      return [['Heaven map', go('map')], ['Strengthen gifts', go('ups')], ['Achievements', go('ach')], ['Cosmetics', go('look')], bk];
    if (page === 'troot') {
      const done = rushReady();
      return [
        ['Achievements', go('ach')],
        ['Cosmetics', go('look')],
        done && ['Guardian rush' + (X.rushBest ? '  · best ' + fmt(X.rushBest) : ''), () => startRush()],
        bk
      ].filter(Boolean);
    }
    if (page === 'ups')
      return UPS.map(([k, name, txt, cost]) => {
        const has = s.up && s.up[k],
          can = s.ab.includes(k);
        return [
          (has ? '✓ ' : '') + name + (has ? '' : can ? '  · ' + cost + ' feathers' : '  · locked'),
          () => {
            if (has) return;
            if (!can) {
              G.toast(name, 'Learn the gift first.');
              G.audio.sfx('error');
              return;
            }
            if (s.feathers < cost) {
              G.toast('Not enough feathers', cost + ' needed. You have ' + s.feathers + '.');
              G.audio.sfx('error');
              return;
            }
            s.feathers -= cost;
            s.up = s.up || {};
            s.up[k] = true;
            G.toast(name, txt);
            G.audio.sfx('power');
            G.achieve('upgrade');
            G.save('auto');
          }
        ];
      }).concat([bk]);
    if (page === 'look') {
      const c = CLOAKS.find(o => o.id === X.cloak) || CLOAKS[0],
        tr = TRAILS.find(o => o.id === X.trail) || TRAILS[0];
      return [
        ['Cloak  ◀ ' + c.name + ' ▶', cycle(CLOAKS, 'cloak'), cycle(CLOAKS, 'cloak')],
        ['Dash trail  ◀ ' + tr.name + ' ▶', cycle(TRAILS, 'trail'), cycle(TRAILS, 'trail')],
        bk
      ];
    }
    return [bk];
  }
  const fmt = f => {
    const sec = Math.round(f / 60);
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  };
  G.extModes.journey = {
    get world() {
      return from === 'pause';
    },
    update(s) {
      if (G.tap('back') || G.tap('pause')) {
        G.audio.sfx('back');
        back();
        return;
      }
      if (page === 'ach') {
        if (G.tap('down')) achScroll = Math.min(ACH.length - 8, achScroll + 1);
        if (G.tap('up')) achScroll = Math.max(0, achScroll - 1);
        if (G.tap('ok') || G.tap('jump') || G.tap('attack')) back();
        return;
      }
      if (page === 'map') {
        if (G.tap('ok') || G.tap('jump') || G.tap('attack')) back();
        return;
      }
      G.ui.runMenu(items());
    },
    draw(ctx, s, t) {
      G.ui.dim(0.86);
      const title = { root: 'JOURNEY', troot: 'JOURNEY', ups: 'STRENGTHEN GIFTS', look: 'COSMETICS', ach: 'ACHIEVEMENTS', map: 'HEAVEN MAP' }[page];
      G.txt(title, VW / 2, 26, { size: 11, font: 'display', color: '#f2c14e', align: 'center' });
      if (page === 'map') drawMap(ctx, t);
      else if (page === 'ach') drawAch(ctx);
      else {
        if (page === 'ups') G.txt('Feathers: ' + s.feathers, VW / 2, 38, { size: 4.5, font: 'mono', color: '#b9a998', align: 'center' });
        if (page === 'look') {
          G.txt(achCount() + ' of ' + ACH.length + ' achievements · more colours unlock as you earn them', VW / 2, 38, {
            size: 4,
            font: 'mono',
            color: '#8f7f70',
            align: 'center'
          });
          const sp = G.tane('idle', Math.floor(t / 10) % 4);
          ctx.drawImage(sp.r, VW / 2 - 24, 112, 48, 48);
          if (G.trailColor) for (let i = 1; i <= 3; i++) {
            ctx.globalAlpha = 0.5 - i * 0.12;
            ctx.drawImage(G.tint(sp.r, G.trailColor), VW / 2 - 24 - i * 9, 112, 48, 48);
          }
          ctx.globalAlpha = 1;
        }
        G.ui.drawMenu(items(), VW / 2, page === 'ups' ? 56 : 58, 250, 'center', 13);
      }
      G.ui.backBtn(back);
    }
  };
  let achScroll = 0;
  G.journey = { open, items, applyLook, cycle: (k, d) => cycle(k === 'cloak' ? CLOAKS : TRAILS, k)(d), get page() { return page; } };
  function drawAch(ctx) {
    G.txt(achCount() + ' of ' + ACH.length, VW / 2, 37, { size: 4.5, font: 'mono', color: '#b9a998', align: 'center' });
    ACH.slice(achScroll, achScroll + 8).forEach(([id, name, txt], i) => {
      const y = 50 + i * 18,
        got = !!X.ach[id];
      ctx.fillStyle = got ? 'rgba(242,193,78,.14)' : 'rgba(255,255,255,.04)';
      ctx.fillRect(40, y - 8, VW - 80, 16);
      G.txt((got ? '★ ' : '☆ ') + name, 48, y, { size: 5.5, font: 'body', color: got ? '#f2c14e' : '#8f7f70' });
      G.txt(txt, 48, y + 6, { size: 3.8, font: 'mono', color: got ? '#efe6d2' : '#6f6258' });
    });
    G.txt('▲▼ scroll', VW - 44, 196, { size: 3.6, font: 'mono', color: '#6f6258', align: 'right' });
  }

  /* ---------------- the heaven map ---------------- */
  let mapCache = null;
  function drawMap(ctx, t) {
    const L = W.L,
      P = W.P;
    if (!L) return;
    const bw = VW - 40,
      bh = 140,
      sc = Math.min(bw / L.W, bh / L.H),
      ox = Math.round((VW - L.W * sc) / 2),
      oy = Math.round(40 + (bh - L.H * sc) / 2);
    if (!mapCache || mapCache.L !== L || mapCache.seen !== L.seenX) {
      const c = document.createElement('canvas');
      c.width = L.W;
      c.height = L.H;
      const x = c.getContext('2d'),
        img = x.createImageData(L.W, L.H),
        lim = Math.min(L.W, Math.floor((L.seenX || 0) / T) + 22);
      const col = { 1: [120, 104, 90], 2: [200, 180, 140], 3: [200, 70, 60], 4: [90, 170, 80], 5: [160, 120, 220], 6: [242, 193, 78] };
      for (let ty = 0; ty < L.H; ty++)
        for (let tx = 0; tx < lim; tx++) {
          const v = L.g[ty][tx],
            c3 = col[v] || (v ? col[1] : null),
            i = (ty * L.W + tx) * 4;
          if (c3) {
            img.data[i] = c3[0];
            img.data[i + 1] = c3[1];
            img.data[i + 2] = c3[2];
            img.data[i + 3] = 255;
          }
        }
      x.putImageData(img, 0, 0);
      mapCache = { L, seen: L.seenX, c };
    }
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(ox - 4, oy - 4, L.W * sc + 8, L.H * sc + 8);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mapCache.c, ox, oy, L.W * sc, L.H * sc);
    const dot = (x, y, c, r = 1.5) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(ox + (x / T) * sc - r), Math.round(oy + (y / T) * sc - r), r * 2, r * 2);
    };
    const seen = x => x <= (L.seenX || 0) + 22 * T;
    for (const p of L.pous || []) if (seen(p.x)) dot(p.x + 8, p.y + 18, p.lit ? '#f2c14e' : '#6f6258', 2);
    for (const it of L.items) if (seen(it.x) && (it.k === 'feather' || it.k === 'carving' || it.k === 'relic')) dot(it.x + 6, it.y + 6, it.k === 'feather' ? '#fff1c0' : '#58d39a', 1);
    if (L.shrine && seen(L.shrine.x) && !L.shrine.taken) dot(L.shrine.x + 8, L.shrine.y + 8, '#7fe6f0', 2.5);
    if (L.trial && seen(L.trial.x)) dot(L.trial.x + 6, L.trial.y + 10, L.trial.won ? '#58d39a' : '#ff8a4a', 2.5);
    if (L.gate && seen(L.gate.x)) dot(L.gate.x + 8, L.gate.y - 8, '#ffffff', 2.5);
    if (L.arena && seen(L.arena.x0)) dot((L.arena.x0 + L.arena.x1) / 2, L.arena.floor - 20, '#c2452a', 3);
    if (t % 30 < 20) dot(P.x + 5, P.y + 11, '#ff3a6a', 2.5);
    const ly = Math.min(oy + L.H * sc + 14, 192);
    G.txt('● you   ● pou (gold: lit)   ● gift shrine   ● trial   ● gate   ● guardian', VW / 2, ly, {
      size: 3.8,
      font: 'mono',
      color: '#8f7f70',
      align: 'center'
    });
    const fr = (S().frags || []).length;
    G.txt('Kete fragments: ' + fr + ' of 11   ·   Feathers: ' + S().feathers, VW / 2, ly + 8, { size: 4, font: 'mono', color: '#b9a998', align: 'center' });
  }

  /* ---------------- generation: trials, hidden platforms, dark zones ---------------- */
  const rng = seed => () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const clearAbove = (g, tx, ty, h, w = 1) => {
    for (let dx = 0; dx < w; dx++) for (let dy = 1; dy <= h; dy++) if (!g[ty - dy] || g[ty - dy][tx + dx] !== 0) return false;
    return true;
  };
  W.extGen = (L, n, s, b) => {
    const g = L.g,
      r = rng(n * 7919 + 13),
      maxX = L.arena ? L.arena.col0 - 4 : L.W - 26;
    L.seenX = 0;
    L.creep = 0;
    // side trial: a carved trial stone near the middle pou (heavens 2–12)
    if (n >= 2 && n <= 12 && !s.rush) {
      const pous = (L.pous || []).filter(p => p.x / T < maxX);
      const p = pous[Math.floor(pous.length / 2)];
      if (p) {
        const fy = Math.round((p.y + 36) / T);
        for (const off of [4, -4, 6, -6, 8, 3, -3]) {
          const tx = Math.round(p.x / T) + off;
          if (tx > 4 && tx < maxX && g[fy] && g[fy][tx] === 1 && g[fy][tx - 1] === 1 && g[fy][tx + 1] === 1 && clearAbove(g, tx - 1, fy, 3, 3)) {
            L.trial = { x: tx * T + 2, y: fy * T - 20, w: 12, h: 20, n, won: (s.frags || []).includes(n), active: false, t: 0, cool: 0 };
            break;
          }
        }
      }
    }
    // hidden light platforms, each holding a little reward (Rangi 2 onward)
    L.ghosts = [];
    if (n >= 3 && n <= 12) {
      let tries = 0;
      while (L.ghosts.length < 3 && tries++ < 200) {
        const tx = 12 + Math.floor(r() * (maxX - 16));
        let fy = 4;
        while (fy < L.H - 1 && g[fy][tx] === 0) fy++;
        if (fy >= L.H - 1 || g[fy][tx] !== 1 || g[fy][tx + 1] !== 1 || g[fy][tx + 2] !== 1) continue;
        const py = fy - 5;
        if (!clearAbove(g, tx, fy, 8, 3)) continue;
        if (L.ghosts.some(q => Math.abs(q.tx - tx) < 12)) continue;
        if (L.trial && Math.abs(L.trial.x / T - tx) < 6) continue;
        L.ghosts.push({ tx, ty: py, w: 3, on: false, t: 0, item: { k: r() < 0.5 ? 'feather' : 'mana', x: (tx + 1) * T + 2, y: (py - 1) * T + 2, w: 12, h: 12, ph: r() * 6 } });
      }
    }
    // dark zones: Whiro's breath, drains mana until cleared with charged light or a burst (Rangi 6 onward)
    L.dark = [];
    if (n >= 7 && n <= 12) {
      const k = n >= 10 ? 2 : 1;
      for (let i = 0; i < k; i++) {
        const x0 = Math.floor(((i + 1) / (k + 1)) * maxX + (r() - 0.5) * 20) * T;
        L.dark.push({ x0, x1: x0 + (8 + Math.floor(r() * 6)) * T, a: 1, gone: false });
      }
    }
  };

  /* ---------------- per-frame: trials, light, darkness ---------------- */
  G.extTick = () => {
    const L = W.L,
      P = W.P,
      s = S();
    if (!L || !P) return;
    L.seenX = Math.max(L.seenX || 0, P.x);
    // adaptive music: the full mix comes in when creatures are close or a trial is running, and holds for 4 seconds after
    if (s.mode === 'play' && !G.Boss.active) {
      let near = !!(L.trial && L.trial.active);
      if (!near)
        for (const e of L.enemies)
          if (!e.dead && Math.abs(e.x + e.w / 2 - P.x - 5) < 170 && Math.abs(e.y - P.y) < 110) {
            near = true;
            break;
          }
      if (near) L.dangerT = s.time;
      G.audio.setIntensity(L.dangerT != null && s.time - L.dangerT < 240 ? 1 : 0);
    }
    const px = P.x + 5,
      py = P.y + 11;
    // charged light and bursts reveal hidden platforms and clear dark zones
    const lights = [];
    for (const bl of L.bolts || []) if (bl.charged) lights.push([bl.x + bl.w / 2, bl.y + bl.h / 2, 56]);
    if (P.burstT > 0) lights.push([px, py, 90]);
    for (const gh of L.ghosts || []) {
      if (gh.on) {
        gh.t++;
        continue;
      }
      const gx = (gh.tx + 1.5) * T,
        gy = gh.ty * T + 4;
      if (lights.some(([x, y, r]) => Math.hypot(x - gx, y - gy) < r)) {
        gh.on = true;
        for (let i = 0; i < gh.w; i++) if (L.g[gh.ty][gh.tx + i] === 0) L.g[gh.ty][gh.tx + i] = 2;
        if (gh.item) L.items.push(gh.item);
        G.fx.burst(gx, gy, '#fff1c0', 18, 2, { k: 'glow', g: 0 });
        G.audio.sfx('reveal', 1, { x: gx });
        if (!L.ghostTold) {
          L.ghostTold = true;
          G.toast('A hidden path of light', 'Charged light and bursts reveal them.');
        }
      }
    }
    for (const z of L.dark || []) {
      if (z.gone) {
        z.a = Math.max(0, z.a - 0.02);
        continue;
      }
      const inside = px > z.x0 && px < z.x1;
      if (lights.some(([x, y]) => x > z.x0 && x < z.x1)) {
        z.gone = true;
        G.audio.sfx('reveal', 1, { x: px });
        G.audio.sfx('shatter', 0.6, { x: px });
        G.toast('The darkness lifts', 'Whiro’s breath is cleared from here.');
        s.score += 500;
        L.creep = Math.max(0, (L.creep || 0) - 0.25);
        G.achieve('purify');
        continue;
      }
      if (inside && s.mode === 'play' && !P.power) {
        P.mana = Math.max(0, P.mana - 0.12);
        if (!z.told) {
          z.told = true;
          G.toast('Whiro’s breath', 'It drains your mana. Charged light or a burst clears it.');
        }
      }
    }
    // Whiro's darkness creeps in the last heavens before the summit; lighting pou pushes it back
    if (L.n >= 10 && L.n <= 12 && !G.Boss.active) {
      const lit = (L.pous || []).filter(p => p.lit).length;
      if (L.litSeen == null) L.litSeen = lit;
      if (lit > L.litSeen) {
        L.creep = Math.max(0, L.creep - 0.3);
        L.litSeen = lit;
      }
      L.creep = Math.min(0.55, (L.creep || 0) + 0.55 / (60 * 150));
    }
    // side trial
    const tr = L.trial;
    if (tr) {
      if (tr.cool > 0) tr.cool--;
      // trials are optional: touching the stone asks first; saying no leaves it be until you step away
      const touch = G.hit(P, tr);
      if (!touch) tr.declined = false;
      if (!tr.active && !tr.won && !tr.cool && !tr.declined && touch && !G.Boss.active && s.mode === 'play') G.askTrial(tr);
      if (tr.active) {
        tr.t--;
        const left = L.enemies.filter(e => e.trial && !e.dead).length;
        if (!left) {
          tr.active = false;
          tr.won = true;
          s.frags = s.frags || [];
          if (!s.frags.includes(tr.n)) s.frags.push(tr.n);
          s.score += 1500;
          G.audio.sfx('gateopen');
          G.audio.sfx('power');
          G.fx.burst(tr.x + 6, tr.y + 6, '#f2c14e', 30, 3, { k: 'glow' });
          G.toast('Trial won', 'Kete fragment ' + s.frags.length + ' of 11');
          G.achieve('trial');
          G.save('auto');
        } else if (tr.t <= 0) {
          tr.active = false;
          tr.cool = 180;
          for (const e of L.enemies) if (e.trial) e.dead = true;
          L.enemies = L.enemies.filter(e => !e.trial);
          G.audio.sfx('error');
          G.toast('The trial fades', 'Touch the stone to try again.');
        }
      }
    }
  };
  W.startTrial = tr => startTrial(W.L, tr);
  function startTrial(L, tr) {
    const b = L.b,
      n = L.n,
      opts = b.enemies.filter(e => !['mos', 'spider', 'horror', 'stalk', 'bat'].includes(e));
    const pick = () => opts[Math.floor(Math.random() * opts.length)] || 'liz';
    const ground = tr.y + 20 - T;
    let k = 0;
    const fy = Math.round((tr.y + 20) / T),
      okAt = x => {
        const tx = Math.floor(x / T);
        return L.g[fy] && L.g[fy][tx] === 1 && L.g[fy - 1][tx] === 0 && L.g[fy - 2][tx] === 0;
      };
    let spots = [-90, 90, -140, 140, -60, 60, -40, 40, -110, 110].filter(dx => okAt(tr.x + dx)).slice(0, 5);
    while (spots.length < 3) spots.push(spots.length % 2 ? 24 : -24);
    for (const dx of spots) {
      const e = W.mkEnemy(pick(), tr.x + dx, ground, n);
      e.trial = true;
      if (k++ === 0) W.makeElite(e);
      e.st = e.st === 'hidden' ? 'idle' : e.st;
      L.enemies.push(e);
      G.fx.burst(e.x + e.w / 2, e.y + e.h / 2, '#7a2a9a', 12, 2);
    }
    tr.active = true;
    tr.t = 60 * 35;
    G.audio.sfx('barrier');
    G.audio.sfx('warn');
    G.toast('Side trial', 'Defeat them all within 35 seconds.');
  }

  /* ---------------- drawing in the world ---------------- */
  W.extDraw = (ctx, cx, cy, t) => {
    const L = W.L,
      P = W.P;
    for (const gh of L.ghosts || []) {
      const x = gh.tx * T - cx,
        y = gh.ty * T - cy;
      if (x < -60 || x > VW + 20) continue;
      if (gh.on) {
        if (gh.t < 90) G.glow(ctx, x + 24, y + 3, 30, '#fff1c0', 0.5 * (1 - gh.t / 90));
        ctx.fillStyle = G.alpha('#fff1c0', 0.25 + 0.1 * Math.sin(t * 0.1));
        ctx.fillRect(x, y + 4, gh.w * T, 1);
        continue;
      }
      // a faint shimmer when Tāne is close
      const d = Math.hypot(P.x + 5 - (x + cx + 24), P.y + 11 - (y + cy));
      if (d < 110) {
        const a = (1 - d / 110) * (0.25 + 0.15 * Math.sin(t * 0.12));
        ctx.fillStyle = G.alpha('#fff1c0', a);
        for (let i = 0; i < gh.w * T; i += 4) ctx.fillRect(x + i, y + 1 + Math.round(Math.sin(t * 0.08 + i) * 1), 2, 1);
      }
    }
    const tr = L.trial;
    if (tr) {
      const x = tr.x - cx,
        y = tr.y - cy;
      if (x > -30 && x < VW + 30) {
        G.glow(ctx, x + 6, y + 6, 16, tr.won ? '#58d39a' : tr.active ? '#ff6a3a' : '#f2c14e', 0.35 + 0.1 * Math.sin(t * 0.1));
        ctx.fillStyle = '#2a2026';
        ctx.fillRect(x, y + 2, 12, 18);
        ctx.fillRect(x + 1, y, 10, 2);
        ctx.fillStyle = tr.won ? '#58d39a' : '#f2c14e';
        // a carved spiral face
        ctx.fillRect(x + 3, y + 5, 6, 1);
        ctx.fillRect(x + 8, y + 5, 1, 6);
        ctx.fillRect(x + 3, y + 10, 6, 1);
        ctx.fillRect(x + 3, y + 7, 1, 4);
        ctx.fillRect(x + 5, y + 7, 2, 2);
        ctx.fillRect(x + 2, y + 15, 8, 1);
        if (!tr.won && !tr.active && Math.hypot(P.x - tr.x, P.y - tr.y) < 90 && t % 60 < 40)
          G.txt('TRIAL', x + 6, y - 6, { size: 4, font: 'mono', color: '#f2c14e', align: 'center' });
      }
      if (tr.active) {
        const left = L.enemies.filter(e => e.trial && !e.dead).length;
        G.txt('TRIAL  ' + Math.ceil(tr.t / 60) + 's  ·  ' + left + ' left', VW / 2, 14, {
          size: 6,
          font: 'display',
          color: tr.t < 600 && t % 20 < 10 ? '#ff6a3a' : '#f2c14e',
          align: 'center'
        });
      }
    }
  };
  W.extOver = (ctx, cx, cy, t) => {
    const L = W.L;
    for (const z of L.dark || []) {
      if (z.a <= 0) continue;
      const x0 = z.x0 - cx,
        x1 = z.x1 - cx;
      if (x1 < -20 || x0 > VW + 20) continue;
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(30,6,40,0)');
      g.addColorStop(0.2, `rgba(30,6,40,${0.55 * z.a})`);
      g.addColorStop(0.8, `rgba(30,6,40,${0.55 * z.a})`);
      g.addColorStop(1, 'rgba(30,6,40,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x0, 0, x1 - x0, PH);
      for (let i = 0; i < 6; i++) {
        const xx = x0 + (((t * 0.3 + i * 37) % (x1 - x0)) | 0),
          yy = ((i * 53 + t * 0.2) % PH) | 0;
        G.glow(ctx, xx, yy, 10, '#5a1a7a', 0.25 * z.a);
      }
    }
    if (L.creep > 0.01) {
      const a = L.creep,
        g = ctx.createRadialGradient(VW / 2, PH / 2, PH * (0.75 - a * 0.6), VW / 2, PH / 2, VW * 0.7);
      g.addColorStop(0, 'rgba(18,4,26,0)');
      g.addColorStop(1, `rgba(18,4,26,${Math.min(0.85, a * 1.5)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, PH);
      if (!L.creepTold && a > 0.15) {
        L.creepTold = true;
        G.toast('Whiro’s darkness spreads', 'Light the pou to push it back.');
      }
    }
  };

  /* ---------------- guardian rush (after the climb is finished) ---------------- */
  const RUSH = [
    [3, 'ngarara'],
    [4, 'pouakai'],
    [6, 'moonkeeper'],
    [8, 'host'],
    [9, 'champion'],
    [11, 'shadow']
  ];
  function rushReady() {
    try {
      const all = JSON.parse(localStorage.getItem(G.SAVE_KEY || 'tanes-ascent-saves') || '{}');
      return Object.values(all).some(d => d && d.complete);
    } catch (e) {
      return false;
    }
  }
  G.rushReady = rushReady;
  function rushLoad(i) {
    const s = S();
    s.rush.i = i;
    s.bosses = [];
    G.loadLevel(RUSH[i][0], false);
    const L = W.L,
      P = W.P;
    L.items = [];
    L.trial = null;
    L.dark = [];
    P.x = L.arena.x0 + 40;
    P.y = L.arena.floor - P.h;
    P.hp = s.maxHp;
    P.mana = s.maxMana;
    G.toast('Guardian ' + (i + 1) + ' of ' + RUSH.length, G.Boss.INFO[RUSH[i][1]].name);
  }
  function startRush() {
    G.go(() => {
      G.Boss.end();
      G.clearTimers && G.clearTimers();
      const s = Object.assign(JSON.parse(JSON.stringify(G.freshState ? G.freshState() : S())), {
        mode: 'play',
        n: 1,
        lives: 5,
        maxHp: 160,
        maxMana: 100,
        ab: ABILS.slice(),
        got: [],
        check: null,
        rush: { i: 0, t0: 0 },
        bosses: [],
        time: 0,
        lv: null,
        frags: [],
        up: {}
      });
      G.S = s;
      rushLoad(0);
      s.mode = 'play';
    });
  }
  G.startRush = startRush;
  G.onGuardianDown = kind => {
    const s = S();
    if (!s.rush) return false;
    const i = s.rush.i + 1;
    if (i >= RUSH.length) {
      const tm = s.time;
      if (!X.rushBest || tm < X.rushBest) X.rushBest = tm;
      keep();
      G.achieve('rush');
      G.toast('Guardian rush won', 'Time ' + fmt(tm) + (X.rushBest === tm ? ' · new best' : ''));
      G.after(200, () =>
        G.go(() => {
          G.Boss.end();
          G.S = Object.assign(G.freshState ? G.freshState() : {}, { mode: 'title' });
          G.audio.setMood('story');
          G.audio.setBiome(0);
        })
      );
      return true;
    }
    G.toast(G.Boss.INFO[kind].name + ' falls', 'Next guardian…');
    G.after(150, () => G.go(() => rushLoad(i)));
    return true;
  };
})();
