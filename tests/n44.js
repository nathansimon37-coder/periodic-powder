// liquids that change when they are stirred. Usage: node n44.js
const { chromium } = require('playwright'), path = require('path'); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); };
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 600 } }); p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message, (e.stack || '').split('\n')[1]); });
  await p.goto('file://' + path.join(__dirname, '../game/index.html') + '?size=60000'); await p.waitForFunction('window.game');
  const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = {}, cx = W >> 1, by = H - 8; g.pause(true); g.setEnv(g.ENVS[0]);
    const box = (k, x0, y0, x1, y1, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = y * W + x; g.put(i, I[k], 293); s.F[i] = f; } }, run = n => { for (let i = 0; i < n; i++) g.step(); };
    const cup = (k, d, w = 40) => { g.wipe(); box('STONE', cx - w - 5, by, cx + w + 5, H, 1); box('STONE', cx - w - 5, by - 70, cx - w, by, 1); box('STONE', cx + w, by - 70, cx + w + 5, by, 1); box(k, cx - w, by - d, cx + w, by, 0); };
    const drop = (k, v, n) => { cup(k, 40); run(20); box('STEEL', cx - 5, by - 52, cx + 5, by - 42, 2); g.step(); const c = [...g.bod.values()][0]; c.vy = v; c.still = 0; run(n); return Math.round([...g.bod.values()][0].y - by + 40); };
    o.fast = drop('OOBL', 5, 8); o.water = drop('H2O', 5, 8); o.sinks = drop('OOBL', 5, 220); o.honey = drop('HONEY', 0, 100); o.ketchup = drop('KETC', 0, 100); o.easy = drop('H2O', 0, 100);
    const wide = k => { let a = W, z = 0, t = H; for (let y = 0; y < by; y++) for (let x = 0; x < W; x++) if (s.T[y * W + x] === I[k]) { a = Math.min(a, x); z = Math.max(z, x); t = Math.min(t, y); } return [z - a + 1, by - t]; };
    const heap = k => { g.wipe(); box('STONE', 0, by, W, H, 1); box(k, cx - 10, by - 12, cx + 10, by, 0); run(250); return wide(k); };
    o.pours = heap('OOBL'); o.stays = heap('KETC'); for (let i = 0; i < s.T.length; i++) if (s.T[i] === I.KETC) s.VX[i] += i % 2 ? 1 : -1; run(250); o.shaken = wide('KETC');
    const n = k => { let c = 0; for (let i = 0; i < s.T.length; i++) if (s.T[i] === I[k]) c++; return c; }; cup('STAR', 20, 20); box('H2O', cx - 20, by - 30, cx + 20, by - 20, 0); run(500); o.mix = [n('STAR'), n('H2O'), n('OOBL')];
    for (let i = 0; i < s.T.length; i++) if (s.T[i] === I.OOBL) s.K[i] = 450; run(200); o.dried = n('OOBL');
    // someone runs over it, someone else stands on it
    const cross = dir => { cup('OOBL', 40, 60); run(5); g.life.add(dir ? cx - 48 : cx, by - 41); const q = g.life.folk ? g.life.folk[g.life.folk.length - 1] : g.folk[g.folk.length - 1]; if (!q) return null; let deep = -99; box('STONE', cx - 65, by - 40, cx - 60, by, 1); for (let i = 0; i < 160; i++) { q.fear = dir ? 50 : 0; q.fx = 0; if (dir) { q.st = 'flee'; q.dir = 1; } else { q.x = cx; q.dir = 0; q.st = 'idle'; q.t = 99; } if (i === 0) { q.x = dir ? cx - 44 : cx; q.y = by - 41; q.vx = dir ? .46 : 0; } g.step(); if (q.x > cx - 42 && q.x < cx + 58) deep = Math.max(deep, q.y - by + 40); } return [Math.round(q.x - cx), Math.round(deep)]; };
    try { o.runs = cross(1); o.stands = cross(0); } catch (e) { o.people = String(e); } return o; });
  console.log(JSON.stringify(r));
  ok('a fast block is stopped by cornstarch', r.fast < r.water * .4, [r.fast, r.water]); ok('and then sinks in', r.sinks > 25, r.sinks); ok('thick liquids hold back what sinks in them', r.honey < 14 && r.ketchup < 14 && r.easy > 25, [r.honey, r.ketchup, r.easy]);
  ok('cornstarch pours', r.pours[0] > 60 && r.pours[1] < 9, r.pours); ok('ketchup stays put', r.stays[0] < 50 && r.stays[1] > 8, r.stays); ok('until it is shaken', r.shaken[0] > r.stays[0] * 1.4, r.shaken);
  ok('powder and water mix', r.mix[2] > 350 && r.mix[1] < 150, r.mix); ok('boiling dries it', r.dried < r.mix[2] * .5, r.dried); ok('you can run across it', r.runs && r.runs[1] < 4, r.runs || r.people); ok('and sink when you stand', r.stands && r.stands[1] > 5, r.stands);
  console.log(bad ? bad + ' FAILED' : 'all good'); await b.close(); process.exit(bad ? 1 : 0); })();
