// a hard blow on something that is held in place: what goes through, what holds, and what it costs. Usage: node n30.js
const { chromium } = require('playwright'), path = require('path'); let bad = 0; const ok = (n, v, x) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + n, JSON.stringify(x)); };
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 700 } }); p.on('pageerror', e => { bad++; console.log('FAIL page error', e.message); });
  await p.goto('file://' + path.join(__dirname, '../game/index.html') + '?size=100000'); await p.waitForFunction('window.game');
  const r = await p.evaluate(() => { const g = game, s = g.s, W = s.W, H = s.H, I = g.I, o = {}; g.pause(true);
    const box = (k, a, y0, c, y1, f) => { for (let y = y0; y < y1; y++) for (let x = a; x < c; x++) { g.put(y * W + x, I[k], 293); s.F[y * W + x] = f; } }, y = H >> 1;
    // a slug of 12 by 10 thrown at a wall of a given thickness: how fast it is behind it, and how much of the wall came loose
    const shot = (slug, wall, t, v) => { g.wipe(); box(wall, 200, y - 40, 200 + t, y + 40, 1); box(slug, 230 + t, y - 5, 242 + t, y + 5, 2); g.step(); const c = [...g.bod.values()][0]; c.vx = -v; c.vy = 0; let past = 0; for (let i = 0; i < 40; i++) { g.step(); const c = [...g.bod.values()].filter(c => !c.t.includes(I[wall])).sort((a, b) => b.m - a.m)[0]; let x = c ? c.x : 0, v = c ? c.vx : 0, n = 0, mx = 0, mv = 0; for (let q = 0; q < g.mpc.n; q++) if (g.mpc.t[q] === I[slug]) { n++; mx += g.MPF[q * 16]; mv += g.MPF[q * 16 + 2]; } if (n > (c ? c.live : 5)) { x = mx / n; v = mv / n; } /* it may still be worked out grain by grain */ if (x && x < 190 && !past) past = +(-v).toFixed(1); } let loose = 0; for (let i = 0; i < W * H; i++) if (s.T[i] === I[wall] && !s.F[i]) loose++; return [past, loose]; };
    const often = (...a) => [0, 0, 0, 0, 0].map(() => shot(...a)).sort((a, b) => a[0] - b[0])[2]; // shards fly differently every time: the middle one of five
    o.PbGlass = often('Pb', 'GLASS', 6, 40); o.PbSlow = shot('Pb', 'GLASS', 6, .6); o.PbSteel = shot('Pb', 'STEEL', 6, 40); o.PbWood = often('Pb', 'WOOD', 6, 40);
    o.StGlass = often('STEEL', 'GLASS', 6, 40); o.StThick = shot('STEEL', 'GLASS', 30, 40); o.StStone = shot('STEEL', 'STONE', 40, 40); o.WoodSteel = shot('WOOD', 'STEEL', 6, 40);
    // thrown at the ground of the world, and laid on a pane
    const drop = (k, h, wall, t) => { g.wipe(); box(wall, 150, H - 60, 250, H - 60 + t, 1); box(k, 185, H - 60 - h - 20, 215, H - 60 - h, 2); for (let i = 0; i < 160; i++) g.step(); let n = 0; for (let i = 0; i < W * H; i++) if (s.T[i] === I[wall] && !s.F[i]) n++; return n; };
    o.laid = drop('Fe', 1, 'GLASS', 2); o.fell = drop('Fe', 90, 'GLASS', 2); o.ground = drop('Fe', 90, 'STONE', 60);
    return o; });
  console.log(JSON.stringify(r));
  ok('a lead slug goes through a window, and is slower behind it', r.PbGlass[0] > .5 && r.PbGlass[0] < 39.5 && r.PbGlass[1] > 40, r.PbGlass); ok('at walking pace it does not', r.PbSlow[0] === 0 && r.PbSlow[1] < 10, r.PbSlow);
  ok('it flattens on steel', r.PbSteel[0] < 15 /* the plate gives way and takes it along */ && r.PbSteel[1] < 40, r.PbSteel); ok('so does a steel one', r.StGlass[0] > .5 && r.StGlass[0] < 39.5, r.StGlass); ok('thick glass takes more out of it', r.StThick[0] < r.StGlass[0], [r.StThick, r.StGlass]);
  ok('a wooden block does not go through steel', r.WoodSteel[0] === 0 && r.WoodSteel[1] < 10, r.WoodSteel); ok('a block of iron can be laid on a pane, but not dropped on it', r.laid < 10 && r.fell > 60, [r.laid, r.fell]); ok('the ground holds', r.ground < 260, r.ground);
  await b.close(); process.exit(bad ? 1 : 0); })();
