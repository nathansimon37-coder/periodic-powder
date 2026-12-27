// solid pieces: the page keeps their list, the core does the work that touches every cell. The piece at hand lies in the D… arrays
use crate::*;
#[inline(always)] fn solid(x: i32, y: i32, id: i32) -> bool { let w = W(); if x < 0 || y < 0 || x >= w || y >= H() { return !beyond(x, y); } let j = y * w + x; let t = T.g(j); if t == 0 || F.g(j) == 2 && (B.g(j) == id || t as f64 == NUMV(120) || t as f64 == NUMV(129)) { return false; } F.g(j) > 0 || stateOf(t, K.g(j), j) == 1 }
#[inline(always)] fn loose(j: i32) -> bool { let t = T.g(j); t > 0 && F.g(j) == 0 && HARD.g(t) == 0 && stateOf(t, K.g(j), j) == 1 }
#[inline(always)] fn liquid(j: i32) -> bool { let t = T.g(j); t > 0 && F.g(j) == 0 && stateOf(t, K.g(j), j) == 2 }
#[inline(always)] fn rnd(v: f64) -> i32 { (v + 0.5).floor() as i32 }
// look for cells of solid pieces that belong to no piece the page knows of (KNOWN): returns the next one from entry `from` on, or -1. NUM 64 says where to go on
#[no_mangle] pub extern "C" fn stray(from: i32) -> i32 { let (w, h, tw) = (W(), H(), TW()); let nt = NT(); let mut c = from;
  while c < nt << 8 { let t = c >> 8; if RUN.g(t) == 0 { c = (t + 1) << 8; continue; } let y = ((t / tw) << 4) + (c >> 4 & 15); if y >= h { c = (t + 1) << 8; continue; } let x0 = (t % tw) << 4; let mut q = c & 15;
    while q < 16 { let x = x0 + q; if x >= w { break; } let i = y * w + x; if F.g(i) == 2 { if T.g(i) == 0 { F.s(i, 0); } else if KNOWN.g(B.g(i)) == 0 { setv(64, ((c & !15) + q) as f64); return i; } } q += 1; } c = (c & !15) + 16; } -1 }
// take over what heat and chemistry did to the cells since the last step
#[no_mangle] pub extern "C" fn lift(nd: i32, id: i32) { for q in 0..nd { let (g, i) = (DDRAW.g(q), DDI.g(q)); if DON.g(i) == 0 || T.g(g) == 0 || F.g(g) == 2 && B.g(g) as i32 != id { continue; } /* another piece is drawn over it */ DT.s(i, T.g(g)); DA.s(i, A.g(g)); DK.s(i, K.g(g)); DL.s(i, L.g(g)); DC.s(i, C.g(g)); } }
// where does the piece lie now? Writes the cells it takes (DNEW, DNI), those it takes from others (DCOV) and those it leaves (DVAC)
#[no_mangle] pub extern "C" fn place(n: i32, nd: i32, id: i32, bw: i32, bh: i32, bent: i32, old: i32, x: f64, y: f64, c: f64, s: f64, cx: f64, cy: f64) {
  let (w, h) = (W(), H()); let nw = old + 1; for q in 0..nd { let g = DDRAW.g(q); if F.g(g) == 2 && B.g(g) == id { MK.s(g, old); } }
  let (mut u0, mut u1, mut v0, mut v1) = (0.0, bw as f64 - 1.0, 0.0, bh as f64 - 1.0); if bent != 0 { u0 = 1e4; v0 = 1e4; u1 = -1e4; v1 = -1e4; for i in 0..n { if DON.g(i) != 0 { let (u, v) = (DLX.g(i), DLY.g(i)); u0 = u.min(u0); u1 = u.max(u1); v0 = v.min(v0); v1 = v.max(v1); } } }
  let (mut ax, mut bx, mut ay, mut by) = (1e4f64, -1e4f64, 1e4f64, -1e4f64); for u in [u0 - cx - 0.5, u1 - cx + 0.5] { for v in [v0 - cy - 0.5, v1 - cy + 0.5] { let (p, q) = (x + c * u - s * v, y + s * u + c * v); ax = ax.min(p); bx = bx.max(p); ay = ay.min(q); by = by.max(q); } }
  let (mut k, mut nc, mut hid, mut lo, mut hi) = (0, 0, 0, w, 0);
  for yy in 0.max(ay.floor() as i32)..=(h - 1).min(by.ceil() as i32) { for xx in 0.max(ax.floor() as i32)..=(w - 1).min(bx.ceil() as i32) { let (dx, dy) = (xx as f64 - x, yy as f64 - y); let (pf, qf) = (c * dx + s * dy + cx, c * dy - s * dx + cy); let (mut p, mut q) = (rnd(pf), rnd(qf));
    if bent != 0 { for _ in 0..4 { q = rnd(qf - DOY.g(p.max(0).min(bw - 1))); p = rnd(pf - DOX.g(q.max(0).min(bh - 1))); } }
    if p < 0 || q < 0 || p >= bw || q >= bh { continue; } let i = DG.g(q * bw + p); if i < 0 || DON.g(i) == 0 { continue; } let g = yy * w + xx;
    if MK.g(g) != old { if solid(xx, yy, id) && !loose(g) { hid += 1; continue; } DCOV.s(nc, g); nc += 1; }
    MK.s(g, nw); DNEW.s(k, g); DNI.s(k, i); k += 1; if xx < lo { lo = xx; } if xx > hi { hi = xx; } } }
  let mut nv = 0; if k > 0 { for q in 0..nd { let g = DDRAW.g(q); if MK.g(g) == old { DVAC.s(nv, g); nv += 1; MK.s(g, 0); } } }
  for (q, v) in [k, nc, nv, hid, lo, hi].iter().enumerate() { setv(64 + q, *v as f64); } }
