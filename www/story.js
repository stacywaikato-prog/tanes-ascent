/* Tāne's Ascent — cutscenes, chapter cards, lore and ending */
(() => {
  const G = window.G,
    PI = Math.PI;
  const VW = 384,
    PH = 200,
    LW = 512,
    LH = 200;

  /* ================= LORE (one carving per heaven, one in Toi-o-ngā-Rangi) ================= */
  G.LORE = {
    1: {
      t: 'Te Kore and Te Pō',
      b: 'Before anything stood, there was Te Kore, the nothingness, and then Te Pō, the long night. Many whakapapa recite these ages of darkness before the world of light. Tāne descends from them.'
    },
    2: {
      t: 'Ranginui and Papatūānuku',
      b: 'The sky father and the earth mother lay clasped together. Their children were born and grew in the cramped dark between their bodies, with no room to stand.'
    },
    3: {
      t: 'The children of Rangi and Papa',
      b: 'Among the children were Tāne of the forests and birds, Tangaroa of the sea, Tūmatauenga of people and war, Rongo of cultivated food, Haumia-tiketike of wild food, Tāwhirimātea of the winds, and Whiro.'
    },
    4: {
      t: 'Tāwhirimātea',
      b: 'Not every child wanted the parents parted. Tāwhirimātea went with his father into the sky, and his storms still answer the separation. This heaven carries his anger.'
    },
    5: {
      t: 'The separation',
      b: 'Tāne lay on his back, set his feet against his father and his shoulders against his mother, and pushed until they parted. Light entered between them: Te Ao Mārama, the world of light.'
    },
    6: {
      t: 'Tāne-nui-a-Rangi',
      b: 'Tāne carries many names, each tied to a deed. As Tāne-mahuta he clothed his mother in forest. As Tāne-nui-a-Rangi he climbed to the heavens for knowledge. He also set the stars on his father’s body.'
    },
    7: {
      t: 'The many heavens',
      b: 'The number of heavens and their names differ from iwi to iwi. Many tellings count twelve, with Toi-o-ngā-Rangi as the highest, and Matangireia as the house within it.'
    },
    8: {
      t: 'Io-Matua-Kore',
      b: 'Some traditions speak of Io-Matua-Kore, the parentless one, who dwells in the uppermost heaven and keeps the baskets. Other traditions do not include Io. Both are part of the wider story.'
    },
    9: {
      t: 'Whiro',
      b: 'Whiro was the elder brother. He claimed the baskets by right of birth and resented Tāne for parting their parents. In many tellings he withdraws to the underworld and sends sickness and misfortune from there.'
    },
    10: {
      t: 'Ngā Kete o te Wānanga',
      b: 'Te Kete Tuauri holds peace, love and all things good. Te Kete Tuatea holds warfare and mākutu, and the crafts of food, wood, stone and earth. Te Kete Aronui holds karakia, literature, philosophy and ritual. Tellings differ; this follows Timoti Kāretu.'
    },
    11: {
      t: 'Ngā Whatu-kura',
      b: 'With the baskets came two sacred stones, Te Whatu-kura Huka-a-tai and Te Whatu-kura Rehu-tai. They added mana to the knowledge and were kept with it.'
    },
    12: {
      t: 'The whare wānanga',
      b: 'The knowledge was taught in houses of learning. It was treated as tapu: learned carefully, held by those trained to carry it, and passed on with intent.'
    },
    13: {
      t: 'Walking into the future',
      b: 'Kia whakatōmuri te haere whakamua. I walk backwards into the future, with my eyes fixed on my past. Knowledge from those who came before lights the way ahead.'
    }
  };

  /* ================= CHAPTER CARDS ================= */
  G.CHAPTER = {
    1: 'Light has entered the world, but the people do not yet know how to thrive. From Papatūānuku, Tāne begins the climb to the twelfth heaven, where the kete of knowledge wait.',
    2: 'Above the first forest grows a second, older one. The roots of the world reach up to meet him.',
    3: 'Tāne climbs into the clouds. Something ancient waits on the islands of mist: a guardian bound to Whiro.',
    4: 'The air turns. Tāwhirimātea never forgave the separation, and this heaven is his.',
    5: 'Gold light, still water, old carvings. The carvings already know Tāne’s name.',
    6: 'The moon rules this heaven, and the tide follows the moon. Its keeper tests all who climb.',
    7: 'Here Tāne dresses his father, Rangi, in stars. Each one he throws becomes a step over nothing.',
    8: 'Tahu-nui-a-Rangi, the great glow of the sky. The aurora moves like a living cloak, and mana gathers in its colours.',
    9: 'Black vines, cold mist, creatures twisted out of shape. Whiro has taken hold here.',
    10: 'This heaven is breaking apart. Carved houses drift in pieces, and any handhold may give way.',
    11: 'Light and darkness are at war. Here, the generations of Te Pō that Tāne descends from wait to stand with him.',
    12: 'Gold light and open gates. Behind Tāne, Whiro’s darkness begins to rise.',
    13: 'Toi-o-ngā-Rangi, the twelfth heaven. The kete are close. So is Whiro.'
  };

  G.TIPS = [
    'Slide down a rock wall, then jump off it. Cracked, tide and spirit stones are too smooth.',
    'Strike from behind for a critical hit.',
    'Swing your taiaha at an incoming bolt to knock it away.',
    'A pulsing gold ring means: strike this.',
    'Hold light to charge a stronger bolt. It costs more mana.',
    'Run, then crouch to slide under low gaps. Tunnels hide relics.',
    'Roll through attacks. You cannot be hurt mid-roll.',
    'A heavy strike breaks a guard.',
    'Carved pou save your journey and restore your health.',
    'Pounamu raises your health. Feathers raise your mana.',
    'Every heaven hides one carving. Look high and look behind walls.',
    'Watch for the glow before a guardian strikes.',
    'Mana is your light and your strength. It returns slowly, and faster as you land blows.'
  ];

  /* ================= CINEMATIC ENGINE ================= */
  {
    let down = 0;
    addEventListener(
      'pointerdown',
      () => {
        down++;
      },
      true
    );
    addEventListener(
      'pointerup',
      () => {
        down = Math.max(0, down - 1);
      },
      true
    );
    addEventListener(
      'pointercancel',
      () => {
        down = 0;
      },
      true
    );
    G.input.touchHeld = () => down > 0 && G.input.last === 'touch';
  }
  const C = (G.Cine = { shots: [], i: 0, t: 0, done: null });
  /* Story text reads like a visual novel: it types out, then waits for a tap ("Tap to continue"),
     or, with Auto on, waits long enough to read and moves on by itself. */
  const CPF = 1.8; // frames per letter as the text types out
  const auto = () => (G.prefs && G.prefs.story) === 'auto';
  const readTime = s => (s.text ? 70 + s.text.length * 2 : 0); // frames to read a line once it has typed out
  const typed = s => !s.text || C.n >= s.text.length;
  // frames this shot runs for when it moves on by itself
  C.durOf = s => (s.text && !s.full ? Math.max(s.dur, Math.ceil(s.text.length * CPF) + readTime(s)) : s.dur);
  const waits = s => s.text && !s.full && !s.hold && !s.noAdvance && !auto();
  C.play = (shots, done, opt = {}) => {
    C.shots = shots;
    C.i = 0;
    C.t = 0;
    C.n = 0;
    C.wt = 0;
    C.out = 0;
    C.ask = null;
    C.done = done;
    C.opt = opt; // { adSkip: skipping needs a rewarded ad in the app, skip: what skipping runs instead of done }
    G.S.mode = 'cine';
  };
  C.toggleAuto = () => {
    G.prefs.story = auto() ? 'tap' : 'auto';
    G.savePrefs && G.savePrefs();
    G.audio.sfx('select');
  };
  C.wantSkip = () => {
    if (!(C.opt && C.opt.adSkip)) return C.skip();
    C.ask = { sel: 0, t: 0, msg: '' };
    G.audio.sfx('popup');
  };
  C.skip = () => {
    const sk = C.opt && C.opt.skip;
    if (!sk) return C.finish();
    C.shots = [];
    C.done = null;
    C.opt = {};
    C.ask = null;
    sk();
  };
  C.askItems = () => [
    ['Keep watching', () => (C.ask = null)],
    [
      G.ads.enabled ? 'Skip the ending (watch an ad)' : 'Skip the ending',
      () => {
        if (!G.ads.enabled) return C.skip(); // the web version has no ads, so the skip is free there
        if (!G.ads.rewardReady) {
          G.ads.showRewarded(() => {}); // starts loading one
          C.ask.msg = 'No ad ready yet. Try again in a moment.';
          G.audio.sfx('error');
          return;
        }
        C.ask.wait = true;
        G.ads.showRewarded(got => {
          if (!C.ask) return;
          C.ask.wait = false;
          if (got) C.skip();
          else C.ask.msg = 'The ad didn’t finish. Watch it to the end to skip.';
        });
      }
    ]
  ];
  C.update = () => {
    const s = C.shots[C.i];
    if (!s) return;
    if (C.ask) {
      // "skip the ending?" — the story pauses underneath
      const A = C.ask,
        it = C.askItems();
      A.t++;
      if (A.wait) return;
      if (G.tap('down') || G.tap('up')) {
        A.sel = (A.sel + 1) % it.length;
        G.audio.sfx('select');
      }
      if (G.tap('back') || G.tap('pause')) {
        C.ask = null;
        G.audio.sfx('back');
      } else if (A.t > 10 && (G.tap('ok') || G.tap('jump') || G.tap('attack'))) {
        G.audio.sfx('confirm');
        it[A.sel][1]();
      }
      return;
    }
    C.t++;
    if (s.text && C.n < s.text.length) {
      C.n = Math.min(s.text.length, C.n + 1 / CPF);
      if (C.t % 5 === 0) G.audio.sfx('tick', 0.6);
    } else C.wt++;
    if (s.sfx && C.t === 1) G.audio.sfx(s.sfx);
    if (s.mood && C.t === 1) G.audio.setMood(s.mood, s.moodFade || 1.5);
    if (G.tap('pause') || G.tap('back')) return C.wantSkip();
    if (G.tap('light') && !s.full && !s.hold) C.toggleAuto();
    if (C.out) {
      // fading out after "continue"
      if (++C.out > 14) C.next();
      return;
    }
    if (s.hold) {
      // the separation, played: hold to push, in pulses; let go and the dark closes again
      const holding = G.btn('jump') || G.btn('attack') || G.btn('light') || G.btn('up') || (G.input.touchHeld && G.input.touchHeld());
      C.held = holding ? (C.held || 0) + 1 : 0;
      const pulse = 0.5 + 0.5 * Math.sin(C.t * 0.12);
      C.push = G.clamp((C.push || 0) + (holding ? 0.0014 + 0.0022 * pulse : -0.003), 0, 1);
      if (holding && Math.floor(C.t) % 14 === 0) {
        G.shake && G.shake(1 + C.push * 3);
        if (navigator.getGamepads) {
          const gp = [...navigator.getGamepads()].find(Boolean);
          gp &&
            gp.vibrationActuator &&
            gp.vibrationActuator.playEffect &&
            gp.vibrationActuator
              .playEffect('dual-rumble', { duration: 90, strongMagnitude: 0.3 + C.push * 0.6, weakMagnitude: 0.2 })
              .catch(() => {});
        }
      }
      if (holding && C.t % 30 === 0) G.audio.sfx('heavy', 0.4 + C.push * 0.6);
      if (C.push >= 1) {
        C.push = 0;
        C.held = 0;
        G.audio.sfx('roar');
        C.next();
      }
      return;
    }
    if (!s.noAdvance && (G.tap('ok') || G.tap('jump') || G.tap('attack')) && C.t > 20) {
      if (!typed(s)) C.n = s.text.length; // first tap shows the whole line
      else C.out = 1; // next tap moves on
      return;
    }
    if (waits(s)) return; // tap to continue: the line stays until you are ready
    if (C.t > C.durOf(s)) C.next();
  };
  C.next = () => {
    G.audio.sfx('select', 0.7);
    C.i++;
    C.t = 0;
    C.n = 0;
    C.wt = 0;
    C.out = 0;
    if (C.i >= C.shots.length) C.finish();
  };
  C.finish = () => {
    const d = C.done;
    C.shots = [];
    C.done = null;
    C.ask = null;
    C.opt = {};
    if (d) d();
  };
  const hit = (x, y, w, h, fn) => G.addHit && G.addHit(x, y, w, h, fn);
  const skipBtn = full => {
    const touch = G.input.last === 'touch',
      label = touch ? 'SKIP ❯❯' : G.prompt('back') + ': skip';
    G.txt(label, VW - 6, G.VH - 5, { size: 4, font: 'mono', color: full ? '#5a4a44' : '#8f7f70', align: 'right' });
    hit(VW - 52, G.VH - 13, 52, 13, () => C.wantSkip());
  };
  C.draw = ctx => {
    const s = C.shots[C.i];
    if (!s) return;
    const D = C.durOf(s),
      k = Math.min(1, C.t / D);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, VW, G.VH);
    s.draw(ctx, C.t, k);
    if (s.full) {
      skipBtn(true);
      return drawAsk(ctx);
    }
    // letterbox
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, VW, 18);
    ctx.fillRect(0, G.VH - 52, VW, 52);
    // fade in/out (a line waiting for a tap stays up; it fades once you continue)
    const fi = Math.min(1, C.t / 18),
      fo = C.out ? 1 - C.out / 14 : waits(s) ? 1 : Math.min(1, (D - C.t) / 18),
      a = 1 - Math.min(fi, Math.max(0, fo));
    if (a > 0) {
      ctx.fillStyle = `rgba(0,0,0,${a})`;
      ctx.fillRect(0, 18, VW, G.VH - 70);
    }
    if (s.title) G.txt(s.title, VW / 2, 34, { size: s.titleSize || 14, font: 'display', color: '#f2c14e', align: 'center', alpha: fi });
    if (s.text) G.txt(s.text.slice(0, Math.floor(C.n)), VW / 2, G.VH - 44, { size: 6.2, font: 'body', color: '#efe6d2', align: 'center', maxW: 330, lh: 9 });
    if (s.tip) G.txt('TIP  ' + s.tip, 8, 11, { size: 4, font: 'mono', color: '#c2452a', maxW: 300 });
    const touch = G.input.last === 'touch';
    if (s.hold) {
      const pul = 0.55 + 0.45 * Math.sin(C.t * 0.15);
      G.txt(touch ? 'Press and hold to push' : 'Hold ' + G.prompt('jump') + ' to push', VW / 2, G.VH - 18, {
        size: 6,
        font: 'display',
        color: '#f2c14e',
        align: 'center',
        alpha: C.t > 60 ? pul : 0
      });
      ctx.fillStyle = '#2a1a14';
      ctx.fillRect(VW / 2 - 50, G.VH - 12, 100, 3);
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(VW / 2 - 50, G.VH - 12, 100 * (C.push || 0), 3);
      skipBtn();
      return drawAsk(ctx);
    }
    // bottom row: AUTO toggle · continue prompt · SKIP
    const on = auto();
    G.txt((touch ? '' : G.prompt('light') + ': ') + 'AUTO ' + (on ? 'ON ▶' : 'OFF'), 6, G.VH - 5, {
      size: 4,
      font: 'mono',
      color: on ? '#f2c14e' : '#8f7f70'
    });
    hit(0, G.VH - 13, 64, 13, () => C.toggleAuto());
    if (s.text && !s.noAdvance) {
      const done = typed(s),
        blink = 0.5 + 0.5 * Math.sin(C.t * 0.15);
      if (done && !on) {
        G.txt(touch ? '▼  Tap to continue' : '▼  ' + G.prompt('ok') + ': continue', VW / 2, G.VH - 5, {
          size: 4.6,
          font: 'display',
          color: '#f2c14e',
          align: 'center',
          alpha: 0.55 + 0.45 * blink
        });
      } else if (on && done) {
        // auto: a thin bar shows when it will move on
        const r = G.clamp(C.wt / readTime(s), 0, 1);
        ctx.fillStyle = '#2a1a14';
        ctx.fillRect(VW / 2 - 30, G.VH - 7, 60, 2);
        ctx.fillStyle = '#f2c14e';
        ctx.fillRect(VW / 2 - 30, G.VH - 7, 60 * r, 2);
      }
    }
    skipBtn();
    drawAsk(ctx);
  };
  function drawAsk(ctx) {
    const A = C.ask;
    if (!A) return;
    ctx.fillStyle = 'rgba(0,0,0,.88)';
    ctx.fillRect(0, 0, VW, G.VH);
    G.txt('SKIP THE ENDING?', VW / 2, 70, { size: 11, font: 'display', color: '#f2c14e', align: 'center' });
    G.txt('Tāne’s climb is complete and your journey is saved. Skipping goes straight to the title screen.', VW / 2, 84, {
      size: 5,
      font: 'body',
      color: '#efe6d2',
      align: 'center',
      maxW: 290
    });
    if (A.wait) {
      G.txt('Playing the ad…', VW / 2, 116, { size: 5, font: 'mono', color: '#8f7f70', align: 'center' });
      return;
    }
    C.askItems().forEach(([label, fn], i) => {
      const y = 108 + i * 16,
        sel = i === A.sel;
      if (sel) {
        ctx.fillStyle = '#a8361f';
        ctx.fillRect(VW / 2 - 90, y - 7, 180, 13);
        ctx.fillStyle = '#f2c14e';
        ctx.fillRect(VW / 2 - 90, y - 7, 2, 13);
      }
      G.txt(label, VW / 2, y + 2, { size: 5.4, font: 'body', color: sel ? '#ffffff' : '#d9ccb8', align: 'center' });
      hit(VW / 2 - 90, y - 7, 180, 13, () => {
        A.sel = i;
        G.audio.sfx('confirm');
        fn();
      });
    });
    if (A.msg) G.txt(A.msg, VW / 2, 148, { size: 4.4, font: 'body', color: '#e0603a', align: 'center', maxW: 280 });
  }

  /* ================= DRAW HELPERS ================= */
  const grad = (ctx, a, b, y0 = 18, y1 = 188) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, VW, y1 - y0);
  };
  const starsCache = Array.from({ length: 120 }, (_, i) => {
    const r = G.rng(i * 7 + 1);
    return [r() * VW, 18 + r() * 160, r()];
  });
  const drawStars = (ctx, a, t) => {
    for (const [x, y, s] of starsCache) {
      ctx.fillStyle = `rgba(239,230,210,${a * (0.3 + 0.7 * Math.abs(Math.sin(t * 0.02 + s * 9)))})`;
      ctx.fillRect(x, y, s > 0.9 ? 2 : 1, 1);
    }
  };
  function vignette(ctx, n, t, pan = 0) {
    const b = G.buildBiome(n);
    ctx.drawImage(b.skyC, 0, 18, VW, 170);
    const lay = (img, par, y) => {
      let ox = -(((t * par + pan) % 512) + 512) % 512;
      for (let x = ox; x < VW; x += 512) ctx.drawImage(img, x, y);
    };
    lay(b.farC, 0.15, -2);
    lay(b.midC, 0.4, -10);
    ctx.fillStyle = '#060406';
    ctx.fillRect(0, 168, VW, 22);
    ctx.beginPath();
    ctx.moveTo(220, 190);
    ctx.lineTo(230, 166);
    ctx.lineTo(300, 160);
    ctx.lineTo(330, 190);
    ctx.fill();
    const sp = G.tane('idle', Math.floor(t / 10) % 4);
    ctx.drawImage(G.tint(sp.r, '#060406'), 252, 116);
  }
  function heavens(ctx, t, glow) {
    for (let i = 0; i < 12; i++) {
      const b = G.BIOMES[12 - i];
      ctx.fillStyle = G.alpha(b.sky[1], 0.85);
      const y = 22 + i * 11;
      ctx.beginPath();
      ctx.ellipse(VW / 2, y + 60, 190 - i * 4, 8, 0, 0, 7);
      ctx.fill();
    }
    if (glow) G.glow(ctx, VW / 2, 30, 80, '#fff1c0', 0.6);
  }
  function whare(ctx, x, y, s, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y);
    ctx.lineTo(x - 14 * s, y - 10 * s);
    ctx.lineTo(x, y - 20 * s);
    ctx.lineTo(x + 14 * s, y - 10 * s);
    ctx.lineTo(x + 14 * s, y);
    ctx.fill();
    ctx.fillStyle = '#b8361f';
    ctx.fillRect(x - 15 * s, y - 11 * s, 2 * s, 2 * s);
    ctx.beginPath();
    ctx.moveTo(x - 16 * s, y - 9 * s);
    ctx.lineTo(x, y - 21 * s);
    ctx.lineTo(x + 16 * s, y - 9 * s);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#b8361f';
    ctx.stroke();
    ctx.lineWidth = 1;
  }
  function waka(ctx, x, y, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 26, y);
    ctx.quadraticCurveTo(x, y + 8, x + 26, y);
    ctx.lineTo(x + 30, y - 8);
    ctx.lineTo(x + 24, y - 1);
    ctx.lineTo(x - 24, y - 1);
    ctx.lineTo(x - 30, y - 10);
    ctx.fill();
    for (let i = -3; i <= 3; i++) ctx.fillRect(x + i * 6, y - 7, 2, 6);
  }
  const person = (ctx, x, y, c, k = 1) => {
    const sp = G.figure('person');
    ctx.drawImage(G.tint(sp.r, c), x - 32 * k, y - 48 * k, 64 * k, 48 * k);
  };

  /* ================= OPENING ================= */
  G.opening = done =>
    C.play(
      [
        {
          dur: 300,
          mood: 'o1',
          text: 'Before the world of light, there was Te Pō, the long night.',
          draw: (ctx, t) => {
            grad(ctx, '#020104', '#08040c');
            drawStars(ctx, 0.25, t);
            for (let i = 0; i < 3; i++) G.glow(ctx, 100 + i * 90 + Math.sin(t * 0.01 + i) * 20, 100, 40, '#2a1a3a', 0.3);
          }
        },
        {
          dur: 360,
          text: 'Ranginui, the sky, and Papatūānuku, the earth, lay clasped together. Their children lived in the cramped dark between them.',
          draw: (ctx, t) => {
            grad(ctx, '#05040a', '#0c0810');
            const br = Math.sin(t * 0.03) * 1.5;
            ctx.drawImage(G.figure('rangi').r, 32, 50 + br, 320, 240 * 0.5);
            ctx.drawImage(G.figure('papa').r, 32, 92 - br, 320, 240 * 0.5);
            for (let i = 0; i < 6; i++) {
              const sp = G.tane(i % 2 ? 'crouch' : 'hang', 0);
              ctx.drawImage(G.tint(sp.r, '#2a1a12'), 70 + i * 42, 100, 24, 24);
            }
          }
        },
        {
          dur: 99999,
          hold: true,
          mood: 'o2',
          text: 'Tāne lay on his back, set his feet against his father, and pushed.',
          draw: (ctx, t) => {
            const k = G.clamp(C.push || 0, 0, 1),
              sh = C.held ? (Math.random() - 0.5) * (1 + k * 3) : 0;
            ctx.save();
            ctx.translate(sh, sh * 0.5);
            grad(ctx, '#05040a', G.mix('#0c0810', '#3a2a5a', k));
            const lift = Math.pow(k, 1.6) * 70;
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 18, VW, 170);
            ctx.clip();
            if (k > 0.3) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              const g = ctx.createLinearGradient(0, 80 - lift, 0, 130);
              g.addColorStop(0, `rgba(255,241,192,0)`);
              g.addColorStop(0.5, `rgba(255,241,192,${(k - 0.3) * 0.9})`);
              g.addColorStop(1, 'rgba(255,241,192,0)');
              ctx.fillStyle = g;
              ctx.fillRect(0, 70 - lift, VW, 80 + lift);
              ctx.restore();
            }
            ctx.drawImage(G.figure('rangi').r, 32, 46 - lift, 320, 120);
            ctx.drawImage(G.figure('papa').r, 32, 100, 320, 120);
            const sp = G.tane('push', 0);
            ctx.drawImage(sp.r, 168, 82 - lift * 0.4, 48, 48);
            ctx.restore();
            ctx.restore();
          }
        },
        {
          dur: 300,
          text: 'Light flooded in. Te Ao Mārama, the world of light, had begun.',
          mood: 'o3',
          moodFade: 0.6,
          sfx: 'treasure',
          draw: (ctx, t, k) => {
            grad(ctx, G.mix('#fff6dc', '#4a8acc', k), G.mix('#ffffff', '#a8d070', k));
            const b = G.buildBiome(2);
            ctx.globalAlpha = k;
            ctx.drawImage(b.farC, -60, -10);
            ctx.globalAlpha = 1;
            ctx.fillStyle = `rgba(255,255,255,${1 - k})`;
            ctx.fillRect(0, 18, VW, 170);
          }
        },
        {
          dur: 300,
          text: 'Ranginui grieved for Papatūānuku. His tears fell as rain, and still do.',
          draw: (ctx, t) => {
            grad(ctx, '#2a3a5a', '#5a7a8a');
            ctx.fillStyle = '#2a3a2a';
            ctx.fillRect(0, 150, VW, 40);
            ctx.fillStyle = 'rgba(200,220,255,.55)';
            for (let i = 0; i < 160; i++) {
              const r = G.rng(i * 3 + 1),
                x = (r() * VW + t * 0.6) % VW,
                y = 18 + ((r() * 170 + t * (3 + r() * 2)) % 170);
              ctx.fillRect(x, y, 1, 4);
            }
            const sp = G.tane('idle', Math.floor(t / 10) % 4);
            ctx.drawImage(G.tint(sp.r, '#0a0c14'), 168, 112);
          }
        },
        {
          dur: 330,
          text: 'People lived in the new world, but they did not yet have the knowledge to thrive.',
          draw: (ctx, t) => {
            grad(ctx, '#0a0e1e', '#1a1a2a');
            drawStars(ctx, 0.7, t);
            ctx.fillStyle = '#05060a';
            ctx.fillRect(0, 160, VW, 30);
            G.glow(ctx, 190, 156, 40 + Math.sin(t * 0.3) * 3, '#ff8a3a', 0.5);
            ctx.fillStyle = '#ffb060';
            ctx.fillRect(188, 154, 4, 4);
            [150, 170, 210, 230].forEach((x, i) => person(ctx, x, 166, '#120c10', 0.7));
          }
        },
        {
          dur: 360,
          text: 'Tāne learned that the treasures of knowledge were kept in the highest heaven. His brother Whiro meant to stop him.',
          draw: (ctx, t) => {
            grad(ctx, '#0a0820', '#2a1a3a');
            heavens(ctx, t, true);
            const w = G.bossSprite('whiro', Math.floor(t / 8) % 4);
            ctx.globalAlpha = 0.7 + 0.2 * Math.sin(t * 0.05);
            ctx.drawImage(w.r, 300, 60, 72, 90);
            ctx.globalAlpha = 1;
            const sp = G.tane('victory', 0);
            ctx.drawImage(G.tint(sp.r, '#0a0610'), 60, 120, 64, 64);
          }
        },
        {
          dur: 260,
          title: "TĀNE'S ASCENT",
          titleSize: 22,
          text: 'Ngā Kete o te Wānanga',
          sfx: 'gate',
          draw: (ctx, t) => {
            vignette(ctx, 1, t);
          }
        }
      ],
      done
    );

  /* ================= CHAPTER ================= */
  /* the climb between heavens: Tāne goes up a vine through the cloud layer into the next sky */
  const climbShot = n => ({
    dur: 130,
    full: true,
    sfx: 'climbup',
    draw: (ctx, t, k) => {
      const lo = Math.min(1, (n - 1) / 12),
        g = ctx.createLinearGradient(0, 0, 0, G.VH);
      g.addColorStop(0, `rgb(${20 + lo * 200},${18 + lo * 150},${40 + lo * 40})`);
      g.addColorStop(1, '#05030a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, G.VH);
      for (let i = 0; i < 40; i++) {
        const x = (i * 97) % VW,
          y = ((i * 53 + t * (0.4 + (i % 3) * 0.3)) % (G.VH + 20)) - 10;
        ctx.fillStyle = `rgba(255,246,220,${0.15 + (i % 4) * 0.08})`;
        ctx.fillRect(x, y, 1, 1 + (i % 3));
      }
      for (let i = 0; i < 7; i++) {
        const y = ((i * 41 + t * 1.6) % (G.VH + 80)) - 40,
          x = (i * 71) % VW;
        ctx.fillStyle = 'rgba(230,226,240,.12)';
        ctx.beginPath();
        ctx.ellipse(x, y, 60, 10, 0, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#2a4a26';
      ctx.fillRect(VW / 2 + 2, 0, 3, G.VH);
      for (let y = (t * 1.6) % 12; y < G.VH; y += 12) ctx.fillRect(VW / 2 + (y % 24 < 12 ? -1 : 5), y, 3, 2);
      const sp = G.tane('climb', Math.floor(t / 7) % 4),
        ty = G.VH * 0.62 - k * 30;
      ctx.drawImage(sp.r, Math.round(VW / 2 - 21), Math.round(ty - 24));
      const a = Math.min(1, t / 20, (130 - t) / 20);
      ctx.fillStyle = `rgba(0,0,0,${1 - a})`;
      ctx.fillRect(0, 0, VW, G.VH);
    }
  });
  G.chapter = (n, done) => {
    const b = G.buildBiome(n);
    const shots = [
      { dur: 300, title: b.name.toUpperCase() + ' · ' + b.sub, text: G.CHAPTER[n], draw: (ctx, t) => vignette(ctx, n, t, n * 60) }
    ];
    if (n >= 2 && !(G.prefs && G.prefs.calm)) shots.unshift(climbShot(n));
    shots[0].mood = 'h' + n; // the heaven's theme begins on its chapter card
    G.audio.preloadScore(['h' + n]);
    C.play(shots, done);
  };

  /* ================= ENDING ================= */
  G.ending = done => {
    const tr = [
      ['Te Kete Tuauri', 'Peace, love, and all things good.'],
      ['Te Kete Tuatea', 'Warfare and mākutu, and the crafts of food, wood, stone and earth.'],
      ['Te Kete Aronui', 'Karakia, literature, philosophy and ritual.']
    ];
    const chamber = (ctx, t) => {
      grad(ctx, '#2a1a08', '#5a3a14');
      for (let i = 0; i < 6; i++) {
        const x = 30 + i * 66;
        ctx.fillStyle = '#3a2410';
        ctx.fillRect(x, 40, 14, 150);
        for (let y = 46; y < 186; y += 9) {
          ctx.fillStyle = '#b8361f';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 7, y + 5);
          ctx.lineTo(x + 14, y);
          ctx.fill();
          ctx.fillStyle = '#efe6d2';
          ctx.fillRect(x + 6, y + 1, 2, 2);
        }
      }
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(VW / 2, 18, VW / 2, 188);
      g.addColorStop(0, 'rgba(255,241,192,.6)');
      g.addColorStop(1, 'rgba(255,241,192,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(VW / 2 - 20, 18);
      ctx.lineTo(VW / 2 + 20, 18);
      ctx.lineTo(VW / 2 + 70, 188);
      ctx.lineTo(VW / 2 - 70, 188);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#1a0e04';
      ctx.fillRect(0, 168, VW, 22);
    };
    const shots = [
      ...(G.pushShots ? G.pushShots(grad) : []),
      {
        dur: 300,
        text: 'Whiro withdrew into the dark below, and looked back up once, alone. In Matangireia, the house at the top of the heavens, Io-matua-kore gave Tāne the kete.',
        draw: (ctx, t, k) => {
          chamber(ctx, t);
          const sp = G.tane('walk', Math.floor(t / 5) % 8);
          ctx.drawImage(sp.r, 20 + k * 150, 124);
        }
      },
      ...tr.map(([name, text], i) => ({
        dur: 280,
        title: name,
        text,
        sfx: 'relic',
        draw: (ctx, t, k) => {
          chamber(ctx, t);
          const sp = G.tane('collect', 0);
          ctx.drawImage(sp.r, 170, 124);
          const y = 40 + Math.min(1, k * 2) * 60;
          G.glow(ctx, VW / 2, y + 8, 40, '#f2c14e', 0.7);
          ctx.drawImage(G.itemSprite('kete').r, VW / 2 - 16, y - 8, 32, 32);
          for (let j = 0; j < i; j++) ctx.drawImage(G.itemSprite('kete').r, 120 + j * 22, 172, 16, 16);
        }
      })),
      {
        dur: 300,
        title: 'Ngā Whatu-kura',
        text: 'Te Whatu-kura Huka-a-tai and Te Whatu-kura Rehu-tai. Two sacred stones to add mana to all that was given.',
        sfx: 'treasure',
        draw: (ctx, t, k) => {
          chamber(ctx, t);
          const sp = G.tane('collect', 0);
          ctx.drawImage(sp.r, 170, 124);
          [
            ['whatu1', -30],
            ['whatu2', 30]
          ].forEach(([s, o]) => {
            const y = 50 + Math.min(1, k * 2) * 50;
            G.glow(ctx, VW / 2 + o, y + 8, 30, '#dde8ff', 0.6);
            ctx.drawImage(G.itemSprite(s).r, VW / 2 + o - 12, y - 4, 24, 24);
          });
          for (let j = 0; j < 3; j++) ctx.drawImage(G.itemSprite('kete').r, 120 + j * 22, 172, 16, 16);
        }
      },
      ...(G.homeShots ? G.homeShots(vignette) : []),
      {
        dur: 330,
        text: 'Knowledge spread out from the summit, down through every heaven, into the world below.',
        sfx: 'power',
        draw: (ctx, t, k) => {
          grad(ctx, '#0a0820', '#1a1030');
          heavens(ctx, t, true);
          for (let i = 0; i < 5; i++) {
            const r = (t * 1.4 + i * 60) % 300;
            ctx.strokeStyle = G.alpha('#fff1c0', Math.max(0, 1 - r / 300) * 0.8);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(VW / 2, 30, r, r * 0.35, 0, 0, 7);
            ctx.stroke();
          }
          ctx.lineWidth = 1;
          ctx.fillStyle = '#1a2a14';
          ctx.beginPath();
          ctx.ellipse(VW / 2, 200, 240, 30, 0, 0, 7);
          ctx.fill();
        }
      },
      {
        dur: 360,
        text: 'It was taught in the whare wānanga and carried by the people. Gardens grew. Waka crossed the ocean. Carvers told the stories in wood.',
        draw: (ctx, t, k) => {
          grad(ctx, '#f2a65a', '#ffe0a0');
          G.glow(ctx, 300, 120, 70, '#ffffff', 0.6);
          ctx.fillStyle = '#3a6aa8';
          ctx.fillRect(0, 150, VW, 40);
          waka(ctx, 320 - k * 40, 160, '#3a2010');
          ctx.fillStyle = '#4a6a2a';
          ctx.fillRect(0, 140, 230, 50);
          for (let r = 0; r < 4; r++)
            for (let c = 0; c < 8; c++) {
              ctx.fillStyle = '#2e4a1a';
              ctx.fillRect(16 + c * 12, 150 + r * 8, 6, 3);
              ctx.fillStyle = '#6aaa4a';
              ctx.fillRect(18 + c * 12, 148 + r * 8, 2, 2);
            }
          whare(ctx, 160, 148, 1.6, '#5a341e');
          person(ctx, 120, 152, '#2a180c', 0.8);
          person(ctx, 200, 152, '#2a180c', 0.8);
          person(ctx, 60, 152, '#2a180c', 0.7);
        }
      },
      {
        dur: 330,
        title: 'Kia whakatōmuri te haere whakamua',
        text: 'I walk backwards into the future, with my eyes fixed on my past.',
        sfx: 'gate',
        draw: (ctx, t, k) => {
          grad(ctx, G.mix('#2a1a3a', '#f2c14e', k), G.mix('#f2a65a', '#fff1c0', k));
          G.glow(ctx, VW / 2, 170 - k * 40, 90, '#ffffff', 0.7);
          ctx.fillStyle = '#1a1008';
          ctx.beginPath();
          ctx.moveTo(0, 190);
          ctx.lineTo(0, 160);
          ctx.quadraticCurveTo(VW / 2, 140, VW, 165);
          ctx.lineTo(VW, 190);
          ctx.fill();
          const sp = G.tane('victory', 0);
          ctx.drawImage(G.tint(sp.r, '#1a1008'), VW / 2 - 24, 104);
        }
      }
    ];
    C.play(
      shots,
      () => {
        G.endingSong = true;
        G.audio.song('credits', true);
        G.credits(done);
      },
      { adSkip: true, skip: done }
    );
  };
  G.credits = done => {
    /* The credits roll as Stacy's credits song plays: the camera drifts down through all twelve heavens to
     Papatūānuku, then holds on Tāne and the three kete at dawn. The roll is timed to end with the song. */
    const st = G.audio.songTime('credits'),
      rem = st.d ? st.d - st.t : 150;
    const D = Math.round(G.clamp(rem, 45, 175) * 60),
      FIN = 15 * 60,
      ROLL = D - FIN;
    const lines = [
      ['display', 14, "TĀNE'S ASCENT"],
      ['body', 7, 'Ngā Kete o te Wānanga'],
      ['gap'],
      ['gap'],
      ['mono', 5, 'A GAME BY'],
      ['display', 10, 'Stacy'],
      ['gap'],
      ['mono', 5, 'PUBLISHED BY'],
      ['display', 9, 'SW Aotearoa'],
      ['gap'],
      ['mono', 5, 'CULTURAL LEAD'],
      ['body', 7, 'Stacy'],
      ['gap'],
      ['mono', 5, 'STORY'],
      ['body', 6, 'The journey of Tāne-nui-a-Rangi to the uppermost heaven,'],
      ['body', 6, 'as it is told, in many forms, across Aotearoa.'],
      ['gap'],
      ['mono', 5, 'MUSIC'],
      ['body', 6, '“Ascent of the Sacred Peak” by Stacy'],
      ['body', 6, '“Ascent of the Sacred Peak” (credits) by Stacy'],
      ['gap'],
      ['mono', 5, 'DESIGN, CODE, PIXEL ART AND SOUND EFFECTS'],
      ['body', 6, "Generated with Claude from Stacy's brief"],
      ['gap'],
      ['mono', 5, 'SOURCES'],
      ['body', 6, 'The Knowledge Basket: the legend of ngā kete o te wānanga'],
      ['body', 6, 'Timoti Kāretu, “Te Kete Tuawhā, Te Kete Aroiti” (Te Kaharoa, 2008)'],
      ['gap'],
      ['mono', 5, 'A NOTE ON THE STORY'],
      ['body', 6, 'Tellings, names, and the number of heavens differ between iwi.'],
      ['body', 6, 'This game follows a common outline and claims no single authority.'],
      ['body', 6, 'Tradition says each heaven held its own tests. The tests in this game are imagined.'],
      ['body', 6, 'Seek out the people who hold these stories.'],
      ['gap'],
      ['mono', 5, 'YOUR JOURNEY'],
      ['body', 6, `${G.S.feathers} feathers · ${G.S.relics} pounamu · ${G.S.lore.length} of 13 carvings`],
      ['gap'],
      ['mono', 5, 'MADE FOR'],
      ['body', 6, 'Rangatahi, and everyone who wants to learn these stories.']
    ];
    const H = lines.reduce((h, [f, s]) => h + (f === 'gap' ? 12 : s * 1.6 + 4), 0),
      speed = (G.VH + H + 30) / ROLL;
    const motes = Array.from({ length: 46 }, (_, i) => {
      const r = G.rng(i * 31 + 5);
      return [r() * VW, r() * G.VH, 0.2 + r() * 0.5, r() * 7];
    });
    for (let n = 1; n <= 13; n++) G.buildBiome(n);
    const layer = (n, a, t, warm) => {
      if (a <= 0) return;
      const b = G.buildBiome(n);
      ctx0.save();
      ctx0.globalAlpha = a;
      ctx0.drawImage(b.skyC, 0, 0, VW, G.VH);
      const fx = -((t * 0.12) % LW),
        mx = -((t * 0.3) % LW);
      for (const o of [0, LW]) {
        ctx0.drawImage(b.farC, fx + o, G.VH - LH - 4);
        ctx0.drawImage(b.midC, mx + o, G.VH - LH + 18);
      }
      if (warm) {
        ctx0.globalCompositeOperation = 'soft-light';
        ctx0.fillStyle = '#ffb060';
        ctx0.fillRect(0, 0, VW, G.VH);
      }
      ctx0.restore();
    };
    let ctx0 = null;
    C.play(
      [
        {
          dur: D,
          full: true,
          noAdvance: true,
          draw: (ctx, t) => {
            ctx0 = ctx;
            if (t < ROLL) {
              // the descent: heaven 13 down to Papatūānuku, each crossfading into the one below
              const seg = ROLL / 13,
                i = Math.min(12, Math.floor(t / seg)),
                k = (t - i * seg) / seg,
                n = 13 - i,
                x = G.clamp((k - 0.72) / 0.28, 0, 1);
              layer(n, 1, t);
              if (n > 1) layer(n - 1, x, t, n - 1 === 1);
              ctx.fillStyle = `rgba(6,3,10,${n >= 12 ? 0.72 : 0.6})`;
              ctx.fillRect(0, 0, VW, G.VH);
              const g = ctx.createLinearGradient(VW / 2 - 150, 0, VW / 2 + 150, 0);
              g.addColorStop(0, 'rgba(0,0,0,0)');
              g.addColorStop(0.5, 'rgba(0,0,0,.35)');
              g.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = g;
              ctx.fillRect(0, 0, VW, G.VH);
              for (const [mx, my, sp, ph] of motes) {
                const y = (my - t * sp) % G.VH;
                const yy = y < 0 ? y + G.VH : y;
                ctx.fillStyle = `rgba(255,241,192,${0.25 + 0.35 * Math.abs(Math.sin(t * 0.03 + ph))})`;
                ctx.fillRect(Math.round(mx + Math.sin(t * 0.01 + ph) * 6), Math.round(yy), 1, 1);
              }
              let y = G.VH + 10 - t * speed;
              for (const [f, s, txt] of lines) {
                if (f === 'gap') {
                  y += 12;
                  continue;
                }
                if (y > -12 && y < G.VH + 12) {
                  const edge = Math.min(1, Math.min(y - 14, G.VH - 14 - y) / 26);
                  G.txt(txt, VW / 2, y, {
                    size: s,
                    font: f,
                    color: f === 'mono' ? '#e0603a' : f === 'display' ? '#f2c14e' : '#efe6d2',
                    align: 'center',
                    alpha: Math.max(0, edge)
                  });
                }
                y += s * 1.6 + 4;
              }
              const capA = Math.min(1, k * 4, (1 - k) * 4);
              G.txt(n === 1 ? 'PAPATŪĀNUKU' : G.BIOMES[n].name.toUpperCase() + (n === 13 ? ' · TOI-O-NGĀ-RANGI' : ''), 10, G.VH - 10, {
                size: 4,
                font: 'mono',
                color: '#b8a890',
                alpha: capA * 0.9
              });
            } else {
              // the last card: dawn on Papatūānuku, Tāne with the three kete
              const u = t - ROLL,
                a = Math.min(1, u / 90);
              layer(1, 1, t, true);
              ctx.fillStyle = `rgba(20,10,4,${0.35 - 0.15 * a})`;
              ctx.fillRect(0, 0, VW, G.VH);
              G.glow(ctx, VW / 2, 150, 110, '#ffd890', 0.55 * a);
              const sp = G.tane('victory', 0);
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(sp.r, Math.round(VW / 2 - sp.r.width), 186 - sp.r.height * 2, sp.r.width * 2, sp.r.height * 2);
              for (let j = 0; j < 3; j++) {
                const kx = VW / 2 - 56 + j * 48,
                  ky = 190;
                G.glow(ctx, kx + 8, ky + 8, 14, '#f2c14e', 0.5 * a);
                ctx.drawImage(G.itemSprite('kete').r, kx, ky, 16, 16);
              }
              G.txt('Ngā mihi', VW / 2, 70, { size: 16, font: 'display', color: '#f2c14e', align: 'center', alpha: Math.min(1, u / 60) });
              G.txt('Thank you for playing Tāne’s Ascent', VW / 2, 92, {
                size: 6.5,
                font: 'body',
                color: '#efe6d2',
                align: 'center',
                alpha: G.clamp((u - 60) / 60, 0, 1)
              });
              G.txt('Tāne-te-wānanga-ā-rangi · Tāne, bringer of knowledge from the sky', VW / 2, 106, {
                size: 5.2,
                font: 'body',
                color: '#e8c890',
                align: 'center',
                alpha: G.clamp((u - 120) / 60, 0, 1)
              });
            }
            const fin = Math.min(1, t / 90),
              fout = Math.min(1, (D - t) / 180),
              a = 1 - Math.min(fin, fout);
            if (a > 0) {
              ctx.fillStyle = `rgba(0,0,0,${a})`;
              ctx.fillRect(0, 0, VW, G.VH);
            }
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, VW, 8);
            ctx.fillRect(0, G.VH - 4, VW, 4);
          }
        }
      ],
      done
    );
  };

  /* ================= LORE BOOK ================= */
  G.drawLoreIllustration = (ctx, n, x, y, w, h, t) => {
    const b = G.buildBiome(Math.min(13, n));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(b.skyC, x, y, w, h);
    ctx.drawImage(b.farC, x - ((t * 0.2) % 200), y - 20, 512 * (h / 160), 200 * (h / 160));
    ctx.drawImage(b.midC, x - ((t * 0.4) % 200), y - 10, 512 * (h / 160), 200 * (h / 160));
    ctx.restore();
    ctx.strokeStyle = '#c2452a';
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  };
})();
