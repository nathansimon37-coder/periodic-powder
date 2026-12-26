// slow motion, going back in time and forward again, and the air pressure slider
const { chromium } = require('playwright'), path = require('path'); let bad = 0;
const ok = (n, v, x) => { console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); if (!v) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 760 } });
  p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.resolve(__dirname, '../game/index.html') + '?size=100000'); await p.waitForFunction('window.game', null, { timeout: 20000 });
  const r = await p.evaluate(() => {
    const g = game, s = g.s, W = s.W, H = s.H, I = g.I, T = H - 20, o = {}; g.pause(true); g.setEnv(g.ENVS[0]); g.wipe();
    const box = (t, x0, y0, x1, y1, f = 0) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { g.put(y * W + x, I[t], 293); s.F[y * W + x] = f; } };
    box('STONE', 0, T, W, H, 1); box('WOOD', 40, T - 50, 60, T, 2); box('H2O', 90, T - 40, 200, T); box('SAND', 220, T - 40, 260, T); box('GLASS', 280, T - 50, 286, T, 2); box('TNT', 140, T - 70, 152, T - 60, 1);
    const shots = []; let cost = 0, last = -1; const run = n => { for (let i = 0; i < n; i++) { g.step(); const t0 = performance.now(); g.tm.mark(); cost += performance.now() - t0; const k = g.tm.n[0]; if (k !== last) { last = k; shots[k] = [s.T.slice(), s.F.slice(), s.L.slice(), s.K.slice()]; } } };
    const off = a => { let n = 0, k = 0; for (let i = 0; i < W * H; i++) { if (a[0][i] !== s.T[i] || a[1][i] !== s.F[i] || a[2][i] !== s.L[i]) n++; k = Math.max(k, Math.abs(a[3][i] - s.K[i])); } return [n, +k.toFixed(2)]; };
    run(40); s.K[(T - 65) * W + 146] = 1500; run(120); o.ms = +(cost / 160).toFixed(2); o.mb = +(g.tm.size / 1e6).toFixed(1); const N = g.tm.n[0], end = [s.T.slice(), s.F.slice(), s.L.slice(), s.K.slice()];
    // tiles that sleep are looked at every 15th time only, so compare where the whole world was looked at
    o.back = []; for (const q of [5, 20, 35]) { g.tm.go(q); const k = g.tm.n[0]; o.back.push(off(shots[k])); } g.tm.go(0); o.forth = off(end);
    g.tm.go(35); o.tnt0 = [...s.T].filter(t => t === I.TNT).length; g.tm.end(); o.pieces = g.bodies(); s.K[(T - 65) * W + 146] = 1500; run(60); o.after = [...s.T].filter(t => t === I.TNT).length;
    g.wipe(); box('STONE', 0, T, W, H, 1); box('Fe', 150, 20, 170, 40, 2); run(16); const y = [], v = []; const one = () => [...g.bod.values()][0]; run(8); y.push(one().y); v.push(one().vy); run(24); const low = one().y; while (one() && s.T.length && g.tm.n[1] < 6) g.tm.go(6); g.tm.end(); y.push(one().y); v.push(one().vy); run(24); y.push(one().y, low); o.fall = [y.map(q => +q.toFixed(1)), v.map(q => +q.toFixed(2))];
    g.wipe(); run(8); g.tm.go(6); o.cleared = [...s.T].filter(t => t === I.Fe).length; g.tm.end(); return o;
  });
  console.log('    ', JSON.stringify(r));
  ok('going back shows the world as it was', r.back.every(v => v[0] < 40 && v[1] < 400), r.back); ok('and forward again returns exactly', r.forth[0] === 0 && r.forth[1] <= .6, r.forth);
  ok('time runs on from there', r.tnt0 > 90 && r.pieces >= 2 && r.after < 20, [r.tnt0, r.pieces, r.after]); ok('a falling block keeps its speed', Math.abs(r.fall[1][0] - r.fall[1][1]) < .7 && Math.abs(r.fall[0][2] - r.fall[0][3]) < 25, r.fall);
  ok('even Clear can be rewound', r.cleared > 300, r.cleared); ok('keeping track costs little', r.ms < 4, [r.ms, r.mb]);
  // the menu and the keys
  await p.evaluate(() => { game.loadScene('Neon and lava'); game.pause(false); }); await p.waitForTimeout(1500); await p.click('#tabs [data-k=world]');
  const rate = async v => { await p.click(`#rate [data-v="${v}"]`); await p.waitForTimeout(300); return p.evaluate(() => new Promise(done => { let n = 0; const f = game.tm.mark; const t0 = game.tk; setTimeout(() => done(game.tk - t0), 1600); })); };
  const fast = await rate(1), slow = await rate(.05); ok('slow motion takes a twentieth of the steps', slow >= 3 && slow <= 7 && fast > slow * 2, [fast, slow]); await p.click('#rate [data-v="1"]');
  const n = () => p.evaluate(() => [...game.tm.n, game.tm.on]); await p.waitForTimeout(800); await p.keyboard.down('r'); await p.waitForTimeout(500); const h = await n(); await p.keyboard.up('r'); await p.waitForTimeout(300); const u = await n(); ok('holding R goes back, letting go runs on', h[1] > 1 && h[2] && !u[2] && u[1] === 0, [h, u]);
  const bx = await (await p.$('#back')).boundingBox(); await p.mouse.move(bx.x + 5, bx.y + 5); await p.mouse.down(); await p.waitForTimeout(500); const h2 = await n(); await p.mouse.up(); await p.waitForTimeout(300); const u2 = await n(); ok('so does the button', h2[1] > 1 && !u2[2], [h2, u2]);
  await p.evaluate(() => { const e = document.getElementById('when'); e.value = +e.min / 2; e.dispatchEvent(new Event('input')); }); const w = await n(); await p.waitForTimeout(300); const w2 = await n(); ok('the slider goes to a moment and waits', w[1] > 1 && w2[1] === w[1], [w, w2]); await p.click('#play'); await p.waitForTimeout(200); ok('Play runs on from there', !(await n())[2], await n());
  await p.click('#tabs [data-k=world]'); const a = await p.evaluate(() => { const e = document.querySelector('#tray input#atm'); e.value = 1; e.dispatchEvent(new Event('input')); return document.getElementById('atmv').textContent; }); ok('the air pressure slider works', /^10\b/.test(a), a);
  const wrap = await p.evaluate(() => document.getElementById('bar').getBoundingClientRect().height); ok('the bar fits on one line', wrap < 75, wrap);
  await b.close(); process.exit(bad ? 1 : 0);
})();