// draw it there
#[no_mangle] pub extern "C" fn stampit(k: i32, nv: i32, id: i32) { let e = envK(); let st = stamp() as i32;
  for q in 0..nv { let g = DVAC.g(q); T.s(g, 0); MELT.s(g, 0); F.s(g, 0); B.s(g, 0); C.s(g, 0); L.s(g, 0.0); VX.s(g, 0.0); VY.s(g, 0.0); K.s(g, e); }
  for q in 0..k { let (g, i) = (DNEW.g(q), DNI.g(q)); T.s(g, DT.g(i)); A.s(g, DA.g(i)); K.s(g, DK.g(i)); L.s(g, DL.g(i)); C.s(g, DC.g(i)); F.s(g, 2); B.s(g, id); MELT.s(g, 0); VX.s(g, 0.0); VY.s(g, 0.0); S.s(g, st); wake(g); }
  for q in 0..nv { wake(DVAC.g(q)); } }
// gauge pressure of the air just outside one face of a cell
fn roomy(c: i32) -> bool { let (p, n) = (PW(), PW() * PH2()); let a = c % p; (a > 0 && BLK.g(c - 1) == 0) as i32 + (a < p - 1 && BLK.g(c + 1) == 0) as i32 + (c >= p && BLK.g(c - p) == 0) as i32 + (c < n - p && BLK.g(c + p) == 0) as i32 > 1 }
fn face(x: i32, y: i32, dx: i32, dy: i32, id: i32) -> f64 { let (w, h) = (W(), H()); for q in 1..6 { let (a, b) = (x + dx * q, y + dy * q); if a < 0 || b < 0 || a >= w || b >= h { return 0.0; } let j = b * w + a; if F.g(j) == 2 && B.g(j) == id { return 0.0; } let c = CI.g(j); if BLK.g(c) == 0 { let v = AP.g(c) + RP.g(c); return if v > 0.05 || v < -0.05 { AP.g(c) * 5.6 + RP.g(c) * if roomy(c) { 5.6 } else { 1.0 } } else { 0.0 }; } if F.g(j) != 0 { return 0.0; } } 0.0 }
// see windOn in storm.js
fn gust(x: i32, y: i32, dx: i32, dy: i32, id: i32, bu: f64, bv: f64) -> f64 { let (w, h) = (W(), H()); let mut c = -1; for q in 1..13 { let (a, b) = (x + dx * q, y + dy * q); if a < 0 || b < 0 || a >= w || b >= h { break; } let j = b * w + a; let t = T.g(j); if q == 1 && F.g(j) == 2 && B.g(j) == id { return 0.0; } if F.g(j) != 0 || t != 0 && PH.g(t) != 3 && stateOf(t, K.g(j), j) != 3 { break; } if SOL.g(CI.g(j)) == 0 { c = CI.g(j); } } if c < 0 { return 0.0; } let (u, z) = (FXN.g(c) - bu, FYN.g(c) - bv); let v = if dx != 0 { u * dx as f64 } else { z * dy as f64 }; let m = u * u + z * z; if m < 0.06 { return 0.0; } let f = if v < 0.0 { (-v * 3.0 / m.sqrt()).min(1.0) } else { 0.0 }; m * (0.0525 * f - 0.0175) }
// everything that pushes on a piece: water, air, wind, magnets and what lies on top of it
#[no_mangle] pub extern "C" fn feel(nd: i32, id: i32, bx: f64, by: f64, vib: i32, fuel: i32, magn: i32, pressing: i32, heavy: i32, bu: f64, bv: f64) { let stormy = NUMV(92) != 0.0; let mut sw = 0.0; let (w, h) = (W(), H()); let nc = w * h; let gr = grav() as i32; let (magnetic, flowing) = (vmagnetic() != 0.0, vflowing() != 0.0);
  let (mut pu, mut pv, mut pt, mut mu, mut mv, mut mt, mut lo, mut hi, mut vb, mut fu, mut rows, mut tops) = (0.0, 0.0, 0.0, 0.0, 0.0, 0.0, w, 0, -1, 0, 0, 0);
  for q in 0..nd { let g = DDRAW.g(q); let (x, y, t) = (g % w, g / w, T.g(g)); if x < lo { lo = x; } if x > hi { hi = x; } if t == vib { vb = g; } else if t == fuel { fu = 1; }
    let mut wd = 0.0; if x > 0 && F.g(g - 1) != 2 && liquid(g - 1) { wd = DN.g(T.g(g - 1)); } else if x < w - 1 && F.g(g + 1) != 2 && liquid(g + 1) { wd = DN.g(T.g(g + 1)); }
    if RWN.g(y) == 0 { DROW.s(rows, y); rows += 1; } RWN.s(y, RWN.g(y) + 1); RWX.s(y, RWX.g(y) + x as f64); if wd != 0.0 { RWD.s(y, wd); }
    if magnetic && FERROT.g(t) != 0.0 && K.g(g) < CURIET.g(t) { let c = CI.g(g); let d = DN.g(t); let (fx, fy); if t == magn { let z = L.g(g) * d * 0.05; fx = HXM.g(c) * z; fy = HYM.g(c) * z; } else { fx = GXM.g(c) * FERROT.g(t) * d * 0.25; fy = GYM.g(c) * FERROT.g(t) * d * 0.25; } mu += fx; mv += fy; mt += (x as f64 - bx) * fy - (y as f64 - by) * fx; }
    if stormy { if flowing { for z in 0..4 { let (dx, dy) = (DX[z], DY[z]); let v = gust(x, y, dx, dy, id, bu, bv); if v != 0.0 { let (fx, fy) = (-dx as f64 * v, -dy as f64 * v); pu += fx; pv += fy; sw += fx; pt += (x as f64 - bx) * fy - (y as f64 - by) * fx; } } } } else if flowing { let c = CI.g(g); let (u, w) = (FXN.g(c), FYN.g(c)); if u * (u - bu) > 0.0 { pu += (u - bu) * 0.09; } if w * (w - bv) > 0.0 { pv += (w - bv) * 0.09; } }
    if pressing != 0 { for z in 0..4 { let (dx, dy) = (DX[z], DY[z]); let v = face(x, y, dx, dy, id) ; if v != 0.0 { let (fx, fy) = (-dx as f64 * v, -dy as f64 * v); pu += fx; pv += fy; pt += (x as f64 - bx) * fy - (y as f64 - by) * fx; } } }
    if heavy != 0 { let u = g - w * gr; if u >= 0 && u < nc && T.g(u) != 0 && F.g(u) == 0 && stateOf(T.g(u), K.g(u), u) == 1 { let (mut s, mut j, mut n) = (0.0, u, 0); while j >= 0 && j < nc && T.g(j) != 0 && F.g(j) == 0 && stateOf(T.g(j), K.g(j), j) == 1 && n < 80 { n += 1; s += DN.g(T.g(j)); j -= w * gr; if gr == 0 { break; } } DTOP.s(tops * 3, x as f64); DTOP.s(tops * 3 + 1, y as f64); DTOP.s(tops * 3 + 2, s); tops += 1; } } }
  let (mut buoy, mut wet, mut bt) = (0.0, 0.0, 0.0); for r in 0..rows { let y = DROW.g(r); let (n, d, sx) = (RWN.g(y) as f64, RWD.g(y), RWX.g(y)); if d != 0.0 { buoy += n * d; wet += n; bt += n * d * (sx / n - bx); } RWN.s(y, 0); RWD.s(y, 0.0); RWX.s(y, 0.0); }
  for (q, v) in [pu, pv, pt, mu, mv, mt, lo as f64, hi as f64, vb as f64, fu as f64, buoy, wet, bt, tops as f64, sw].iter().enumerate() { setv(64 + q, *v); } }
