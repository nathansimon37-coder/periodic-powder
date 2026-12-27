// every loose cell carries a velocity; and the main sweep that looks at each grain once per tick
use crate::*;
pub const DX: [i32; 8] = [1, -1, 0, 0, 1, 1, -1, -1]; pub const DY: [i32; 8] = [0, 0, 1, -1, 1, -1, 1, -1]; pub const G: f64 = 0.09;
#[inline(always)] pub fn sgn(v: f64) -> f64 { if v > 0.0 { 1.0 } else if v < 0.0 { -1.0 } else { v } }
#[inline(always)] pub fn clampV(v: f64) -> f64 { if v > 8.0 { 8.0 } else if v < -8.0 { -8.0 } else { v } }
#[inline(always)] fn round(v: f64) -> i32 { (v + 0.5).floor() as i32 }
#[inline(always)] pub fn st(i: i32) -> i32 { stateOf(T.g(i), K.g(i), i) }
#[inline(always)] pub fn liquid(i: i32) -> bool { T.g(i) > 0 && F.g(i) == 0 && st(i) == 2 }
#[inline(always)] fn thick() -> f64 { let a = atm(); if a > 50.0 { 50.0 } else if a < 0.05 { 0.05 } else { a } }
#[inline(always)] fn density(t: i32, k: f64, s: i32) -> f64 { if t == 0 { AIRM() * 0.0122 / k * thick() } else if s == 3 { MS.g(t) * 0.0122 / k * thick() } else { DN.g(t) } }
#[inline(always)] fn is(t: i32, v: f64) -> bool { t as f64 == v }
fn flo(v: f64) -> f64 { unsafe { (if v > 60000.0 { 0.015f64 } else { 0.07 }).max(1f64.min(1.0 - 0.3 * log10(v / 3.0))) } }
// how freely this very grain runs, with what stirring has done to it: see NEWT in game.tmpl.js
#[inline(always)] pub fn runs(i: i32, t: i32, k: f64) -> f64 { let n = NEWT.g(t); if n == 0 { return runny(t, k); } let s = STIR.g(i); let v = VSC.g(t); let c = if VTH.g(t) > 0.0 { v * unsafe { exp(-(k - 293.0) / VTH.g(t)) } } else { v }; flo(if n == 4 { c * (1.0 + 400.0 * s * s * s * s) } else if n == 1 { v * (1.0 + 200.0 * s * s) } else { c / (1.0 + (if n == 2 { 600.0 } else { 60.0 }) * s) }) }
#[no_mangle] pub extern "C" fn stirred() { let (w, h, tw) = (W(), H(), TW()); let nc = w * h;
  for y in 0..h { let row = (y >> 4) * tw; for a in 0..tw { if RUN.g(row + a) == 0 { continue; } for i in y * w + (a << 4)..y * w + w.min((a << 4) + 16) { let t = T.g(i); let n = NEWT.g(t); if n == 0 || n == 4 || F.g(i) != 0 { continue; } let x = i % w; let (vx, vy) = (VX.g(i), VY.g(i)); let mut s = 0.0f64;
    for (ok, j) in [(x > 0, i - 1), (x < w - 1, i + 1), (i >= w, i - w), (i + w < nc, i + w)] { if !ok { continue; } let u = T.g(j); if u == 0 { continue; } let (mut p, mut q) = (0.0, 0.0); let f = F.g(j); if f == 2 { let b = B.g(j); let g = BGU.g(b); if g != 0.0 || BGV.g(b) != 0.0 { p = g; q = BGV.g(b); } else { continue; } } else if f == 0 { if u != t { continue; } p = VX.g(j); q = VY.g(j); } else { p = vx * 0.6; q = vy * 0.6; } s = s.max((vx - p).abs() + (vy - q).abs()); }
    let o = STIR.g(i); let v = match n { 1 => (o * 0.7).max(((s - 0.3) / 0.9).min(1.0)), 2 => { let d = o * 0.994; if s > 0.95 { d + (1.0 - d) * ((s - 0.4) * 0.8).min(0.6) } else { d } } _ => (o * 0.9).max((s * 1.2).min(1.0)) }; STIR.s(i, if v < 0.01 { 0.0 } else { v }); if v > 0.02 { let c = CT.g(CI.g(i)); if AW.g(c) < 8 { AW.s(c, 8); } if v > 0.05 { LQ.s(c, 1); } } } } } }
