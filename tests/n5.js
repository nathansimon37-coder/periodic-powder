// blasts: craters, dents from pressure waves, waves coming back off the ground, and nuclear yield by the fuel that split
const { chromium } = require('playwright'), path = require('path');
const part = +(process.argv[2] || 0); let bad = 0;
const ok = (n, v, x) => { console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); if (!v) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.resolve(__dirname, '../game/index.html') + '?size=100000');
  await p.waitForFunction('window.game', null, { timeout: 20000 });
  const r = await p.evaluate(part => {
    const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = {}, top = (H - 60) & ~3, cx = W >> 1;
    g.pause(true); g.rust = part !== 1 && part !== 3;
    const run = n => { for (let i = 0; i < n; i++) g.step(); };
    const fresh = () => { g.setEnv(g.ENVS[0]); g.wipe(); };
    const ground = (t, wet, f) => { for (let y = top; y < H; y++) for (let x = 0; x < W; x++) { const j = y * W + x; g.put(j, I[t], 293); if (wet) s.L[j] = wet; if (f) s.F[j] = 1; } };
    const ball = (t, q, h, x0 = cx) => { const cy = top - 1 - q - h; let n = 0; for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) if (x * x + y * y <= q * q) { const j = (cy + y) * W + x0 + x; g.put(j, I[t], 293); s.F[j] = 1; n++; } return [cy * W + x0, n]; };
    const count = t => { let n = 0; for (const v of s.T) if (v === I[t]) n++; return n; };
    const skin = t => { const l = []; for (let x = 0; x < W; x++) { let y = 0; while (y < H && s.T[y * W + x] !== I[t]) y++; l.push(y); } return l; };
    const prof = () => { const l = []; for (let x = 0; x < W; x++) { let y = H - 1; while (y > 0 && s.T[y * W + x] && s.T[y * W + x] !== I.SMOK) y--; l.push(top - 1 - y); } return l; };
    const crater = (t, wet, q, h) => { fresh(); ground(t, wet); run(20); const n0 = count(t), [c] = ball('TNT', q, h); run(3); s.K[c] = 1500; run(260); const l = prof(), dip = Math.max(...l.slice(cx - 25, cx + 25).map(v => -v)); return { dip, far: +(l.slice(5, cx - 60).concat(l.slice(cx + 60, W - 5)).reduce((a, v) => a + v, 0) / (W - 130)).toFixed(2), left: +(count(t) / n0).toFixed(3) }; };
    if (part < 2) {
      o.sand = crater('SAND', 0, 8, 0); o.mud = crater('SOIL', 3, 8, 0);
      const P = Math.ceil(W / 4), u = W >> 3, k = ((top >> 2) - 1) * P + u;
      const pulse = () => { const v = (top >> 2) - 8; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) s.AP[(v + b) * P + u + a] = 200; g.pump(v * 4 * W + u * 4, 1); };
      // no blast at all, only a pressure wave
      const moved = (t, f) => { fresh(); ground(t, 0, f); run(20); const a = skin(t); pulse(); run(120); const e = skin(t); let n = 0; for (let x = 0; x < W; x++) if (a[x] !== e[x]) n++; return n; };
      o.dent = moved('SAND'); o.rock = moved('STONE', 1);
      // the same pulse over stone and in the open: the wave comes back off the ground, so the pressure there is higher
      const peak = f => { fresh(); if (f) ground('STONE', 0, 1); run(1); pulse(); let m = 0; for (let i = 0; i < 30; i++) { g.step(); m = Math.max(m, s.AP[k]); } return +m.toFixed(1); };
      o.wave = [peak(0), peak(1)];
    } else {
      const nuke = q => { fresh(); const a = g.nuke[0]; const [c, n] = ball('Pu', q, 50); run(1); for (let k = 0; k < 12; k++) g.launch(cx, c / W | 0, 0, k * .57); for (let i = 0; i < 40; i++) { g.step(); if (g.nuke[0] !== a) return [n, ...g.nuke.map(v => Math.round(v))]; } return [n, 0, 0]; };
      o.small = nuke(2); o.mid = nuke(5); o.big = nuke(9); o.huge = nuke(32);
      fresh(); ground('SAND'); const [c] = ball('Pu', 10, 40); run(8); for (let k = 0; k < 12; k++) g.launch(cx, c / W | 0, 0, k * .57); run(170);
      // widest reach of smoke high up, against the stem lower down
      const wide = (a, e) => { const n = new Set(); for (let y = a; y < e; y++) for (let x = 0; x < W; x++) if (s.T[y * W + x] === I.SMOK) n.add(x); return n.size; };
      o.cloud = [wide(0, top * .45 | 0), wide(top * .7 | 0, top * .85 | 0)];
    }
    return o;
  }, part);
  if (part < 2) {
    ok('a charge on sand digs a crater', r.sand.dip > 9 && r.sand.dip < 48, r.sand);
    ok('the sand is thrown out, not used up', r.sand.left > .96 && r.sand.far > .2, r.sand);
    ok('the same in mud', r.mud.dip > 6 && r.mud.left > .96, r.mud);
    ok('a pressure wave alone dents sand', r.dent > 20, r.dent);
    ok('but not rock', r.rock === 0, r.rock);
    ok('the wave comes back off the ground', r.wave[1] > r.wave[0] * 1.5, r.wave);
  } else {
    ok('too little fuel fizzles', r.small[1] === 0, r.small);
    ok('more fuel, bigger blast', r.mid[2] > 40 && r.big[1] > r.mid[1] * 2 && r.big[2] >= r.mid[2], [r.mid, r.big]);
    ok('with an upper limit', r.huge[2] <= 260, r.huge);
    ok('part of the fuel splits, more in a larger core', r.big[1] / r.big[0] > r.mid[1] / r.mid[0] * 1.3 && r.big[1] < r.big[0], [r.mid, r.big]);
    ok('the cloud spreads into a cap above a narrower stem', r.cloud[0] > 60 && r.cloud[0] > r.cloud[1] * 1.2, r.cloud);
  }
  console.log(bad ? bad + ' failed' : 'all good'); await b.close(); process.exit(bad ? 1 : 0);
})();