// which cells of the piece now lie inside something solid? Writes them to DLIST with the place they hit (-1: outside) to DNEW
#[no_mangle] pub extern "C" fn clash(n: i32, id: i32, x: f64, y: f64, c: f64, s: f64, cx: f64, cy: f64) -> i32 { let (w, h) = (W(), H()); let mut k = 0;
  for i in 0..n { if DON.g(i) == 0 { continue; } let (u, v) = (DLX.g(i) - cx, DLY.g(i) - cy); let (a, b) = (rnd(x + c * u - s * v), rnd(y + s * u + c * v)); if !solid(a, b, id) { continue; } let g = if a < 0 || b < 0 || a >= w || b >= h { -1 } else { b * w + a }; if g >= 0 && loose(g) { continue; } DLIST.s(k, i); DNEW.s(k, g); k += 1; } k }
// squeeze the listed cells out of the piece, sideways from the contact: (u,v) points from the obstacle into the piece, in its own frame. Starts at entry `from`;
// returns the entry where the sheet has to grow first, or -1 when done. NUM 64 counts those that moved, 65 those that found no way out
#[no_mangle] pub extern "C" fn ooze(from: i32, len: i32, id: i32, bw: i32, bh: i32, x: f64, y: f64, c: f64, s: f64, cx: f64, cy: f64, u: f64, v: f64, reach: f64) -> i32 {
  let has = |a: i32, b: i32| a >= 0 && b >= 0 && a < bw && b < bh && DG.g(b * bw + a) >= 0;
  let room = |a: i32, b: i32| { let (p, q) = (a as f64 + DOX.g(b) - cx, b as f64 + DOY.g(a) - cy); let (e, f) = (rnd(x + c * p - s * q), rnd(y + s * p + c * q)); !solid(e, f, id) || e >= 0 && f >= 0 && e < W() && f < H() && loose(f * W() + e) };
  let (mut moved, mut left) = if from > 0 { (vmoved(), vleft()) } else { (0.0, 0.0) };
  if from == 0 { let l = unsafe { std::slice::from_raw_parts_mut(DLIST.0 as usize as *mut i32, len as usize) }; /* in place: the core must never allocate, a memory that grows cuts the page off */ let d = |i: i32| DTX.g(i) as f64 * u + DTY.g(i) as f64 * v; l.sort_unstable_by(|a, b| d(*a).partial_cmp(&d(*b)).unwrap().then(a.cmp(b))); for i in l.iter() { DG.s(DTY.g(*i) * bw + DTX.g(*i), -1); } }
  for z0 in from..len { let i = DLIST.g(z0); let (tx, ty) = (DTX.g(i), DTY.g(i)); let mut done = false; let mut e = 1.0;
    for z in 0..9 { let mut h = 1.0 - (1.0 - R() * 0.97).ln() * reach * (1.0 + z as f64 * 0.35); e = if z & 1 == 1 { -e } else if R() < 0.5 { -1.0 } else { 1.0 }; let (mut a, mut b) = (0, 0); for q in 0..7 { a = rnd(tx as f64 + u * h); b = rnd(ty as f64 + v * h); if has(a, b) { break; } h = if q < 3 { h * 0.5 } else { h * 2.0 + 1.0 }; } if !has(a, b) { continue; }
      let (dx, dy) = (-v * e, u * e); let (a0, b0) = (a as f64, b as f64); let mut n = 0.0; while has(a, b) && n < 4000.0 { n += 1.0; a = rnd(a0 + dx * n); b = rnd(b0 + dy * n); }
      if a < 3 || b < 3 || a >= bw - 3 || b >= bh - 3 { setv(64, moved); setv(65, left); return z0; }
      let (mut best, mut px, mut py) = (-1.0, 0, 0); for q in -2..3 { for p in -2..3 { let (f, g) = (a + p, b + q); if f < 2 || g < 2 || f >= bw - 2 || g >= bh - 2 || has(f, g) || !(has(f - 1, g) || has(f + 1, g) || has(f, g - 1) || has(f, g + 1)) { continue; } let mut m = 30.0 - (p * p + q * q) as f64 * 0.35; for r in -2..3 { for j in -2..3 { if DG.g((g + r) * bw + f + j) >= 0 { m += 1.0; } } } if m > best && room(f, g) { best = m; px = f; py = g; } } }
      if best < 0.0 { continue; } DTX.s(i, px); DTY.s(i, py); DG.s(py * bw + px, i); done = true; moved += 1.0; break; }
    if !done { left += 1.0; let j = ty * bw + tx; if DG.g(j) < 0 { DG.s(j, i); } else { DON.s(i, 0); } } }
  setv(64, moved); setv(65, left); -1 }