pub fn runny(t: i32, k: f64) -> f64 { if VTH.g(t) > 0.0 { return flo(VSC.g(t) * unsafe { exp(-(k - 293.0) / VTH.g(t)) }); } let rock = is(t, vSTONE()) || is(t, vGLASS()) || is(t, vSAND()); if t == 16 { return flo(if k > 432.0 { 50000.0 * unsafe { exp(-(k - 432.0) / 90.0) } } else { 11.0 }); } if rock { return flo(VSC.g(t) * unsafe { exp(12000.0 * (1.0 / k.max(900.0) - 1.0 / ML.g(t))) }); } let b = VTB.g(t); if b > 0.0 { return flo(VSC.g(t) * unsafe { exp(b * (1.0 / k.max(ML.g(t)) - 1.0 / VTR.g(t))) }); } FLO.g(t) }
#[inline(always)] pub fn swap(i: i32, j: i32) { let (ti, tj) = (CT.g(CI.g(i)), CT.g(CI.g(j))); AW.s(ti, 30); AW.s(tj, 30); let (a, b) = (T.g(i), T.g(j)); if WETT.g(a) != 0 || WETT.g(b) != 0 { LQ.s(ti, 1); LQ.s(tj, 1); }
  if NUMV(127) != 0.0 { let v = LBL.g(i); LBL.s(i, LBL.g(j)); LBL.s(j, v); }
  let (ka, kb) = (K.g(i), K.g(j)); let v = ka - kb; if v > 4.0 || v < -4.0 { HA.s(ti, 12); HA.s(tj, 12); } T.s(i, b); T.s(j, a); K.s(i, kb); K.s(j, ka);
  for z in [L, VX, VY] { let v = z.g(i); z.s(i, z.g(j)); z.s(j, v); } for z in [C, F, MELT] { let v = z.g(i); z.s(i, z.g(j)); z.s(j, v); } { let v = A.g(i); A.s(i, A.g(j)); A.s(j, v); } if NEWT.g(a) != 0 || NEWT.g(b) != 0 { let v = STIR.g(i); STIR.s(i, STIR.g(j)); STIR.s(j, v); } S.s(j, stamp() as i32); }
#[inline(always)] fn nb(x: i32, y: i32) -> i32 { let d = (R() * 8.0) as usize; let (a, b) = (x + DX[d], y + DY[d]); if a < 0 || b < 0 || a >= W() || b >= H() { -1 } else { b * W() + a } }
fn emptyNb(x: i32, y: i32) -> i32 { for _ in 0..5 { let n = nb(x, y); if n >= 0 && T.g(n) == 0 { return n; } } -1 }
fn canEnter(j: i32, den: f64, s: i32) -> bool { let t = T.g(j); if t == 0 { return den > density(0, K.g(j), 3); } if F.g(j) != 0 { return false; } let u = st(j); if u == 1 && (s == 1 || R() > 0.3) { return false; } density(t, K.g(j), u) < den * 0.98 && (u == 3 || R() < 0.55) }
#[inline(always)] fn passes(j: i32, den: f64) -> bool { let t = T.g(j); if t == 0 { return true; } if F.g(j) != 0 { return false; } let u = st(j); u == 3 || u == 2 && DN.g(t) < den * 0.98 }
#[inline(always)] fn earth(t: i32) -> bool { is(t, vSAND()) || is(t, vSOIL()) }
#[inline(always)] fn damp(j: i32, t: i32) -> bool { T.g(j) == t && L.g(j) >= 1.0 && L.g(j) < 2.5 }
fn clings(i: i32, x: i32, yy: i32, t: i32, gr: i32) -> bool { if !earth(t) { return false; } let (w, h) = (W(), H());
  if is(t, vSOIL()) { let mut deep = 0; for e in [-1, 1] { let a = x + e; if a < 0 || a >= w { continue; } let mut n = 0; let mut y = yy; while n < 12 && y >= 0 && y < h && T.g(y * w + a) == 0 { n += 1; y += gr; } if n > deep { deep = n; } } let thick = L.g(i) < 2.5; return if deep <= if thick { 8 } else { 3 } { true } else { R() > if thick { 0.05 } else { 0.03 * deep as f64 } }; }
  if L.g(i) < 2.5 { let mut deep = 0; for e in [-1, 1] { let a = x + e; if a < 0 || a >= w { continue; } let mut n = 0; let mut y = yy; while n < 16 && y >= 0 && y < h && T.g(y * w + a) == 0 { n += 1; y += gr; } if n > deep { deep = n; } } return deep < 16 || R() < 0.9; }
  if R() < 0.12 { let y = yy - gr; let up = y - gr; if up >= 0 && up < h && T.g(up * w + x) != 0 { let e = if R() < 0.5 { 1 } else { -1 }; for d in [e, -e] { let a = x + d; if a >= 0 && a < w && T.g(y * w + a) == 0 { swap(i, y * w + a); return true; } } } } false }
fn hangs(x: i32, y: i32, t: i32, gr: i32) -> bool { let (w, h) = (W(), H()); let yy = y + gr; if yy < 0 || yy >= h || T.g(yy * w + x) != 0 { return false; }
  for e in [-1, 1] { for n in 1..6 { let a = x + e * n; if a < 0 || a >= w { break; } let j = y * w + a; if !damp(j, t) && F.g(j) == 0 { break; } let z = yy * w + a; let u = T.g(z); if F.g(j) != 0 || u != 0 && F.g(z) != 0 { return true; } if u != 0 && st(z) == 1 { let mut q = z; let mut n = 0; loop { q += w * gr; if q < 0 || q >= w * h { return true; } let v = T.g(q); if v == 0 { break; } n += 1; if F.g(q) != 0 || n > 7 { return true; } } } } } false }
