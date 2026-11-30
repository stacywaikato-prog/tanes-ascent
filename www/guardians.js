/* Tāne's Ascent — three more guardians: Pouākai (Rangi Tuatoru), the Hollow Host (Rangi Tuawhitu), Shadow Tāne (Rangi Tuangahuru).
   Each registers with G.Boss.ext and reuses the shared boss frame (barrier, intro card, telegraph ring, health bar, finish). */
(() => {
  const G = window.G,
    B = G.Boss,
    PI = Math.PI;
  const P = () => G.World.P;
  const banner = (b, txt) => {
    b.phase = 2;
    G.bossBanner(txt);
    G.audio.sfx('phase');
  };

  Object.assign(B.INFO, {
    pouakai: {
      name: 'Pouākai',
      line: 'The great hunting bird, sent by Whiro. Dodge its dive, then strike while it is grounded.',
      hp: 34,
      tip: 'WEAKNESS: the ground. Dodge its dive, then strike while it is grounded.',
      reward: null
    },
    host: {
      name: 'The Hollow Host',
      line: 'A swarm of lost wairua. Only one is the heart. Come close or strike a decoy to see it.',
      hp: 38,
      tip: 'WEAKNESS: the glowing heart. Get close to light it, then strike that one.',
      reward: null
    },
    shadow: {
      name: 'Shadow Tāne',
      line: 'Whiro made a shadow from your own climb. It knows your moves. Punish it when it overreaches.',
      hp: 46,
      tip: 'WEAKNESS: overreaching. Bait its dash or leap, then strike while it recovers.',
      reward: null
    }
  });

  /* ================= POUĀKAI — dive, ground, rise ================= */
  B.ext.pouakai = {
    mood: 'boss4',
    cry: 'screech',
    touch: 16,
    start(b, A, fl) {
      Object.assign(b, { w: 40, h: 22, x: A.x1 - 120, y: fl - 120, st: 'circle', stT: 100, tx: 0, ty: 0, dives: 0, home: fl - 118 });
    },
    weak: b => (b.st === 'grounded' ? [b.x + b.w / 2, b.y - 16] : null),
    body: b => (b.st === 'grounded' ? null : { x: b.x + 6, y: b.y + 4, w: b.w - 12, h: b.h - 8 }),
    mult: b => (b.st === 'grounded' ? 1.6 : b.st === 'circle' || b.st === 'rise' ? 0.6 : 1),
    update(b, p, px, A, fl, hp) {
      if (hp < 0.5 && b.phase === 1) banner(b, 'The Pouākai screams');
      const mid = (A.x0 + A.x1) / 2;
      if (b.st === 'circle') {
        const tx = mid + Math.sin(b.t * 0.018) * 170,
          ty = b.home + Math.sin(b.t * 0.05) * 14;
        b.x += (tx - b.w / 2 - b.x) * 0.04;
        b.y += (ty - b.y) * 0.06;
        b.face = Math.sign(Math.cos(b.t * 0.018)) || 1;
        if (b.t % (b.phase === 2 ? 70 : 110) === 0) {
          const n = b.phase === 2 ? 5 : 3;
          for (let i = 0; i < n; i++) {
            const [vx, vy] = B.aim(b.x + b.w / 2, b.y + b.h, 2.2);
            const a = Math.atan2(vy, vx) + (i - (n - 1) / 2) * 0.22;
            B.shot({ x: b.x + b.w / 2, y: b.y + b.h, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, c: '#e8d0a0', dmg: 10, life: 160, feather: 1 });
          }
          G.audio.sfx('sweep', 0.6, { x: b.x });
        }
        if (b.stT <= 0) {
          b.st = 'wind';
          b.stT = b.phase === 2 ? 36 : 48;
          b.dives = b.phase === 2 ? 2 : 1;
          G.audio.sfx('warn');
          G.audio.sfx('screech', 0.8, { x: b.x });
        }
      } else if (b.st === 'wind') {
        // hover above the player, shaking
        b.x += (px - b.w / 2 - b.x) * 0.08 + (Math.random() - 0.5) * 2;
        b.y += (b.home - 10 - b.y) * 0.1;
        b.face = Math.sign(px - b.x - b.w / 2) || b.face;
        if (b.stT <= 0) {
          b.st = 'dive';
          b.tx = G.clamp(px - b.w / 2, A.x0 + 20, A.x1 - 20 - b.w);
          b.ty = fl - b.h;
          G.audio.sfx('dive', 1, { x: b.x });
        }
      } else if (b.st === 'dive') {
        const dx = b.tx - b.x,
          dy = b.ty - b.y,
          d = Math.hypot(dx, dy) || 1,
          sp = b.phase === 2 ? 7.5 : 6.5;
        if (d <= sp) {
          b.x = b.tx;
          b.y = b.ty;
          b.dives--;
          G.shake(6);
          G.audio.sfx('slam', 1, { x: b.x });
          G.fx.burst(b.x + b.w / 2, b.y + b.h, '#d8c8a0', 16, 3);
          if (b.phase === 2)
            for (const s of [-1, 1]) B.shot({ x: b.x + b.w / 2, y: b.y + b.h - 6, vx: s * 2.6, vy: 0, c: '#e8d0a0', dmg: 10, life: 120, feather: 1 });
          if (b.dives > 0) {
            b.st = 'wind';
            b.stT = 26;
            b.y -= 2;
          } else {
            b.st = 'grounded';
            b.stT = b.phase === 2 ? 80 : 100;
            G.audio.sfx('stun');
          }
        } else {
          b.x += (dx / d) * sp;
          b.y += (dy / d) * sp;
          if (b.t % 2) G.fx.add({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: 0, vy: 0, life: 14, c: '#e8d0a0', s: 2 });
        }
      } else if (b.st === 'grounded') {
        if (b.stT <= 0) {
          b.st = 'rise';
          G.audio.sfx('sweep', 0.8, { x: b.x });
        }
      } else if (b.st === 'rise') {
        b.y += (b.home - b.y) * 0.06;
        if (Math.abs(b.y - b.home) < 4) {
          b.st = 'circle';
          b.stT = b.phase === 2 ? 110 : 160;
        }
      }
      b.x = G.clamp(b.x, A.x0 + 18, A.x1 - 18 - b.w);
    },
    draw(ctx, b, cx, cy, t, img) {
      const flap = b.st === 'dive' ? 0 : Math.floor(t / (b.st === 'wind' ? 3 : 6)) % 4,
        sp = G.enemySprite('bird', b.st === 'grounded' ? 3 : flap, b.st === 'dive' ? 'd' : ''),
        sc = 2.4,
        w = sp.w * sc,
        h = sp.h * sc;
      if (b.st !== 'grounded') {
        // ground shadow tells the player where it is
        ctx.fillStyle = 'rgba(0,0,0,.28)';
        const k = G.clamp(1 - (b.A.floor - b.y) / 200, 0.3, 1);
        ctx.beginPath();
        ctx.ellipse(b.x + b.w / 2 - cx, b.A.floor - cy - 1, 22 * k, 3, 0, 0, 7);
        ctx.fill();
      }
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const ox = Math.round(b.x + b.w / 2 - w / 2 - cx),
        oy = Math.round(b.y + b.h / 2 - h / 2 - cy);
      const rim = G.tint(b.face > 0 ? sp.r : sp.l, '#c89a5a');
      ctx.globalAlpha = 0.55;
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2]]) ctx.drawImage(rim, ox + dx, oy + dy, w, h);
      ctx.globalAlpha = 1;
      ctx.drawImage(img(sp, b.face), ox, oy, w, h);
      ctx.restore();
      // crest and eye glow
      G.glow(ctx, b.x + b.w / 2 + b.face * 14 - cx, b.y + 4 - cy, 10, '#ff6a3a', b.st === 'wind' ? 0.8 : 0.35);
      if (b.st === 'grounded')
        for (let i = 0; i < 3; i++) {
          const a = t * 0.12 + i * 2.1;
          ctx.fillStyle = '#f2c14e';
          ctx.fillRect(b.x + b.w / 2 - cx + Math.cos(a) * 14, b.y - 8 - cy + Math.sin(a) * 3, 2, 2);
        }
    }
  };

  /* ================= THE HOLLOW HOST — find the true heart ================= */
  const spiritPos = (b, i) => {
    const s = b.sp[i],
      r = b.st === 'swarm' ? 14 : 40 + Math.sin(b.t * 0.04 + i) * 6,
      a = b.orb + (i * PI * 2) / b.sp.length;
    return [b.cx + Math.cos(a) * r, b.cy + Math.sin(a) * r * 0.75 + s.bob];
  };
  const lit = (b, i) => {
    if (b.sp[i].core !== true) return false;
    if (b.reveal > 0) return true;
    const [x, y] = spiritPos(b, i),
      p = P();
    return Math.hypot(p.x + 5 - x, p.y + 11 - y) < 96;
  };
  B.ext.host = {
    mood: 'boss5',
    cry: 'whisper',
    touch: 12,
    start(b, A, fl) {
      const sp = [];
      for (let i = 0; i < 5; i++) sp.push({ gone: 0, bob: 0, core: i === 2 });
      Object.assign(b, { w: 40, h: 40, cx: A.x1 - 140, cy: fl - 80, x: 0, y: 0, sp, orb: 0, reveal: 0, st: 'drift', stT: 120, dvx: 0, dvy: 0 });
    },
    weak: b => {
      for (let i = 0; i < b.sp.length; i++)
        if (!b.sp[i].gone && lit(b, i)) {
          const [x, y] = spiritPos(b, i);
          return [x, y - 14];
        }
      return null;
    },
    body: () => null,
    hit(b, box, dmg, o) {
      for (let i = 0; i < b.sp.length; i++) {
        const s = b.sp[i];
        if (s.gone) continue;
        const [x, y] = spiritPos(b, i),
          hb = { x: x - 8, y: y - 10, w: 16, h: 20 };
        if (!G.hit(box, hb)) continue;
        if (s.core) {
          const mult = (lit(b, i) ? 1.3 : 1) * (o.heavy || o.charged ? 1.3 : 1);
          B.damage(b, dmg, mult, hb);
          G.fx.ring(x, y, '#fff1c0', 16);
          // the heart flees to another wairua
          const alive = b.sp.map((q, j) => j).filter(j => j !== i && !b.sp[j].gone);
          if (alive.length && b.hp > 0) {
            s.core = false;
            b.sp[alive[Math.floor(Math.random() * alive.length)]].core = true;
            G.audio.sfx('portal', 0.6, { x });
          }
        } else {
          s.gone = b.phase === 2 ? 150 : 210;
          b.reveal = 120;
          G.fx.burst(x, y, '#b8a0d8', 14, 2, { k: 'glow' });
          G.audio.sfx('whisper', 0.9, { x });
          G.audio.sfx('reveal', 0.7, { x });
        }
        return true;
      }
      return false;
    },
    update(b, p, px, A, fl, hp) {
      if (hp < 0.5 && b.phase === 1) banner(b, 'The lost ones gather closer');
      if (b.reveal > 0) b.reveal--;
      b.orb += b.st === 'swarm' ? 0.12 : b.phase === 2 ? 0.035 : 0.022;
      b.sp.forEach((s, i) => {
        s.bob = Math.sin(b.t * 0.08 + i * 1.3) * 3;
        if (s.gone > 0 && --s.gone === 0) G.fx.burst(...spiritPos(b, i), '#6a4a8a', 8, 1.5);
      });
      if (b.st === 'drift') {
        const tx = G.clamp(px + Math.sin(b.t * 0.02) * 90, A.x0 + 60, A.x1 - 60),
          ty = fl - 74 + Math.sin(b.t * 0.03) * 20;
        b.cx += (tx - b.cx) * 0.012;
        b.cy += (ty - b.cy) * 0.03;
        if (b.stT <= 0) {
          if (Math.random() < 0.55) {
            b.st = 'wind';
            b.stT = b.phase === 2 ? 40 : 52;
            G.audio.sfx('warn');
          } else {
            b.sp.forEach((s, i) => {
              if (s.gone) return;
              const [x, y] = spiritPos(b, i),
                [vx, vy] = B.aim(x, y, 1.4);
              B.shot({ x, y, vx, vy, c: '#b8a0d8', dmg: 10, ghost: true, life: 220 });
            });
            G.audio.sfx('whisper', 1, { x: b.cx });
            b.stT = b.phase === 2 ? 80 : 110;
          }
        }
      } else if (b.st === 'wind') {
        b.cx += (Math.random() - 0.5) * 2;
        if (b.stT <= 0) {
          const [vx, vy] = B.aim(b.cx, b.cy, b.phase === 2 ? 4.6 : 4);
          b.dvx = vx;
          b.dvy = vy;
          b.st = 'swarm';
          b.stT = 42;
          G.audio.sfx('swarm', 1, { x: b.cx });
        }
      } else if (b.st === 'swarm') {
        b.cx += b.dvx;
        b.cy = Math.min(b.cy + b.dvy, fl - 16);
        if (b.stT <= 0) {
          b.st = 'drift';
          b.stT = b.phase === 2 ? 70 : 100;
        }
      }
      b.cx = G.clamp(b.cx, A.x0 + 30, A.x1 - 30);
      b.cy = G.clamp(b.cy, A.top + 30, fl - 16);
      b.x = b.cx - 20;
      b.y = b.cy - 20;
      // spirit contact
      for (let i = 0; i < b.sp.length; i++) {
        if (b.sp[i].gone) continue;
        const [x, y] = spiritPos(b, i);
        if (G.hit(p, { x: x - 6, y: y - 8, w: 12, h: 16 })) G.World.hurtPlayer(b.st === 'swarm' ? 14 : 10, x);
      }
    },
    draw(ctx, b, cx, cy, t) {
      G.glow(ctx, b.cx - cx, b.cy - cy, 60, '#3a2a5a', 0.3);
      for (let i = 0; i < b.sp.length; i++) {
        const s = b.sp[i];
        if (s.gone) {
          if (s.gone < 40 && s.gone % 6 < 3) {
            const [x, y] = spiritPos(b, i);
            ctx.fillStyle = G.alpha('#b8a0d8', 0.4);
            ctx.fillRect(x - cx - 1, y - cy - 1, 3, 3);
          }
          continue;
        }
        const [x, y] = spiritPos(b, i),
          on = lit(b, i),
          sp = G.enemySprite('spirit', Math.floor(t / 8 + i) % 3);
        if (s.core) G.glow(ctx, x - cx, y - cy, on ? 22 : 10, '#fff1c0', on ? 0.7 : 0.12 + 0.06 * Math.sin(t * 0.15));
        let im = sp.r;
        if (b.flash > 0 && b.flash % 2 && s.core) im = G.tint(im, '#ffffff');
        else if (s.core && on) im = G.tint(im, '#f2e0a0');
        const sx = Math.round(x - sp.w / 2 - cx),
          sy = Math.round(y - sp.h / 2 - cy);
        ctx.globalAlpha = 0.35;
        const rim = G.tint(sp.r, '#8a70b8');
        ctx.drawImage(rim, sx - 1, sy);
        ctx.drawImage(rim, sx + 1, sy);
        ctx.globalAlpha = b.st === 'swarm' ? 0.85 : 0.75 + 0.2 * Math.sin(t * 0.1 + i);
        ctx.drawImage(im, sx, sy);
        ctx.globalAlpha = 1;
        if (b.st === 'swarm' && t % 2 === 0) G.fx.add({ x, y, vx: 0, vy: 0, life: 12, c: '#6a4a8a', s: 2 });
      }
    },
    lights(b, cx, cy) {
      b.sp.forEach((s, i) => {
        if (s.core && !s.gone && lit(b, i)) {
          const [x, y] = spiritPos(b, i);
          G.light.add(x - cx, y - cy, 50, 0.8);
        }
      });
    }
  };

  /* ================= SHADOW TĀNE — your own moves, turned ================= */
  B.ext.shadow = {
    mood: 'boss6',
    cry: 'shadowstep',
    touch: 14,
    start(b, A, fl) {
      Object.assign(b, { w: 10, h: 22, x: A.x1 - 110, y: fl - 22, vx: 0, vy: 0, st: 'idle', stT: 70, ground: true, combo: 0 });
    },
    weak: b => (b.st === 'recover' ? [b.x + b.w / 2, b.y - 12] : null),
    body: b => (b.st === 'recover' ? null : b),
    mult: b => (b.st === 'recover' ? 1.6 : b.st === 'dash' || b.st === 'leap' ? 0.7 : 1),
    hit(b, box, dmg, o) {
      // it parries light strikes from the front while idle, like Tāne's own shield
      if (b.st !== 'idle' || o.heavy || o.charged || o.burst) return null;
      const front = Math.sign(P().x + 5 - (b.x + b.w / 2)) === b.face;
      if (!front || !G.hit(box, b) || Math.random() < 0.4) return null;
      G.audio.sfx('blocked', 1, { x: b.x });
      G.fx.ring(b.x + b.w / 2 + b.face * 8, b.y + 11, '#7a2a9a', 12);
      b.st = 'wind';
      b.stT = 22; // counter: a fast dash
      return true;
    },
    update(b, p, px, A, fl, hp) {
      if (hp < 0.5 && b.phase === 1) banner(b, 'Your shadow learns faster');
      const quick = b.phase === 2 ? 0.75 : 1;
      if (!b.ground) {
        b.vy = Math.min(b.vy + 0.3, 7);
        b.y += b.vy;
        b.x += b.vx;
        if (b.y >= fl - b.h) {
          b.y = fl - b.h;
          b.ground = true;
          b.vx = 0;
          if (b.st === 'leap') {
            G.shake(4);
            G.audio.sfx('slam', 0.8, { x: b.x });
            for (const s of [-1, 1]) B.shot({ x: b.x + b.w / 2, y: fl - 8, vx: s * 2.8, vy: 0, c: '#7a2a9a', dmg: 12, life: 110 });
            b.st = 'recover';
            b.stT = Math.round(50 * quick);
          }
        }
      }
      if (b.st === 'idle') {
        b.face = Math.sign(px - b.x - b.w / 2) || b.face;
        const d = px - b.x - b.w / 2;
        if (Math.abs(d) > 70) b.x += Math.sign(d) * 1.1;
        else if (Math.abs(d) < 30) b.x -= Math.sign(d) * 0.8;
        if (b.stT <= 0) {
          const r = Math.random();
          if (r < 0.45) {
            b.st = 'wind';
            b.stT = Math.round(40 * quick);
            G.audio.sfx('warn');
          } else if (r < 0.75) {
            b.st = 'shoot';
            b.stT = 40;
            b.combo = b.phase === 2 ? 4 : 3;
          } else {
            b.st = 'leap';
            b.ground = false;
            b.vy = -6.2;
            b.vx = G.clamp((px - b.x) / 50, -3.2, 3.2);
            G.audio.sfx('shadowstep', 0.8, { x: b.x });
          }
        }
      } else if (b.st === 'wind') {
        b.face = Math.sign(px - b.x - b.w / 2) || b.face;
        if (b.stT <= 0) {
          b.st = 'dash';
          b.stT = 20;
          b.combo = b.phase === 2 ? 2 : 1;
          G.audio.sfx('shadowstep', 1, { x: b.x });
        }
      } else if (b.st === 'dash') {
        b.x += b.face * 6.5;
        if (b.t % 2) G.fx.add({ x: b.x + 5, y: b.y + 11, vx: 0, vy: 0, life: 16, c: '#3a0a4a', s: 3 });
        if (b.stT <= 0 || b.x <= A.x0 + 18 || b.x >= A.x1 - 18 - b.w) {
          if (--b.combo > 0) {
            b.face = -b.face;
            b.stT = 18;
          } else {
            b.st = 'recover';
            b.stT = Math.round(60 * quick);
          }
        }
      } else if (b.st === 'shoot') {
        if (b.stT % 12 === 0 && b.combo > 0) {
          b.combo--;
          const [vx, vy] = B.aim(b.x + 5, b.y + 9, 3);
          B.shot({ x: b.x + 5 + b.face * 8, y: b.y + 9, vx, vy, c: '#9a4aff', dmg: 12, life: 150 });
          G.audio.sfx('dark', 0.8, { x: b.x });
        }
        if (b.stT <= 0) {
          b.st = 'idle';
          b.stT = Math.round(70 * quick);
        }
      } else if (b.st === 'recover') {
        if (b.stT <= 0) {
          b.st = 'idle';
          b.stT = Math.round(60 * quick);
        }
      }
      b.x = G.clamp(b.x, A.x0 + 18, A.x1 - 18 - b.w);
    },
    draw(ctx, b, cx, cy, t) {
      const pose =
        b.st === 'dash' ? 'atk1' : b.st === 'wind' ? 'charge' : b.st === 'shoot' ? 'shoot' : !b.ground ? 'jump' : b.st === 'recover' ? 'hurt' : b.st === 'idle' && b.t % 120 < 60 ? 'run' : 'idle';
      const nf = (G.TANE_FRAMES && G.TANE_FRAMES[pose]) || 1,
        sp = G.tane(pose, Math.floor(t / 6) % nf),
        im0 = b.face > 0 ? sp.r : sp.l,
        im = G.tint(im0, b.flash > 0 && b.flash % 2 ? '#ffffff' : '#140820'),
        x = Math.round(b.x + 5 - 24 - cx),
        y = Math.round(b.y + b.h - 44 - cy);
      G.glow(ctx, b.x + 5 - cx, b.y + 11 - cy, 26, '#5a1a7a', 0.45);
      // smoky outline
      ctx.globalAlpha = 0.5;
      const rim = G.tint(im0, '#7a2a9a');
      ctx.drawImage(rim, x - 1, y);
      ctx.drawImage(rim, x + 1, y);
      ctx.drawImage(rim, x, y - 1);
      ctx.globalAlpha = 1;
      ctx.drawImage(im, x, y);
      // red eyes
      ctx.fillStyle = '#ff3a4a';
      ctx.fillRect(Math.round(b.x + 5 + b.face * 2 - cx), Math.round(b.y + 3 - cy), 2, 1);
      if (b.st === 'recover')
        for (let i = 0; i < 3; i++) {
          const a = t * 0.12 + i * 2.1;
          ctx.fillStyle = '#f2c14e';
          ctx.fillRect(b.x + 5 - cx + Math.cos(a) * 9, b.y - 6 - cy + Math.sin(a) * 2, 2, 2);
        }
    }
  };
})();
