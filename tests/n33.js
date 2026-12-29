// slugs with a jacket of another metal: they stay whole and go through glass. Usage: node n33.js
const { chromium } = require('playwright'), path = require('path'); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); };
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 700 } }); p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.join(__dirname, '../game/index.html') + '?size=100000'); await p.waitForFunction('window.game');
  const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I, y = H >> 1, o = {}; g.pause(true);
    const box = (k, a, y0, c, y1, f) => { for (let q = y0; q < y1; q++) for (let x = a; x < c; x++) { g.put(q * W + x, I[k], 293); s.F[q * W + x] = f; } };
    // thrown at a pane: how many pieces there are afterwards, how big the biggest is, how fast it is behind the pane
    const shot = (core, skin, wall, v, t = 6) => { g.wipe(); box(wall, 150 - t + 6, y - 60, 156, y + 60, 1); box(skin, 175, y - 9, 197, y + 9, 2); box(core, 178, y - 6, 197, y + 6, 2); g.step(); for (const c of g.bod.values()) c.vx = -v; let past = 0; for (let i = 0; i < 40; i++) { g.step(); const c = [...g.bod.values()].filter(c => !c.t.includes(I[wall])).sort((a, b) => b.live - a.live)[0]; if (c && c.x < 141 - t && !past) past = +(-c.vx).toFixed(1); } const l = [...g.bod.values()].filter(c => c.live > 6 && !c.t.includes(I[wall])).map(c => c.live).sort((a, b) => b - a); return [l.length, l[0] || 0, past]; };
    for (const [c, k] of [['ADAM', 'Cu'], ['STEEL', 'Cu'], ['Pb', 'Cu'], ['Cu', 'ADAM'], ['VIB', 'Au']]) o[c + ' in ' + k] = [shot(c, k, 'GLASS', 40), shot(c, k, 'GLASS', 40), shot(c, k, 'GLASS', 40)];
    o.slow = shot('Pb', 'Cu', 'GLASS', .6); o.steel = shot('Pb', 'Cu', 'STEEL', 40, 24); return o; });
  for (const k in r) if (Array.isArray(r[k][0])) ok(k + ' stays whole and goes through glass', r[k].filter(q => q[0] <= 4 && q[1] > 340 && q[2] > .5 && q[2] < 39.8).length >= 2, r[k]);
  ok('not at walking pace', r.slow[2] === 0, r.slow); ok('and not through thick steel', r.steel[2] === 0, r.steel);
  await b.close(); process.exit(bad ? 1 : 0); })();
