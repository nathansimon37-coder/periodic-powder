// friction: every pair of materials slides its own way. Usage: node n35.js
const { chromium } = require('playwright'), path = require('path'); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); };
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 700 } }); p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto('file://' + path.join(__dirname, '../game/index.html') + '?size=100000'); await p.waitForFunction('window.game');
  const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I, fl = H - 40, o = {}; g.pause(true);
    const box = (k, a, y0, c, y1, f, t = 293) => { for (let q = y0; q < y1; q++) for (let x = a; x < c; x++) { g.put(q * W + x, I[k], t); s.F[q * W + x] = f; } };
    // a block pushed along a level floor: how far it slides
    const slide = (k, floor, t = 293, film, v = 2.5) => { g.wipe(); box(floor, 0, fl, W, H, 1, floor === 'H2O' ? t : 293); if (film) box(film, 0, fl - 1, W, fl, 0); box(k, 20, fl - 13, 44, fl - 1, 2, k === 'H2O' ? t : 293); for (let i = 0; i < 15; i++) g.step(); const c = [...g.bod.values()][0]; if (!c) return -1; const x = c.x; c.vx = v; c.still = 0; for (let i = 0; i < 260; i++) g.step(); const e = [...g.bod.values()].sort((a, b) => b.live - a.live)[0]; return e ? Math.round(e.x - x) : -1; };
    o.steel = slide('STEEL', 'STEEL'); o.ice = slide('STEEL', 'H2O', 268); o.cold = slide('STEEL', 'H2O', 180); o.wood = slide('WOOD', 'WOOD'); o.carbon = slide('STEEL', 'C'); o.gelly = slide('FLUB', 'STONE'); o.oil = slide('STEEL', 'STEEL', 293, 'OIL'); o.lead = slide('Pb', 'STONE');
    // a slope of 1 in 3: what holds and what runs down
    const slope = (k, floor, t = 293) => { g.wipe(); box('STONE', 0, fl, W, H, 1); for (let x = 20; x < 200; x++) for (let y = fl - Math.round((200 - x) / 3); y < fl; y++) { g.put(y * W + x, I[floor], floor === 'H2O' ? t : 293); s.F[y * W + x] = 1; } box(k, 60, fl - 74, 78, fl - 64, 2); for (let i = 0; i < 40; i++) g.step(); const c = [...g.bod.values()][0], x = c.x; for (let i = 0; i < 300; i++) g.step(); return Math.round([...g.bod.values()][0].x - x); };
    o.holds = slope('STEEL', 'STONE'); o.runs = slope('STEEL', 'H2O', 268); return o; });
  console.log(JSON.stringify(r));
  ok('steel stops soon on steel, glides on ice', r.ice > r.steel * 3 && r.steel >= 0, [r.steel, r.ice]); ok('very cold ice grips more', r.cold < r.ice * .6, [r.cold, r.ice]); ok('graphite is slippery', r.carbon > r.steel * 2, r.carbon); ok('oil makes steel slide', r.oil > r.steel * 1.5, r.oil); ok('flubber grips', r.gelly >= 0 && r.gelly <= r.steel + 6, r.gelly); ok('steel holds on a stone slope and runs down an icy one', Math.abs(r.holds) < 30 && r.runs > 60, [r.holds, r.runs]);
  await b.close(); process.exit(bad ? 1 : 0); })();