fn sticks(i: i32, x: i32, y: i32, t: i32, k: f64, gr: i32, vx: f64, vy: f64) -> bool { let (w, h) = (W(), H()); let ru = runs(i, t, k); let thick = ru < 0.65; if vx.abs() > 1.5 || vy.abs() > if ru < 0.3 { 4.5 } else if thick { 2.5 } else { 1.0 } { return false; }
  let yy = y + gr; let up = y - gr; if !thick && (up >= 0 && up < h && T.g(up * w + x) == t || yy >= 0 && yy < h && T.g(yy * w + x) == t) { return false; }
  let reach = if !thick { 1 } else if ru < 0.3 { 4 } else { 2 }; let mut best = 99; for (dx, dy) in [(-1, 0), (1, 0), (0, -gr)] { for q in 1..=reach { let (a, b) = (x + dx * q, y + dy * q); if a < 0 || b < 0 || a >= w || b >= h { break; } let j = b * w + a; let u = T.g(j); if u == 0 { break; } if F.g(j) != 0 || st(j) == 1 { if q < best { best = q; } break; } if u != t { break; } } }
  if best == 99 { return false; } VX.s(i, 0.0); VY.s(i, 0.0); let open = yy >= 0 && yy < h && T.g(yy * w + x) == 0;
  if R() < 1.0 - (1.0 - STK.g(t)) * (best * best) as f64 { if thick && open && STK.g(t) < 0.99 { wake(i); } return true; } if open { swap(i, yy * w + x); return true; } thick && yy >= 0 && yy < h && F.g(yy * w + x) == 0 && T.g(yy * w + x) == t }
fn impact(x: i32, y: i32, v: f64, den: f64) { if v.abs() > 1.4 { unsafe { tally(0, x as f64, y as f64, v.abs() * 2f64.min(0.3 + den * 0.2)); } } }
fn hit(c: i32, j: i32, t: i32, s: i32, vx: f64, vy: f64, vert: bool, gr: i32) -> f64 { let v = if vert { vy } else { vx }; let u = T.g(j); let den = if DN.g(t) > 50.0 { 20.0 } else { DN.g(t) }; let flub = is(t, vFLUB()) || is(u, vFLUB()); let w = W();
  if is(u, vVIB()) || is(t, vVIB()) { let k = if is(u, vVIB()) { j } else { c }; L.s(k, 3000f64.min(L.g(k) + den * v * v * 0.5)); return 0.0; }
  let e = if flub { 1.06 } else if s == 2 { 0.05 } else { BNC.g(t) };
  if vert && (v > 1.1 || v < -1.1) { unsafe { tally(if s == 2 { 1 } else if METAL.g(t) != 0 { 2 } else { 3 }, (c % w) as f64, (c / w) as f64, v.abs()); } }
  if F.g(j) == 2 { unsafe { knock(j, v, den, vert as i32); } return -v * e; } if F.g(j) != 0 { return -v * e; }
  let V = if vert { VY } else { VX }; let rel = v - V.g(j); if rel * v <= 0.0 { return v; }
  if WET.g(j) != 0 { if vert && v * gr as f64 > 0.0 { impact(j % w, j / w, v, den); } if s == 2 { return v; } V.s(j, clampV(V.g(j) + rel * 6f64.min(den / DN.g(u)))); return if flub { -v } else { 0.0 }; }
  if rel.abs() < 0.35 { return if flub { -v } else { V.g(j) }; }
  if vert && s == 1 && v.abs() > 1.6 && den > 1.4 * DN.g(u) && F.g(j) == 0 && T.g(j) > 0 && st(j) == 1 && HARD.g(u) == 0 { VX.add(j, (R() - 0.5) * v.abs() * 1.3); VY.s(j, -v * R() * 0.45); return -v * e * 0.5; }
  let md = if DN.g(u) > 50.0 { 20.0 } else { DN.g(u) }; let f = rel * (1.0 + e) / (den + md); V.add(j, f * den * 0.92); v - f * md }
fn drift(i: i32, x: i32, y: i32, u: f64, w: f64) -> bool { let dx = (u + R()).floor() as i32; let dy = (w + R()).floor() as i32; let n = dx.abs().max(dy.abs()); if n == 0 { return false; } let (ww, h) = (W(), H()); let mut to = -1; let nf = n as f64;
  for q in 1..=n { let p = x + round((dx * q) as f64 / nf); let r = y + round((dy * q) as f64 / nf); if p < 0 || r < 0 || p >= ww || r >= h { if vsky() != 0.0 || beyond(p, r) { T.s(i, 0); K.s(i, AMB.g(y)); return true; } break; }
    let j = r * ww + p; let t = T.g(j); if t == 0 { to = j; } else if F.g(j) != 0 || PH.g(t) != 3 && st(j) != 3 { break; } } if to >= 0 { swap(i, to); } true }
