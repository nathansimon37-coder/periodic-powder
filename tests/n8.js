// the maps: they stand by themselves, fall when shaken, and the bunker is hard but not impossible to break into
const { chromium } = require('playwright'), path = require('path'); const part = +(process.argv[2] || 0); let bad = 0;
const ok = (n, v, x) => { console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); if (!v) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.resolve(__dirname, '../game/index.html') + '?size=' + [400000, 100000, 400000][part]); await p.waitForFunction('window.game', null, { timeout: 20000 });
  const r = await p.evaluate(part => {
    const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = {}; g.pause(true); const run = n => { for (let i = 0; i < n; i++) g.step(); };
    if (part < 2) {
      g.loadMap('Metropolis'); const G = Math.round(H * .8), sky = () => { const l = []; for (let x = 0; x < W; x += 4) { let y = 0; while (y < G && s.F[y * W + x] !== 2) y++; l.push(G - y); } return l; }, off = (a, c) => a.filter((v, i) => Math.abs(v - c[i]) > 5).length;
      run(3); const a = sky(), wet = [...s.T].filter(t => t === I.H2O).length; run(200); const c = sky(); o.moved = off(a, c); o.of = a.filter(v => v > 5).length; o.water = +([...s.T].filter(t => t === I.H2O).length / wet).toFixed(3); g.startQuake(2); run(part ? 400 : 200); o.shaken = off(c, sky());
    } else {
      g.loadMap('Nuclear bunker'); const G = Math.round(H * .36), cx = W >> 1, h0 = G + Math.round(H * .25), gold = () => [...s.T].filter(t => t === I.Au).length, x = cx - 40, open = () => { for (let y = 0; y < h0 + 1; y++) { const t = s.T[y * W + x]; if (t && s.F[y * W + x] === 1) return false; } return true; };
      const ball = (t, cy, q) => { for (let y = -q; y <= q; y++) for (let a = -q; a <= q; a++) if (a * a + y * y <= q * q) { const j = (cy + y) * W + x + a; g.put(j, I[t], 293); s.F[j] = 1; } return cy * W + x; };
      run(5); o.gold = gold(); let k = ball('TNT', G - 24, 8); run(2); s.K[k] = 1500; run(60); o.first = open(); o.kept = gold();
      // drill in: charge after charge at the bottom of the hole
      for (let n = 1; n <= 12 && !o.in; n++) { let y = 0; while (y < H && s.F[y * W + x] !== 1) y++; for (let e = -14; e < 0; e++) for (let a = -9; a <= 9; a++) { const j = (y + e) * W + x + a; if (j > 0) { g.put(j, I.TNT, 293); s.F[j] = 1; } } run(1); s.K[(y - 7) * W + x] = 1500; run(24); if (open()) o.in = n; }
    } return o; }, part);
  if (part < 2) { ok('the city stands by itself', r.moved < r.of * .06, [r.moved, r.of]); ok('the lake stays in its bed, but for what the sand soaks up', r.water > .9 && r.water < 1.02, r.water); ok('a great earthquake wrecks part of it', r.shaken > r.of * .15, [r.shaken, r.of]); }
  else { ok('one charge does not open the bunker', !r.first && r.kept === r.gold, r); ok('charge after charge does', r.in > 1, r.in); }
  await b.close(); process.exit(bad ? 1 : 0);
})();
