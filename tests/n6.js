// wet ground in lumps, blasts in water, concrete and its bars, earthquakes, meteors
const { chromium } = require('playwright'), path = require('path');
const part = +(process.argv[2] || 0); let bad = 0;
const ok = (n, v, x) => { console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); if (!v) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.resolve(__dirname, '../game/index.html') + '?size=60000');
  await p.waitForFunction('window.game', null, { timeout: 20000 });
  const r = await p.evaluate(part => {
    const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = {}, cx = W >> 1;
    g.pause(true); g.rust = part !== 1;
    const run = n => { for (let i = 0; i < n; i++) g.step(); };
    const fresh = e => { g.setEnv(e || g.ENVS[0]); g.wipe(); };
    const box = (t, x0, y0, x1, y1, f = 0, l) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const j = y * W + x; g.put(j, I[t], 293); s.F[j] = f; if (l) s.L[j] = l; } };
    const count = t => { let n = 0; for (const v of s.T) if (v === I[t]) n++; return n; };
    if (part < 2) {
      const T = H - 10, wide = (y, t) => { let n = 0; for (let x = 0; x < W; x++) if (s.T[y * W + x] === I[t]) n++; return n; };
      const clod = l => { fresh(); box('STONE', 0, T, W, H, 1); box('SOIL', cx - 11, T - 70, cx + 11, T - 48, 0, l); run(220); let h = 0; while (wide(T - 1 - h, 'SOIL') > 1) h++; let up = 0; for (let y = 0; y < T - h - 6; y++) up += wide(y, 'SOIL'); return { h, foot: wide(T - 2, 'SOIL'), upper: wide(T - 1 - (h * .75 | 0), 'SOIL'), up }; };
      o.dry = clod(0); o.damp = clod(1.5); o.wet = clod(3);
      const top = H - 70, level = () => { const l = []; for (let x = 0; x < W; x += 4) { let v = 0; for (let e = 0; e < 4 && x + e < W; e++) { let y = H - 1; while (y > 0 && s.T[y * W + x + e] === I.H2O) y--; v += top - 1 - y; } l.push(Math.round(v / 4)); } return l; };
      fresh(); box('H2O', 0, top, W, H); run(30); const n0 = count('H2O'), cy = top + 22; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y <= 16) { const j = (cy + y) * W + cx + x; g.put(j, I.TNT, 293); s.F[j] = 1; } s.K[cy * W + cx] = 1500;
      const c4 = cx >> 2, mid = l => Math.min(...l.slice(c4 - 3, c4 + 4)), out = l => l.slice(c4 + 7, c4 + 38), crest = l => { let a = 0, m = 0; out(l).forEach((v, i) => { if (v > 1) { a += v; m += v * i; } }); return a ? +(m / a).toFixed(1) : -1; };
      run(5); const a = level(); let spray = 0; for (let i = 0; i < 14; i++) { g.step(); let n = 0; for (let j = 0; j < (top - 12) * W; j++) if (s.T[j] === I.H2O) n++; spray = Math.max(spray, n); }
      const e = level(); run(200); let swing = 0; for (let q = 0; q < 10; q++) { run(60); swing += mid(level()) / 10; } /* the lake is still sloshing, so over a few waves */
      o.blast = { hole: mid(a), ring: Math.max(...out(a)), front: [crest(a), crest(e)], spray, after: +swing.toFixed(1), kept: +(count('H2O') / n0).toFixed(3) };
    } else if (part === 2) {
      const beam = (bars, load) => { fresh(); const y = 100; box('STONE', 40, y + 8, 52, H, 1); box('STONE', 118, y + 8, 130, H, 1); box('CONC', 42, y, 128, y + 8, 2); if (bars) box('STEEL', 44, y + (bars === 2 ? 1 : 5), 126, y + (bars === 2 ? 3 : bars === 3 ? 6 : 7), 2); run(20); if (load) box(load > 50 ? 'W' : 'Fe', load > 50 ? 53 : 75, y - load - 1, load > 50 ? 117 : 95, y - 1, 2); run(170); return g.bodies() === (load ? 2 : 1); };
      o.plain = [beam(0, 0), beam(0, 10)]; o.bars = [beam(1, 0), beam(1, 10), beam(3, 98)]; o.top = beam(2, 10);
      fresh(); box('WOOD', 20, 60, 24, 120, 1); box('WOOD', 120, 60, 124, 120, 1); box('WOOD', 20, 116, 124, 120, 1); for (let y = 84; y < 100; y++) for (let x = 24; x < 120; x++) { const q = Math.random(); g.put(y * W + x, q < .25 ? I.CEMT : q < .75 ? I.SAND : I.H2O, 293); }
      run(60); o.wet = count('WCON'); run(1000); o.set = [count('WCON'), count('CONC')];
    } else {
      const T = H - 10, X = [30, 90, 150], high = (x0, x1) => { for (let y = 0; y < T; y++) for (let x = x0; x < x1; x++) if (s.T[y * W + x]) return T - y; return 0; };
      const quakeOn = q => { fresh(); box('STONE', 0, T, W, H, 1); box('CONC', X[0], T - 60, X[0] + (q ? 8 : 11), T, 2); box('CONC', X[1], T - 15, X[1] + 30, T, 2); run(60); g.startQuake(q); let air = 0; for (let k = 0; k < 6; k++) { run(100); let n = 0; for (let j = 0; j < W * (T - 80); j++) if (s.T[j] === I.CONC) n++; air = Math.max(air, n); } return [high(X[0] - 6, X[0] + 14), high(X[1] - 6, X[1] + 36), !!g.quake, air]; }; o.quake = [quakeOn(0), quakeOn(1)]; for (let k = 0; k < 4 && o.quake[1][0] > 50; k++) o.quake[1] = quakeOn(1); o.quake.push(quakeOn(2));
      const top = H - 60, hit = (q, e) => { fresh(e); box('SAND', 0, top, W, H); run(10); g.callMeteor(cx, top, q); let i = 0; while (g.rocks.length && i < 300) { g.step(); i++; } run(200); let d = 0; for (let x = 0; x < W; x++) { let y = H - 1; while (y > 0 && s.T[y * W + x] && s.T[y * W + x] !== I.SMOK) y--; d = Math.max(d, y + 1 - top); } return d; };
      const bare = g.ENVS.find(e => e.p <= 1e-5 && e.g > 0);
      o.met = [1, 6, 14].map(q => hit(q)); o.bare = hit(1, bare); o.env = JSON.stringify(bare).slice(0, 80);
    }
    return o;
  }, part);
  console.log('    ', JSON.stringify(r));
  if (part < 2) {
    ok('a lump of dry soil falls apart, wet ones stay lumps', r.damp.h > r.dry.h * 1.4 && r.wet.h > r.dry.h * 1.4, [r.dry.h, r.damp.h, r.wet.h]);
    ok('mud slumps: broad at the foot, rounded higher up', r.wet.foot > r.wet.upper * 1.2 && r.wet.upper > 3, r.wet);
    ok('no mud left hanging in the air', r.damp.up + r.wet.up < 8, [r.damp.up, r.wet.up]);
    const q = r.blast; ok('a blast under water opens a hole and heaps a ring around it', q.hole < -25 && q.ring >= 6, q); ok('the ring runs outward', q.front[1] > q.front[0] + 1, q.front);
    ok('water is thrown up as spray', q.spray > 150, q.spray); ok('the hole fills again and little water is lost', q.after > -12 && q.kept > .9, [q.after, q.kept]);
  } else if (part === 2) {
    ok('a plain beam carries itself but cracks under a load', r.plain[0] && !r.plain[1], r.plain); ok('steel bars let it carry that load, and thinner ones do not carry any load', r.bars[0] && r.bars[1] && !r.bars[2], r.bars); ok('bars on the wrong side do not help', !r.top, r.top);
    ok('cement, sand and water mix and set', r.wet > 200 && r.set[1] > r.set[0] * 5, [r.wet, r.set]);
  } else {
    ok('a weak earthquake topples nothing', r.quake[0][0] > 55 && r.quake[0][1] >= 14, r.quake[0]); ok('strong ones topple a thin tower sooner or later, not a low block', r.quake[1][0] < 50 && r.quake[1][1] >= 12, r.quake[1]); ok('and it ends', !r.quake.some(v => v[2]), r.quake); ok('and does not throw rubble into the sky', !r.quake.some(v => v[3] > 5), r.quake.map(v => v[3]));
    ok('bigger meteors dig deeper, tiny ones burn up in air', r.met[0] < 3 && r.met[1] > 7 && r.met[2] > r.met[1], r.met); ok('without air a tiny one gets through', r.bare > r.met[0], [r.bare, r.env]);
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