static mut AHEAD: i32 = 0;
#[inline(always)] fn drop3() -> i32 { (R() * 3.0) as i32 - 1 }
#[no_mangle] pub extern "C" fn mv(i: i32, x: i32, y: i32, t: i32, k: f64, s: i32) { if F.g(i) != 0 { return; } let (w, h) = (W(), H()); let gf = grav(); let gr = gf as i32; let pc = (y >> 2) * PW() + (x >> 2); let hf = h as f64; let flowing = vflowing() != 0.0; let magnetic = vmagnetic() != 0.0;
  if s == 3 { let (mut u, mut v) = (AU.g(pc), AV.g(pc)); let wd = wind();
    if flowing && FXN.g(pc).abs() + FYN.g(pc).abs() > 0.22 { let d = 1.1; if is(t, vSMOK()) { u *= 0.15; v *= 0.15; } let a = u * 1.5 + FXN.g(pc) + (R() - 0.5) * d + if BLK.g(pc) != 0 { 0.0 } else { wd * (1.4 - y as f64 / hf) }; let b = v * 1.5 + FYN.g(pc) + (R() - 0.5) * d; if drift(i, x, y, a, b) { return; } }
    if wd != 0.0 && BLK.g(pc) == 0 { u += wd * (1.4 - y as f64 / hf); if u.abs() + v.abs() <= 0.25 && R() < u.abs() { let mut a = x + sgn(u) as i32; if a < 0 { a = w - 1; } else if a >= w { a = 0; } let j = y * w + a; if T.g(j) == 0 { swap(i, j); return; } } }
    if magnetic && is(t, vPLAS()) { u += GXM.g(pc) * 3.0; v += GYM.g(pc) * 3.0; } let m = u.abs() + v.abs();
    if m > 0.25 && R() < m { let n = 4.min(1 + (m * 1.5) as i32); let (mut c, mut a, mut b) = (i, x, y); for _ in 0..n { let p = a + if R() * m < u.abs() { sgn(u) as i32 } else { 0 }; let r = b + if R() * m < v.abs() { sgn(v) as i32 } else { 0 }; let j = r * w + p; if p < 0 || r < 0 || p >= w || r >= h || T.g(j) != 0 { break; } if j != c { swap(c, j); c = j; a = p; b = r; } } return; }
    if pulling() { let (gx, gy) = field(x, y); let m = (gx * gx + gy * gy).sqrt(); if m > 1e-6 { let d = density(t, k, 3); let a = if AIRM() != 0.0 { density(0, AMB.g(y), 3) } else { 0.0 }; let q = 1.0 - a / d; if R() < 0.55f64.min(m * MS.g(t) / k * (if is(t, vPLAS()) { 1200.0 } else { 6.0 }) * q.abs()) { let (u, v) = way(gx, gy); let f = if q < 0.0 { -1 } else { 1 }; let (p, r) = (x + u * f, y + v * f); if p < 0 || r < 0 || p >= w || r >= h { return; } let j = r * w + p; let o = T.g(j); if o == 0 { swap(i, j); } else if F.g(j) == 0 && FIX.g(o) == 0 { let us = st(j); if us == 3 && o != t && R() < 0.5 || us == 2 && f < 0 && R() < 0.7 { swap(i, j); } } return; } } }
    let mut g = 0; if gr != 0 && R() < 0.55 { let d = density(t, k, 3); let a = if AIRM() != 0.0 { density(0, AMB.g(y), 3) } else { 0.0 }; g = if d < a * 0.93 { -gr } else if d > a * 1.07 { gr } else { 0 }; }
    let (mut nx, mut ny) = (x, y); if g != 0 { ny += g; nx += drop3(); } else { nx += drop3(); ny += drop3(); }
    if ny < 0 && ajar(1) { T.s(i, 0); K.s(i, envK()); return; } if nx < 0 || ny < 0 || nx >= w || ny >= h { return; } let j = ny * w + nx; let o = T.g(j);
    if o == 0 { swap(i, j); } else if F.g(j) == 0 && FIX.g(o) == 0 { let us = st(j); if if us == 3 { o != t && R() < 0.5 } else { us == 2 && g == -gr && R() < 0.7 } { swap(i, j); } } return; }
  let den = DN.g(t); let light = is(t, vUNOB()); let push = 0.5f64.min(0.09 / (0.15 + den)); let mut vx = VX.g(i) + AU.g(pc) * push; let mut vy = VY.g(i) + AV.g(pc) * push + if light { -gf * G * 0.15 } else { gf * G };
  let tug = pulling(); let (mut gx, mut gy) = (0.0, 0.0); if tug { let q = felt(i, x, y); gx = q.0; gy = q.1; if light { gx *= -0.15; gy *= -0.15; } vx += gx; vy += gy; }
  if flowing && (FXN.g(pc) != 0.0 || FYN.g(pc) != 0.0) { let c = 0.3 / (1.0 + den); let (u, v) = (FXN.g(pc), FYN.g(pc)); if u.abs() + v.abs() > 0.4 { if u * (u - vx) > 0.0 { vx += (u - vx) * c; } if v * (v - vy) > 0.0 { vy += (v - vy) * c; } } }
  if magnetic && FERROT.g(t) != 0.0 && k < CURIET.g(t) { vx += GXM.g(pc) * FERROT.g(t); vy += GYM.g(pc) * FERROT.g(t); }
  let thin = if AIRM() != 0.0 { if den < 0.4 { 0.06 } else { 0.004 } } else { 0.0 }; vx = clampV(vx * (1.0 - thin)); vy = clampV(vy * (1.0 - thin));
  if gr != 0 && L.g(i) >= 1.0 && L.g(i) < 2.5 && earth(t) && vx.abs() < 0.3 && VY.g(i).abs() < 0.1 && hangs(x, y, t, gr) { VX.s(i, 0.0); VY.s(i, 0.0); return; }
  if s == 2 && WET.g(i) != 0 { let yy = y + gr; if gr != 0 && yy >= 0 && yy < h { let e = if R() < 0.5 { 1 } else { -1 }; for d in [0, e, -e] { let a = x + d; if a < 0 || a >= w { continue; } let j = yy * w + a; let u = T.g(j); if u != 0 && u != t && canEnter(j, den, s) { swap(i, j); return; } } } else if tug && gx.abs() + gy.abs() > 0.0004 { let (a, b) = way(gx, gy); let (p, r) = (x + a, y + b); if p >= 0 && r >= 0 && p < w && r < h { let j = r * w + p; let u = T.g(j); if u != 0 && u != t && canEnter(j, den, s) { swap(i, j); } } } return; }
  if gr != 0 && s == 2 && STK.g(t) > 0.0 && sticks(i, x, y, t, k, gr, vx, vy) { return; }
  if gr != 0 && !light && vx.abs() < 0.6 && vy * gf < 1.0 && vy * gf >= 0.0 { let yy = y + gr; let floor = yy < 0 || yy >= h; let j = yy * w + x;
    if floor || T.g(j) != 0 && !canEnter(j, den, s) {
      if is(t, vFLUB()) && VY.g(i) * gf > 0.5 { VY.s(i, -VY.g(i)); return; } VX.s(i, vx * if s == 2 { 0.9 } else { 0.4 }); VY.s(i, 0.0);
      if s == 2 && !floor && F.g(j) == 0 && WET.g(j) == 0 && (VY.g(j) * gf > 0.12 || y + 2 * gr >= 0 && y + 2 * gr < h && T.g(j + w * gr) == 0) && st(j) == 2 { VY.s(i, VY.g(j)); VX.s(i, vx); return; }
      if L.g(i) >= 1.0 && clings(i, x, yy, t, gr) { return; }
      if s == 2 && VTH.g(t) > 0.0 && R() > runs(i, t, k) { return; }
      if !floor { let u = T.g(j); if F.g(j) == 0 && st(j) == 2 && s == 2 && u != t && DN.g(u) < den { return; }
        let d = if R() < 0.5 { 1 } else { -1 }; for e in [d, -d] { let a = x + e; if a >= 0 && a < w && canEnter(yy * w + a, den, s) && (F.g(y * w + a) == 0 || F.g(j) == 0) { VX.s(i, e as f64 * 0.3); VY.s(i, gf * 0.5); swap(i, yy * w + a); return; } } }
      if s == 2 { let ru = runs(i, t, k); let d = if R() < 0.5 { 1 } else { -1 }; let mut c = i; let n = if ru > 0.7 { 4 } else { 1 }; if ru <= 0.7 && R() > if VTH.g(t) > 0.0 { ru * 0.8 } else { 0.2 + ru * 0.35 } { return; }
        for q in 1..=n { let a = x + d * q; if a < 0 || a >= w { break; } let m = y * w + a; if T.g(m) != 0 && (T.g(m) == t || !canEnter(m, den, s)) { break; } swap(c, m); c = m; } } return; } }
  if tug { if gr == 0 && gx.abs() + gy.abs() > 0.0004 && vx * vx + vy * vy < 1.0 && vx * gx + vy * gy >= 0.0 { let (a, b) = way(gx, gy); let (p, r) = (x + a, y + b); let out = p < 0 || r < 0 || p >= w || r >= h;
      if out || T.g(r * w + p) != 0 && !canEnter(r * w + p, den, s) && (F.g(r * w + p) != 0 || VX.g(r * w + p) * gx + VY.g(r * w + p) * gy <= (gx * gx + gy * gy) * 0.5) { VX.s(i, 0.0); VY.s(i, 0.0); let e = if R() < 0.5 { 1 } else { -1 }; let gm = (gx * gx + gy * gy).sqrt();
        for z in [e, -e] { let (u, v) = if a != 0 && b != 0 { if z > 0 { (a, 0) } else { (0, b) } } else if a != 0 { (a, z) } else { (z, b) }; let l = if u != 0 && v != 0 { 1.4142135623730951 } else { 1.0 }; if (u as f64 * gx + v as f64 * gy) / l < 0.35 * gm { continue; } let (p, r) = (x + u, y + v); if p < 0 || r < 0 || p >= w || r >= h || !canEnter(r * w + p, den, s) || u != 0 && v != 0 && F.g(y * w + p) != 0 && F.g(r * w + x) != 0 { continue; } VX.s(i, u as f64 * 0.3); VY.s(i, v as f64 * 0.3); wake(i); swap(i, r * w + p); return; } slump(i, x, y, gm); return; } }
    if vx.abs() + vy.abs() > 0.004 { wake(i); } S.s(i, stamp() as i32); }
  let ji = jit(); let ix = (vx + sgn(vx) * ji) as i32; let iy = (vy + sgn(vy) * ji) as i32; let n = ix.abs().max(iy.abs()); VX.s(i, vx); VY.s(i, vy); if n == 0 { return; } let (mut c, mut a, mut b) = (i, x, y); let nf = n as f64;
  for q in 1..=n { let p = x + round((ix * q) as f64 / nf); let r = y + round((iy * q) as f64 / nf); if r < 0 && ajar(1) { T.s(c, 0); K.s(c, envK()); return; }
    if p < 0 || p >= w { vx *= -(if is(t, vFLUB()) { 1.02 } else { 0.3 }); break; } if r < 0 || r >= h { vy = if is(t, vFLUB()) { clampV(-vy * 1.06) } else if s == 2 { 0.0 } else { -vy * BNC.g(t) }; vx = (vx + (R() - 0.5) * vy.abs()) * 0.8; break; }
    let j = r * w + p; if tug && s == 1 && T.g(j) != 0 && F.g(j) == 0 && S.g(j) as f64 != stamp() && unsafe { AHEAD } < 400 && st(j) == 1 { unsafe { AHEAD += 1; } S.s(j, stamp() as i32); mv(j, p, r, T.g(j), K.g(j), 1); unsafe { AHEAD -= 1; } } /* the one in front goes first */
    if !passes(j, den) { let (jv, jh) = (r * w + a, b * w + p); let vb = r != b && !passes(jv, den); let hb = p != a && !passes(jh, den);
      if vb || !hb { let o = vy; let z = if vb { jv } else { j }; vy = clampV(hit(c, z, t, s, vx, vy, true, gr)); if o.abs() > 1.0 && F.g(z) == 0 && s != 2 && !(L.g(c) >= 1.0 && L.g(c) < 2.5 && earth(t)) { vx += (R() - 0.5) * o.abs() * 0.5; } vx *= if s == 2 { 0.95 } else { 0.8 }; }
      if hb { vx = clampV(hit(c, jh, t, s, vx, vy, false, gr)); } if vb && !hb && p != a && T.g(jh) == 0 { swap(c, jh); c = jh; } break; }
    let u = T.g(j); let wet = u != 0 && st(j) == 2; if wet { let up = c - w * gr; let side = a > 0 && liquid(c - 1) || a < w - 1 && liquid(c + 1) || liquid(if up < 0 || up >= w * h { c } else { up });
      if !side && vy.abs() > 0.6 { impact(p, r, vy, den); } let f = 1.0 - 0.05f64.max(0.25 / (0.5 + den / 3.0)); vx *= f; vy = vy * f - gf * G * DN.g(u) / den / nf; if tug { vx -= gx * DN.g(u) / den / nf; vy -= gy * DN.g(u) / den / nf; } if WET.g(j) != 0 { let q = (1.0 - f) / f * 6f64.min(den / DN.g(u)); VX.s(j, clampV(VX.g(j) + vx * q)); VY.s(j, clampV(VY.g(j) + vy * q)); } else { VX.add(j, vx * 0.05); } }
    swap(c, j); c = j; a = p; b = r; if wet && q as f64 >= 2.0 + vy.abs() * 0.5 { break; } }
  if vx.abs() < 0.02 { vx = 0.0; } VX.s(c, vx); VY.s(c, vy); }

