// shocks travelling through matter, and liquids that stick to what they touch
const { chromium } = require('playwright'), path = require('path'); let bad = 0; const part = +process.argv[2] || 0;
const ok = (n, v, x) => { console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); if (!v) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 760 } });
  p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.resolve(__dirname, '../game/index.html') + '?size=100000'); await p.waitForFunction('window.game', null, { timeout: 20000 });
  await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I; g.pause(true); g.setEnv(g.ENVS[0]);
    window.box = (t, x0, y0, x1, y1, f = 0, k = 293) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { g.put(y * W + x, I[t], k); s.F[y * W + x] = f; } };
    window.run = n => { for (let i = 0; i < n; i++) g.step(); }; window.count = (t, f = () => true) => { let n = 0; for (let i = 0; i < W * H; i++) if (s.T[i] === I[t] && f(i % W, i / W | 0, i)) n++; return n; };
    window.fresh = () => { g.wipe(); box('STONE', 0, H - 20, W, H, 1); }; });
  if (part === 0) {
    const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, PW = Math.ceil(W / 4), o = {};
      for (const [t, f] of [['STEEL', 1], ['Pb', 1], ['H2O', 0], ['SAND', 0]]) { fresh(); if (!f) box('STONE', 0, H - 60, W, H - 20, 1); const y = H - 100; box(t, 20, y, 380, y + 40, f); if (!f) { box('GLASS', 16, y, 20, y + 40, 1); box('GLASS', 380, y, 384, y + 40, 1); } run(30);
        const c = (y + 20 >> 2) * PW + 25; const seen = []; g.rip.hit(40, y + 20, 5); for (let i = 1; i < 90; i++) { g.step(); const v = Math.abs(g.rip.p[c]); seen.push(v); } const top = Math.max(...seen); o[t] = [seen.findIndex(v => v > top * .1) + 1, +top.toFixed(3)]; }
      fresh(); run(60); o.idle = g.rip.on; box('STEEL', 60, H - 80, 80, H - 20, 1); run(3); g.rip.hit(70, H - 50, 3); run(3); o.woke = g.rip.on; run(1500); o.quiet = g.rip.on; return o; });
    ok('a shock is quickest in steel, slower in lead and water, slowest in sand', r.STEEL[0] < r.Pb[0] && r.Pb[0] < r.SAND[0] && r.STEEL[0] < r.H2O[0] && r.H2O[0] < r.SAND[0], r); ok('it reaches 60 cells away in all of them', [r.STEEL, r.Pb, r.H2O, r.SAND].every(a => a[1] > .0005), r);
    ok('nothing is worked out while all is quiet, and a shock dies away', !r.idle && r.woke && !r.quiet, r);
  }
  if (part === 1) {
    const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, o = {};
      const util = () => Math.max(0, ...[...g.bod.values()].map(b => b.util || 0));
      for (const v of [0, 8]) { fresh(); box('STEEL', 100, H - 60, 112, H - 20, 2); box('STEEL', 160, H - 60, 172, H - 20, 2); box('STEEL', 96, H - 68, 176, H - 60, 2); run(60); for (let q = 0; q < 4 && v; q++) g.rip.hit(104, H - 30 - q * 4, v); let m = 0; for (let i = 0; i < 40; i++) { g.step(); m = Math.max(m, util()); } o['load' + v] = +m.toFixed(2); }
      const loose = (t, v) => { fresh(); box(t, 100, H - 80, 140, H - 20, 1); run(10); for (let q = 0; q < 6; q++) g.rip.hit(102, H - 62 + q * 4, v); let far = 0, n = 0; for (let i = 0; i < 60; i++) g.step(); count(t, (x, y, i) => { if (y < H - 20 && !s.F[i]) n++; }); return n; };
      o.glass = loose('GLASS', 9); o.soft = loose('GLASS', .5); o.steel = loose('STEEL', 9);
let na = 0, nb = 0; const all = []; for (let z = 0; z < 4; z++) {
      fresh(); box('SAND', 0, H - 40, W, H - 20); run(80); box('Fe', 190, 20, 225, 50, 2); g.step(); let k = 0; while ([...g.bod.values()][0].y < H - 62 && k++ < 200) g.step(); const hop = [0, 0]; for (let i = 0; i < 90; i++) { g.step(); let a = 0, b = 0; count('SAND', (x, y) => { if (y < H - 41) { const d = Math.abs(x - 207); if (d > 35 && d < 60) a++; else if (d >= 70 && d < 110) b++; } }); if (a > 8 && !hop[0]) hop[0] = i + 1;  na += a; nb += b; o.far = Math.max(o.far || 0, b); if (b > 2 && !hop[1]) hop[1] = i + 1; } all.push(hop); }
      o.hops = all; o.hop = [all.reduce((q, h) => q + h[0], 0) / 4, all.filter(h => h[1]).reduce((q, h, _, l) => q + h[1] / l.length, 0)];
      fresh(); box('Hg', 100, H - 90, 130, H - 50); const st = count('STONE', (x, y, i) => s.F[i]); run(250); o.chipped = st - count('STONE', (x, y, i) => s.F[i]); return o; });
    ok('a shock passing through a structure adds to its load', r.load8 > r.load0 * 1.4, r); ok('a hard blow cracks glass, a light one does not, and steel holds', r.glass > 5 && r.soft === 0 && r.steel < r.glass / 20, r);
    ok('sand hops near the impact first and further out later', r.hop[0] > 0 && r.hop[1] > r.hop[0], r); ok('pouring mercury does not chip stone', r.chipped === 0, r);
  }
  if (part === 2) {
    const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, o = {};
      const wall = (t, k = 293) => { fresh(); box('STONE', 200, H - 140, 208, H - 40, 1); box(t, 196, H - 170, 200, H - 100, 0, k); const n0 = count(t), l = []; for (const n of [150, 300]) { run(n); l.push(count(t, (x, y) => y < H - 40 && x > 185 && x < 200)); } return [...l, n0 - count(t)]; };
      for (const t of ['H2O', 'OIL', 'HONEY', 'TAR', 'Hg']) o[t] = wall(t); o.hot = wall('HONEY', 345);
      // a pipe two wide still lets water through
      fresh(); box('GLASS', 100, H - 120, 104, H - 40, 1); box('GLASS', 106, H - 120, 110, H - 40, 1); box('GLASS', 80, H - 160, 84, H - 120, 1); box('GLASS', 126, H - 160, 130, H - 120, 1); box('GLASS', 80, H - 120, 104, H - 116, 1); box('GLASS', 106, H - 120, 130, H - 116, 1); box('H2O', 84, H - 150, 126, H - 120); const w0 = count('H2O'); run(900); o.pipe = [w0, count('H2O', (x, y) => y > H - 40)]; return o; });
    ok('water leaves drops, oil a film, honey and tar a coat, mercury nothing', r.H2O[0] < r.OIL[0] && r.OIL[0] < r.HONEY[0] && r.Hg[0] <= 2, r); ok('tar hangs on longest', r.TAR[1] >= r.HONEY[1] && r.TAR[1] > 20, r); ok('warm honey runs off', r.hot[1] < r.HONEY[1] * .6, r); ok('no honey, tar or oil is lost', r.HONEY[2] === 0 && r.TAR[2] === 0 && r.OIL[2] === 0, r); ok('water still runs through a narrow pipe', r.pipe[1] > r.pipe[0] * .6, r.pipe);
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
