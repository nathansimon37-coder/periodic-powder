// the power plant: rods, fuel, turbine, pump, control desk, loss of cooling; and the heat rules it rests on
const { chromium } = require('playwright'), path = require('path'); let bad = 0; const part = +process.argv[2] || 0;
const ok = (n, v, x) => { console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); if (!v) bad++; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 760 } });
  p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.resolve(__dirname, '../game/index.html') + '?size=100000'); await p.waitForFunction('window.game', null, { timeout: 20000 });
  await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I; g.pause(true); g.setEnv(g.ENVS[0]);
    window.box = (t, x0, y0, x1, y1, f = 0, k = 293) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { g.put(y * W + x, I[t], k); s.F[y * W + x] = f; } };
    window.run = n => { for (let i = 0; i < n; i++) g.step(); }; window.count = (t, f = () => true) => { let n = 0; for (let i = 0; i < W * H; i++) if (s.T[i] === I[t] && f(i % W, i / W | 0, i)) n++; return n; };
    window.fresh = () => { g.wipe(); box('STONE', 0, H - 20, W, H, 1); };
    window.plant = () => { fresh(); g.setBrush(4); g.build('Power plant', W >> 1, H - 20 - 56); window.x0 = (W >> 1) - 75; window.y0 = H - 20 - 112; }; window.inn = (x, y) => x >= x0 && x < x0 + 70 && y >= y0 && y < y0 + 112;
    window.fuel = () => { let n = 0, q = 0, m = 0; for (let i = 0; i < W * H; i++) if (s.T[i] === I.UOX) { n++; q += s.K[i]; m = Math.max(m, s.K[i]); } return [Math.round(q / n), Math.round(m)]; };
    window.heat = n => { const a = g.re.power, b = g.re.watts; run(n); return [Math.round((g.re.power - a) / n), +((g.re.watts - b) / n).toFixed(1)]; }; });
  if (part === 0) {
    const r = await p.evaluate(() => { const g = game, s = g.s, o = {}; plant(); const w0 = count('H2O') + count('VAPR') + count('CLOUD'), h0 = count('H'); o.shut = [heat(500), fuel()]; g.re.rods = .2; for (let q = 0; q < 26 && fuel()[0] < 560; q++) run(100); run(300); o.on = [heat(500), fuel()]; let lit = 0; for (let q = 0; q < 20; q++) { run(3); lit += count('LAMP', (x, y, i) => s.A[i] > 0); } o.lit = lit;
      o.cond = count('H2O', (x, y) => !inn(x, y)); o.water = [w0, count('H2O') + count('VAPR') + count('CLOUD')]; o.fixed = count('UOX', (x, y, i) => s.F[i]) + '/' + count('UOX'); g.re.scram = true; run(300); o.off = [heat(200), fuel()]; o.rods = count('CROD'); return o; });
    ok('with the rods in it stays cold', r.shut[0][0] < 60 && r.shut[1][1] < 480, r.shut); ok('with the rods out it heats up, boils and makes electricity', r.on[0][0] > 200 && r.on[0][1] > 5, r.on); ok('the lamps light', r.lit > 100, r.lit);
    ok('the pump keeps the water from piling up behind the turbine', r.cond < 1050, r.cond); ok('hardly any water is lost', r.water[1] > r.water[0] * .95 && r.water[1] <= r.water[0] + 5, r.water); ok('the fuel stays whole and does not melt', r.fixed === '760/760' && r.on[1][1] < 1450, r.fixed); ok('the emergency stop ends the chain, and the fuel stays warm', r.off[0][0] < r.on[0][0] && r.off[1][0] > 400 && r.rods > 300, [r.off, r.rods]);
  }
  if (part === 1) {
    const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = {};
      const tank = on => { fresh(); box('STEEL', 40, H - 80, 100, H - 20, 1); box(0, 44, H - 76, 96, H - 24); }; I[0] = 0;
      tank(); box('H2O', 44, H - 60, 96, H - 24); box('H2O', 44, H - 30, 96, H - 24, 0, 350); run(40); let top = 0, bot = 0; for (let x = 50; x < 90; x++) { top += s.K[(H - 56) * W + x] / 40; bot += s.K[(H - 27) * W + x] / 40; } o.rise = [Math.round(top), Math.round(bot)];
      fresh(); box('GLASS', 40, H - 80, 100, H - 20, 1); box(0, 46, H - 74, 94, H - 26, 0, 800); box(0, 140, H - 74, 188, H - 26, 0, 800); run(200); const m = (x0, x1) => { let q = 0, n = 0; for (let y = H - 70; y < H - 30; y++) for (let x = x0; x < x1; x++) { q += s.K[y * W + x]; n++; } return Math.round(q / n); }; o.air = [m(50, 90), m(144, 184)];
      const pipe = on => { fresh(); box('GLASS', 40, H - 60, 120, H - 20, 1); box(0, 44, H - 56, 76, H - 24); box(0, 84, H - 56, 116, H - 24); box('PUMP', 76, H - 40, 84, H - 30, 1); for (let y = H - 40; y < H - 30; y++) for (let x = 76; x < 84; x++) s.L[y * W + x] = 2; box('H2O', 44, H - 50, 76, H - 24); box('WIRE', 79, H - 80, 81, H - 40, 1); if (on) box('BATT', 76, H - 88, 84, H - 80, 1); const n = count('H2O'); run(500); return [n, count('H2O') + count('VAPR'), count('H2O', x => x > 84)]; }; o.pumpOn = pipe(true); o.pumpOff = pipe(false);
      fresh(); g.box(.3, .3, .7, .94, 'STEEL', false, 5); g.rect(.33, .4, .67, .9, 'H2O'); for (let q = 0; q < 5; q++) g.rect(.36 + q * .06, .5, .38 + q * .06, .9, 'W', { f: 1 }); g.rip.hit(W >> 1, H * .6 | 0, 3); let mx = 0; for (let i = 0; i < 250; i++) { g.step(); if (i > 100) for (const v of g.rip.p) mx = Math.max(mx, Math.abs(v)); } o.wave = [+mx.toFixed(2), count('W', (x, y, i) => !s.F[i])]; return o; });
    ok('water warmed from below carries its heat to the top at once', r.rise[0] > 298, r.rise); ok('hot air shut in stays hot, out in the open it does not', r.air[0] > 550 && r.air[1] < 320, r.air);
    ok('a pump moves water while it gets current, and only then', r.pumpOn[2] > r.pumpOn[0] * .5 && r.pumpOff[2] === 0, [r.pumpOn, r.pumpOff]); ok('and loses none', r.pumpOn[1] >= r.pumpOn[0] * .98 && r.pumpOn[1] <= r.pumpOn[0], r.pumpOn); ok('a wave between heavy metal and water dies away instead of growing', r.wave[0] < 2 && r.wave[1] === 0, r.wave);
  }
  if (part === 2) {
    const text = () => p.evaluate(() => ({ hid: document.querySelector('#rx').hidden, v: document.querySelector('#rodv').textContent, b: document.querySelector('#scram').textContent, f: document.querySelector('#rxf').textContent, rods: game.re.rods, scram: game.re.scram }));
    await p.evaluate(() => fresh()); await p.waitForTimeout(700); const a = await text(); await p.evaluate(() => { plant(); game.pause(false); }); await p.waitForTimeout(1200); const c = await text(); await p.screenshot({ path: path.join(process.env.SHOTS || require('os').tmpdir(), 'panel.png') });
    await p.fill('#rodr', '60'); await p.waitForTimeout(500); const d = await text(); await p.click('#scram'); await p.waitForTimeout(500); const e = await text(); await p.evaluate(() => { game.tm.go(6); }); await p.waitForTimeout(100); await p.click('#scram'); await p.waitForTimeout(500); const f = await text(); await p.evaluate(() => fresh()); await p.waitForTimeout(700); const h = await text();
    ok('the control desk shows only when there is a rod drive', a.hid && !c.hid && h.hid, [a, c, h]); ok('it starts shut down', c.v === '0% out' && c.rods === 1, c); ok('the slider moves the rods', Math.abs(d.rods - .4) < .01 && d.v === '60% out', d); ok('the emergency stop and its release', e.scram && /Release/.test(e.b) && h.rods === 1 && !h.scram, [e, f, h]);
  }
  if (part === 3) {
    const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = {}; plant(); for (let i = 0; i < W * H; i++) { const x = i % W, y = i / W | 0; if (s.T[i] === I.SWCH) s.L[i] = 0; if (s.T[i] === I.UOX || s.T[i] === I.Zr) s.K[i] = 1500; if (s.T[i] === I.UOX) s.L[i] = 25; if (s.T[i] === I.H2O && inn(x, y)) { if (y < y0 + 104) { if ((x + y) % 4) s.T[i] = 0; else s.K[i] = 700; } } } o.h0 = count('H'); const top = []; let hy = 0; for (let q = 0; q < 30; q++) { run(50); hy = Math.max(hy, count('H') + count('FIRE')); if (q % 5 === 4) top.push(fuel()[1]); } o.top = top; o.h1 = hy; o.zr = count('Zr'); o.loose = count('UOX', (x, y, i) => !s.F[i]); return o; });
    ok('without water the tubes burn in the steam, and make hydrogen', r.zr < 300 && r.h1 > r.h0, r); ok('and the fuel melts', Math.max(...r.top) >= 2450 && r.loose > 50, r);
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