// how hard a passing pressure wave bends the wall this grain is part of
#[inline(always)] fn holdOf(t: i32) -> f64 { if is(t, vGLASS()) { 2.4 } else { 1.5f64.max(STR1.g(t) / 170.0) } }
fn near4(z: F32, x: i32, y: i32, mut m: f64) -> f64 { let (a, b, pw, ph) = (x >> 2, y >> 2, PW(), PH2()); for d in 0..4 { let (p, q) = (a + DX[d], b + DY[d]); if p >= 0 && q >= 0 && p < pw && q < ph { m = m.max(z.g(q * pw + p).abs()); } } m }
fn face(x: i32, y: i32, d: usize, n0: &mut i32) -> Option<f64> { let (w, h) = (W(), H()); let (mut n, mut a, mut b) = (0, x, y); while n < 14 { a += DX[d]; b += DY[d]; if a < 0 || b < 0 || a >= w || b >= h { return None; } if F.g(b * w + a) == 0 { break; } n += 1; } if n >= 14 { return None; } *n0 += n;
  for _ in 0..6 { if a < 0 || b < 0 || a >= w || b >= h { return None; } let c = CI.g(b * w + a); if BLK.g(c) == 0 { return Some(AP.g(c)); } if F.g(b * w + a) != 0 { return None; } a += DX[d]; b += DY[d]; } None }
