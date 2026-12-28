// Plates one square thick touch along their whole length: they lie on posts and floors, and nothing of them is lost. node n62.js
const { chromium } = require('playwright'), path = require('path');
(async () => { let bad = 0; const ok = (n, c, v) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', n, JSON.stringify(v)); };
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.join(__dirname, '../game/index.html') + '?size=60000'); await p.waitForFunction('window.game');
  const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = {}; g.pause(true);
    const f = (k, x0, y0, x1, y1, F) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x; g.put(i, I[k], 293); s.F[i] = F; if (F === 2) s.B[i] = 7; } };
    const see = k => { let n = 0, y = 0; for (let i = 0; i < W * H; i++) if (s.T[i] === I[k]) { n++; y += i / W | 0; } const at = H - 10 - y / n; for (const v of g.bod.values()) n += v.live - v.draw.length; return [n, +at.toFixed(1)]; };
    for (const k of ['STEEL', 'Au', 'STONE']) { const t = k === 'STONE' ? 'GLASS' : 'STONE'; g.wipe(); g.setEnv(g.ENVS[0]); f(t, 0, H - 10, W, H, 1); f(t, 75, H - 50, 80, H - 10, 1); f(t, 120, H - 50, 125, H - 10, 1); f(k, 60, H - 53, 140, H - 52, 2); for (let q = 0; q < 300; q++) g.step(); o[k] = see(k); }
    return o; });
  ok('a thin steel plate lies on two posts', r.STEEL[1] > 38 && r.STEEL[1] < 42.5, r.STEEL);
  for (const k in r) ok(k + ': nothing of it is lost', Math.abs(r[k][0] - 80) < 2 && r[k][1] >= 1, r[k]); // gold sags and stone cracks under its own weight when it is this thin
  await b.close(); process.exit(bad ? 1 : 0); })();
