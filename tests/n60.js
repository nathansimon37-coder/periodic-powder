// physics audit: matter is kept when hot slabs turn and join (0), each blast throws and pushes from its own place (1), a nuclear blast loses no ground (2)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const part = +(process.argv[2] || 0), b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../game/index.html') + '?size=250000'); await p.waitForFunction('window.game');
  const l = await p.evaluate(part => {
    const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = []; g.pause(true);
    const ok = (t, v) => o.push((v ? 'ok   ' : 'FAIL ') + t), run = n => { for (let k = 0; k < n; k++) g.step(); }, fresh = d => { g.wipe(); g.setEnv(g.ENVS[0]); g.DICE[0] = d; };
    const count = (...t) => { let n = 0; for (const v of s.T) if (t.includes(v)) n++; return n; }, top = H - 110;
    const fill = (k, y0) => { for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) g.put(y * W + x, I[k], 293); };
    const charge = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0 - (w >> 1); x < x0 - (w >> 1) + w; x++) { g.put(y * W + x, I.TNT, 293); s.F[y * W + x] = 1; } s.K[(y0 + (h >> 1)) * W + x0] = 1500; };
    const height = x => { let y = H - 1; while (y > 0 && [I.SAND, I.GLASS].includes(s.T[y * W + x])) y--; return top - 1 - y; };
    const mean = (a, b) => { let q = 0; for (let x = a; x < b; x++) q += height(x); return q / (b - a); };
    if (part === 0) {
      fresh(22); for (let y = H * .4 | 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (y >= H - 8 || x < 8 || x >= W - 8) { g.put(i, I.ADAM, 293); s.F[i] = 1; } else if (y > H * .6) g.put(i, I.STONE, 1650); }
      const n0 = count(I.STONE); let far = 0; for (let k = 0; k < 14; k++) { run(20); let n = count(I.STONE); for (const q of g.bod.values()) n += q.live - q.draw.length; far = Math.max(far, Math.abs(n - n0)); }
      ok('a setting lava lake keeps its stone: at most ' + far + ' of ' + n0 + ' off', far < n0 * .001);
    }
    if (part === 1) {
      fresh(77); fill('SAND', top); run(3); const c = W >> 1; charge(c, top - 5, 8, 5); const n0 = count(I.SAND, I.GLASS); run(260); const dip = -Math.min(...Array.from({ length: 40 }, (_, k) => height(c - 20 + k))), rim = Math.max(mean(c - 60, c - 30), mean(c + 30, c + 60)), out = (mean(10, c - 120) + mean(c + 120, W - 10)) / 2, left = count(I.SAND, I.GLASS) + g.aloft;
      ok('a charge on sand digs a bowl ' + dip + ' deep', dip > 5 && dip < 25); ok('most of it lands near, as a rim: ' + rim.toFixed(2) + ' against ' + out.toFixed(2) + ' far out', rim > .5 && rim > out * 1.5); ok('no sand is lost: ' + n0 + ' > ' + left, Math.abs(left - n0) < 20);
      fresh(5); fill('H2O', top); run(30); const X = [W >> 2, W * 3 >> 2]; for (const x of X) charge(x, top + 30, 6, 6); run(1);
      const v = X.map(x0 => [-1, 1].map(d => { let v = 0, n = 0; for (let y = top + 20; y < top + 46; y++) for (let q = 6; q < 24; q++) { const i = y * W + x0 + d * q; if (s.T[i] === I.H2O) { v += s.VX[i] * d; n++; } } return +(v / n).toFixed(2); }));
      ok('two bombs at once in one lake each push outwards: ' + v.join(' | '), v.flat().every(q => q > .8));
    }
    if (part === 2) {
      fresh(9); fill('SAND', top); run(3); const n0 = count(I.SAND, I.GLASS), c = W >> 1, cy = top - 8; for (let y = -5; y < 6; y++) for (let x = -5; x < 6; x++) if (x * x + y * y < 26) { g.put((cy + y) * W + c + x, I.Pu, 293); s.F[(cy + y) * W + c + x] = 1; } run(1); const a = g.nuke[0]; for (let k = 0; k < 12; k++) g.launch(c, cy, 0, k * .57); run(170);
      const n = count(I.SAND, I.GLASS), up = g.aloft; ok('it went off', g.nuke[0] > a); ok('the ground is still all there: ' + n0 + ' > ' + n + ' and ' + up + ' in the air', Math.abs(n + up - n0) < n0 * .004);
    }
    return o;
  }, part);
  console.log(l.join('\n')); if (errs.length) console.log('FAIL errors ' + errs[0]); await b.close(); process.exitCode = errs.length || l.some(q => q.startsWith('FAIL')) ? 1 : 0;
})();