fn slam(x: i32, y: i32, t: i32) -> f64 { let hold = holdOf(t); let mut worst = 0.0; for d in [0, 2] { let mut n = 1; let p = match face(x, y, d, &mut n) { Some(v) => v, None => continue }; let q = match face(x, y, d + 1, &mut n) { Some(v) => v, None => continue }; let r = (p - q).abs() / (hold * 0.3f64.max(unsafe { pow(n as f64 / 4.0, 1.5) })); if r > worst { worst = r; } }
  if worst < 1.0 { 0.0 } else if is(t, vGLASS()) { 1.0 } else { 0.8f64.min(0.05 + (worst - 1.0) * 0.15) } }

// what sand, soil and fire do of themselves; true if there is nothing left to do for this grain
#[inline(always)] unsafe fn spec(i: i32, x: i32, y: i32, t: i32, s: i32, lz: f64) -> bool { let va = vVAPR() as i32; let water = vWATER() as i32; let wet = |n: i32| stateOf(water, K.g(n), n) == 2;
  if is(t, vSAND()) { if s == 2 { T.s(i, vGLASS() as i32); L.s(i, 0.0); return false; } if K.g(i) > 380.0 { if L.g(i) > 0.0 && R() < 0.1 { L.s(i, 0f64.max(L.g(i) - 1.0)); let n = emptyNb(x, y); if n >= 0 && R() < 1.0 / 6.0 { put(n, va, K.g(i)); } } return false; }
    let n = nb(x, y); if n < 0 { return false; } let u = T.g(n); if u == water { if L.g(i) <= 1.0 && R() < 0.05 * lz && wet(n) { put(n, 0, K.g(n)); L.add(i, 6.0); } } else if u == t { if L.g(i) > L.g(n) + 1.0 && R() < 0.3 * lz { L.add(i, -1.0); L.add(n, 1.0); } } else if u == 0 && L.g(i) > 0.0 && R() < 0.0004 * lz { L.add(i, -1.0); if R() < 1.0 / 6.0 { put(n, va, K.g(i)); } }
    if F.g(i) != 0 && L.g(i) >= 2.0 && R() < 0.02 * lz { F.s(i, 0); } return false; }
  if is(t, vSOIL()) { if K.g(i) > 420.0 { if L.g(i) > 0.0 { let n = emptyNb(x, y); if n >= 0 { L.add(i, -1.0); put(n, va, K.g(i)); } } return false; }
    let n = nb(x, y); if n < 0 { return false; } let u = T.g(n); if u == water && L.g(i) < 3.0 && wet(n) && R() < 0.05 * lz { put(n, 0, K.g(n)); L.add(i, 1.0); } else if u == t && L.g(i) > L.g(n) + (if L.g(i) > 2.0 { 0.0 } else { 1.0 }) && R() < 0.25 * lz { L.add(i, -1.0); L.add(n, 1.0); } else if u == 0 && L.g(i) > 0.0 && R() < 0.0002 * lz { L.add(i, -1.0); put(n, va, K.g(i)); }
    if F.g(i) != 0 && L.g(i) >= 2.0 && R() < 0.02 * lz { F.s(i, 0); } return false; }
  if is(t, vFIRE()) { let l = L.g(i) - 1.0; L.s(i, l); if l <= 0.0 { let a = A.g(i); if (is(a, vWOOD()) || is(a, vOIL()) || is(a, vPLANT()) || a == 6 || a == 16 || is(a, vFUEL())) && R() < 0.4 && AIRM() != 0.0 { put(i, vSMOK() as i32, K.g(i).min(650.0)); L.s(i, 120.0 + R() * 260.0); } else { T.s(i, 0); } return true; }
    let w = W(); let a = x + (R() * 7.0) as i32 - 3; let b = y + (R() * 7.0) as i32 - 3; if a >= 0 && b >= 0 && a < w && b < H() { let j = b * w + a; let q = T.g(j); let ig = IG.g(q); if ig != 0.0 && METAL.g(q) == 0 && K.g(j) < ig && K.g(i) > ig && st(j) == 3 && T.g((y + b >> 1) * w + (x + a >> 1)) == 0 { let z = if q == vFVAP() as i32 { A.g(j) } else { q }; let c = CI.g(j); let (mut u, mut v) = (AU.g(c) * 1.5, AV.g(c) * 1.5); if vflowing() != 0.0 { u += FXN.g(c); v += FYN.g(c); } let far = ((a - x) * (a - x) + (b - y) * (b - y)) as f64; let o = (far.sqrt() / (SLM.g(z) * 0.984 + 0.35 * (u.abs() + v.abs())) + 0.5).floor().max(1.0); if L.g(j) <= 0.0 || L.g(j) > o { L.s(j, o); } wake(j); } }
    let n = nb(x, y); if n >= 0 { let q = T.g(n); if q != 0 && q != t { if CO.g(q) > 0.0 && K.g(n) < K.g(i) { K.add(n, (K.g(i) - K.g(n)) * 0.12 * 1.6f64.min(2.4 / capAt(q, K.g(n), CI.g(n)))); } let fc = |z: i32| TINF.g(z) != 0; let u = if q > vNZ() as i32 && fc(A.g(n)) { A.g(n) } else { q }; if fc(u) { A.s(i, u); } } } }
  false }
