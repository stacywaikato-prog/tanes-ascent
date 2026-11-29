// Checks the recorded score (music/score): every track in the manifest loads and decodes, heavens and guardians
// switch to their recorded tracks, Whiro's phases change the music, and the synth score stays silent while a
// recorded track plays. Serves the game over http, because browsers won't fetch audio files from file://.
const puppeteer = require('puppeteer-core'), path = require('path'), http = require('http'), fs = require('fs');
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.mp4': 'video/mp4', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const url = 'http://127.0.0.1:' + server.address().port + '/index.html';
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const fails = []; const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) fails.push(name); };
  await p.goto(url); await p.waitForFunction(() => G.S.mode === 'title');
  await p.evaluate(() => G.audio.init());
  const wait = (fn, ms = 20000) => p.waitForFunction(fn, { timeout: ms, polling: 100 }).then(() => true, () => false);

  // every manifest entry decodes, with the length the manifest says
  const all = await p.evaluate(() => Promise.all(Object.entries(window.SCORE_MANIFEST).map(([m, e]) =>
    fetch('music/score/' + e.f).then(r => r.arrayBuffer()).then(ab => G.audio.ctx.decodeAudioData(ab)).then(buf => [m, Math.abs(buf.duration - e.len) < 0.1, buf.duration], () => [m, false, 0]))));
  const bad = all.filter(x => !x[1]);
  check('all ' + all.length + ' score tracks decode at the right length', all.length === 27 && !bad.length, bad.map(x => x[0]).join(','));

  // a heaven plays its recorded loop and the synth goes quiet
  await p.evaluate(() => { G.S.mode = 'play'; G.loadLevel(2, false); });
  const h2 = await wait(() => G.audio.playing && G.audio.playing.tr === window.SCORE_MANIFEST.h2);
  check('Rangi Tuatahi plays its recorded loop', h2);
  check('the synth score is silent under it', await p.evaluate(() => G.audio.procOn === false));
  check('the loop is set to repeat over its whole length', await p.evaluate(() => { const s = G.audio.playing.src; return s.loop && s.loopEnd > 30; }));

  // adaptive heaven music: calm layer while exploring, full mix when creatures are near
  check('heavens play their calm layer while exploring', await wait(() => G.audio.playing && G.audio.playing.src2 && G.audio.intensity === 0 && G.audio.playing.gC.gain.value > 0.9));
  await p.evaluate(() => { const L = G.World.L, P = G.World.P, e = G.World.mkEnemy('liz', P.x + 60, P.y + P.h - 16, 2); L.enemies.push(e); });
  check('the full mix comes in when a creature is near', await wait(() => G.audio.intensity === 1 && G.audio.playing.gF.gain.value > 0.8, 6000));
  await p.evaluate(() => { const L = G.World.L; L.enemies = []; });
  check('and settles back to calm after it is gone', await wait(() => G.audio.intensity === 0 && G.audio.playing.gC.gain.value > 0.8, 15000));

  // a guardian switches to its own track; Whiro's phases change it again
  const g = await p.evaluate(() => { G.S.mode = 'play'; G.loadLevel(4, false); const L = G.World.L, P = G.World.P; P.x = L.arena.x0 + 80; P.y = L.arena.floor - P.h; G.Boss.start('pouakai'); return true; });
  check('the Pouākai fight plays its guardian theme', g && (await wait(() => G.audio.playing && G.audio.playing.tr === window.SCORE_MANIFEST.boss4)));
  await p.evaluate(() => { G.Boss.end(); G.S.mode = 'play'; G.loadLevel(13, false); const L = G.World.L, P = G.World.P; P.x = L.arena.x0 + 80; P.y = L.arena.floor - P.h; G.Boss.start('whiro'); });
  check('Whiro phase 1 plays The Elder Brother', await wait(() => G.audio.playing && G.audio.playing.tr === window.SCORE_MANIFEST.final));
  await p.evaluate(() => { G.S.mode = 'play'; const b = G.Boss.b; b.hp = b.max * 0.6; });
  check('Whiro phase 2 switches to Darkness Rises', await wait(() => G.audio.mood === 'final2' && G.audio.playing && G.audio.playing.tr === window.SCORE_MANIFEST.final2));

  // the opening's cues follow its shots
  await p.evaluate(() => { G.Boss.end(); G.opening(() => {}); });
  check('the opening starts on Te Kore and Te Pō', await wait(() => G.audio.mood === 'o1' && G.audio.playing && G.audio.playing.tr === window.SCORE_MANIFEST.o1));
  check('Te Kore and Te Pō plays once, not looped', await p.evaluate(() => G.audio.playing.src.loop === false));
  await p.evaluate(() => G.Cine.finish());

  // the journey screen has its own music and hands back to the heaven's
  await p.evaluate(() => { G.S.mode = 'play'; G.loadLevel(5, false); });
  await wait(() => G.audio.playing && G.audio.playing.tr === window.SCORE_MANIFEST.h5);
  await p.evaluate(() => { G.S.mode = 'pause'; G.journey.open('root', 'pause'); });
  check('the journey screen plays The Journey Map', await wait(() => G.audio.playing && G.audio.playing.tr === window.SCORE_MANIFEST.journey));
  await p.evaluate(() => { G.input.pressed.back = 1; });
  check('closing it brings the heaven music back', await wait(() => G.audio.playing && G.audio.playing.tr === window.SCORE_MANIFEST.h5));

  // the studio ident plays before the title screen, and a key skips it without pressing a menu button
  for (const skip of [false, true]) {
    const q = await b.newPage();
    q.on('pageerror', e => errs.push(e.message));
    await q.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    await q.goto(url);
    await new Promise(r => setTimeout(r, 1200));
    const shown = await q.evaluate(() => !document.getElementById('studio').hidden && G.S.mode === 'boot');
    if (skip) await q.keyboard.press('Enter');
    const t0 = Date.now();
    await q.waitForFunction(() => G.S.mode !== 'boot' && document.getElementById('studio').hidden, { timeout: 12000, polling: 100 }).catch(() => {});
    const after = await q.evaluate(() => G.S.mode);
    if (!skip) check('the SW Aotearoa ident plays, then the title screen', shown && after === 'title');
    else check('a key skips the ident without starting a game', shown && after === 'title' && Date.now() - t0 < 2000, after);
    await q.close();
  }

  check('no script errors', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close(); server.close();
  if (fails.length) { console.log(fails.length + ' failed'); process.exit(1); }
  console.log('all score checks passed');
})();