// OWN: materials with habits of their own are still looked after by the page
#[inline(always)] fn update(i: i32, x: i32, y: i32, lz: f64) { let t = T.g(i); let k = K.g(i); unsafe { if OWN.g(t) != 0 { own(i, x, y, lz); return; } let s = stateOf(t, k, i); let water = is(t, vWATER());
  if k > IG.g(t) && IG.g(t) != 0.0 || s == 3 && L.g(i) > 0.0 && IG.g(t) > 0.0 || s == 2 && is(t, vOIL()) && k > 300.0 || s == 3 && k > 9200.0 && !is(t, vFIRE()) || MELT.g(i) != 0 && s == 1 && F.g(i) == 0 && k < ML.g(t) * if water { 0.997 } else { 0.9 } || is(t, vCARBON()) && k > 1470.0 { own(i, x, y, lz); return; }
  let tile = CT.g(CI.g(i)); if BUSY.g(t) != 0 { AW.s(tile, 30); } if s == 2 { LQ.s(tile, 1); MELT.s(i, 1); } else if MELT.g(i) != 0 && (s == 3 || F.g(i) != 0) { MELT.s(i, 0); }
  if s != 1 && FIX.g(t) == 0 { F.s(i, 0); } else if F.g(i) != 0 && AIRM() != 0.0 && FIX.g(t) == 0 && HARD.g(t) == 0 && R() < 0.2 && (peak() > 0.6 && near4(AP, x, y, 0.0) > holdOf(t) * 0.3 && R() < slam(x, y, t) || regions() != 0.0 && near4(RP, x, y, RP.g((y >> 2) * PW() + (x >> 2)).abs()) > STR1.g(t) / 70.0) { F.s(i, 0); VX.s(i, (R() - 0.5) * 4.0); VY.s(i, (R() - 0.5) * 4.0); snap(t, x, y); }
  if L.g(i) > 0.0 && NOBLE.g(t) != 0 { L.s(i, L.g(i) - 1.0); }
  if water { let a = atm(); let airy = a > 0.05 && a < 20.0; let w = W(); let holds = |k: f64| 2.2 * exp((k - 293.0) / 14.4); let va = vVAPR() as i32;
    if s == 3 { if RP.g(CI.g(i)) < 0.5 && airy && R() < 0.12 && emptyNb(x, y) >= 0 { T.s(i, va); L.s(i, 0.0); return; } }
    else if s == 2 && y > 0 && T.g(i - w) == 0 && R() < 0.0035 * lz && airy && (RP.g(CI.g(i - w)) < 1.0 || K.g(i) < 330.0) { let hu = HU.g(CI.g(i - w)) as f64; let h = holds(K.g(i)); if hu < h && R() < (1.0 - hu / h) * 4f64.min(0.35 * exp((K.g(i) - 293.0) / 22.0)) { let l = L.g(i); if l > 0.0 && y < H() - 1 && is(T.g(i + w), vWATER()) { L.add(i + w, l); } put(i, va, K.g(i)); swap(i, i - w); return; } } }
  else if spec(i, x, y, t, s, lz) || T.g(i) != t { return; }
  let n = nb(x, y); if n >= 0 { let u = T.g(n); if u != 0 { let p = RXP.g(t << 9 | u); if p >= 0.0 && !(R() > p * lz) && react(i, n, lz) != 0 { return; } } } mv(i, x, y, t, K.g(i), s); } }
#[no_mangle] pub extern "C" fn sweep() { let (w, h, tw) = (W(), H(), TW()); let up = grav() > 0.0 || grav() == 0.0 && tick() as i64 & 1 == 1; let right = dir() > 0.0; let sm = stamp() as i32;
  for q in 0..h { let y = if up { h - 1 - q } else { q }; let row = (y >> 4) * tw; for u in 0..tw { let a = if right { u } else { tw - 1 - u }; let r = RUN.g(row + a); if r == 0 { continue; } let lz = if r == 2 { 8.0 } else { 1.0 }; let x0 = a << 4; let x1 = w.min(x0 + 16);
    if right { for x in x0..x1 { let i = y * w + x; if T.g(i) != 0 && S.g(i) != sm { update(i, x, y, lz); } } } else { for x in (x0..x1).rev() { let i = y * w + x; if T.g(i) != 0 && S.g(i) != sm { update(i, x, y, lz); } } } } } }
