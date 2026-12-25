// waves on open pools, and the pressure that drives water through holes and levels connected tanks
use crate::*;
const LM: i32 = 4;
#[no_mangle] pub extern "C" fn waves() { let (w, h) = (W(), H()); let gf = grav(); WET.fill(w * h, 0); if gf == 0.0 { setv(43, 0.0); IMP.fill(w, 0.0); return; } let n = w * LM; let had = runson() != 0.0; let up = gf > 0.0; let tw = TW();
  for a in 0..n { OT.s(a, RT.g(a)); OB.s(a, RB.g(a)); OV.s(a, RV.g(a)); OA.s(a, RA.g(a)); RT.s(a, -1); RB.s(a, 0); RTO.s(a, -1); RFR.s(a, -1); RDP.s(a, 0.0); RV.s(a, 0.0); RA.s(a, 0.0); RDM.s(a, 0.0); }
  let Y = |y: i32| if up { y } else { h - 1 - y }; let solid = |j: i32| T.g(j) > 0 && (F.g(j) > 0 || st(j) == 1);
  for x in 0..w { let (mut l, mut top, mut dep, mut gap, mut last, mut prev) = (0, -1, 0, 0, 0, false);
    macro_rules! close { () => { if top >= 0 && dep >= 2 { let q = x * LM + l; RT.s(q, top); RB.s(q, last); RDP.s(q, dep as f64); let i0 = Y(top) * w + x; let t = T.g(i0); let ru = runny(t, K.g(i0)); RDM.s(q, if ru < 0.3 { 0.85 } else if ru < 0.75 { 0.985 } else if METAL.g(t) != 0 { 0.993 } else { 0.9985 });
        for y in top..=last { let i = Y(y) * w + x; if liquid(i) { WET.s(i, 1); } } if had { for z in x * LM..x * LM + LM { if OT.g(z) >= 0 && OT.g(z) - 6 <= last && OB.g(z) >= top - 6 { RV.s(q, OV.g(z)); RA.s(q, OA.g(z)); break; } } } l += 1; } top = -1; dep = 0; gap = 0; } }
    let mut y = 0; while y < h && l < LM { let i = Y(y) * w + x; let t = T.g(i);
      if LQ.g((Y(y) >> 4) * tw + (x >> 4)) == 0 { close!(); let g = Y(y); y += if up { 15 - (g & 15) } else { g & 15 }; if y >= h - 1 { break; } prev = solid(Y(y) * w + x); y += 1; continue; }
      if t != 0 && F.g(i) == 0 { let s = stateOf(t, K.g(i), i); if s == 2 { if top < 0 { if prev { last = y; y += 1; continue; } top = y; } dep += 1; last = y; gap = 0; y += 1; continue; } if s == 1 { if top < 0 { prev = true; } y += 1; continue; } }
      if F.g(i) != 0 { close!(); prev = true; y += 1; continue; } if top >= 0 { if dep <= 2 { close!(); } else { gap += 1; if gap > 2 { close!(); } } } prev = false; y += 1; }
    close!(); let _ = (top, dep, gap, l); }
  for x in 0..w - 1 { for a in x * LM..x * LM + LM { if RT.g(a) < 0 { continue; } for b in (x + 1) * LM..(x + 1) * LM + LM { if RT.g(b) >= 0 && RFR.g(b) < 0 && RT.g(a) <= RB.g(b) && RT.g(b) <= RB.g(a) { RTO.s(a, b); RFR.s(b, a); break; } }
    if RTO.g(a) < 0 && (F.g(Y(RT.g(a)) * w + x + 1) == 2 || F.g(Y((h - 1).min(RT.g(a) + 2)) * w + x + 1) == 2) { let deep = Y(RB.g(a)) * w; for z in x + 1..w.min(x + 90) { if !liquid(deep + z) { break; } let b = z * LM; if RT.g(b) >= 0 && RFR.g(b) < 0 && RT.g(b) <= RB.g(a) && F.g(Y(RT.g(b)) * w + z) != 2 { RTO.s(a, b); RFR.s(b, a); break; } } } } }
  for a in 0..n { if RT.g(a) < 0 { continue; } let b = RTO.g(a); if b < 0 { RV.s(a, 0.0); RA.s(a, 0.0); continue; } let x = a / LM; let d = 4f64.max(RDP.g(a).min(RDP.g(b))); let mut k = (IMP.g(x).abs() - IMP.g(b / LM).abs()) / d * 1.2; let p = Y(RT.g(a)); let c = ((p - 1).max(0) >> 2) * PW(); k += (AP.g(c + (x >> 2)) - AP.g(c + (x + 1 >> 2))) * 0.012; RV.s(a, (-0.5f64).max(0.5f64.min(RV.g(a) + k))); }
  IMP.fill(w, 0.0);
  for a in 0..n { let (l, e) = (RFR.g(a), RTO.g(a)); if RT.g(a) < 0 || e < 0 { RSM.s(a, 0.0); continue; } let o = RV.g(a); let lv = if l >= 0 { RV.g(l) } else { 0.0 }; let rv = if RTO.g(e) >= 0 { RV.g(e) } else { 0.0 }; RSM.s(a, o + (lv + rv - 2.0 * o) * 0.16); } for a in 0..n { RV.s(a, RSM.g(a)); }
  for _ in 0..2 { for a in 0..n { if RT.g(a) >= 0 { RHH.s(a, -RT.g(a) as f64 + (if RFR.g(a) >= 0 { RA.g(RFR.g(a)) } else { 0.0 }) - if RTO.g(a) >= 0 { RA.g(a) } else { 0.0 }); } }
    for a in 0..n { let b = RTO.g(a); if b < 0 || RT.g(a) < 0 { continue; } let d = 26f64.min(RDP.g(a)).min(RDP.g(b)); RV.s(a, (RV.g(a) + (RHH.g(a) - RHH.g(b)) * 0.02) * RDM.g(a).min(RDM.g(b))); let q = RV.g(a) * d; RA.add(a, if q > 3.0 { 3.0 } else if q < -3.0 { -3.0 } else { q }); } }
  let err = |q: i32| (if RTO.g(q) >= 0 { RA.g(q) } else { 0.0 }) - if RFR.g(q) >= 0 { RA.g(RFR.g(q)) } else { 0.0 }; let tk = tick() as i64;
  for z in 0..n * 2 { let m = z % n; let a = if (tk + (z / n) as i64) & 1 == 1 { m } else { n - 1 - m }; let b = RTO.g(a); if b < 0 || RT.g(a) < 0 { continue; }
    for _ in 0..6 { let e = err(a) - err(b); let ac = RA.g(a); let go = if ac > 1.2 || e > 1.02 && ac > -0.2 { 1 } else if ac < -1.2 || e < -1.02 && ac < 0.2 { -1 } else { 0 }; if go == 0 { break; }
      let (f, g) = if go > 0 { (a, b) } else { (b, a) }; let s = Y(RT.g(f)) * w + f / LM; let ty = RT.g(g) - 1; let d = Y(ty) * w + g / LM;
      if ty < 0 || RT.g(f) >= RB.g(f) || !liquid(s) || F.g(d) != 0 || T.g(d) != 0 && st(d) != 3 { RA.s(a, RA.g(a) * 0.5); RV.s(a, RV.g(a) * 0.5); break; }
      swap(s, d); WET.s(s, 0); WET.s(d, 1); VX.s(d, 0.0); VY.s(d, 0.0); RT.s(f, RT.g(f) + 1); RT.s(g, RT.g(g) - 1); RDP.add(f, -1.0); RDP.add(g, 1.0); RA.add(a, -go as f64); } }
  setv(43, 1.0); }

fn root(u: I32, mut a: i32) -> i32 { while u.g(a) != a { u.s(a, u.g(u.g(a))); a = u.g(a); } a }
fn join(u: I32, a: i32, b: i32) { let (a, b) = (root(u, a), root(u, b)); if a != b { u.s(a.max(b), a.min(b)); } }
#[inline(always)] fn open(j: i32) -> bool { T.g(j) == 0 || F.g(j) == 0 && PH.g(T.g(j)) == 3 }
fn send(i: i32, j: i32, vx: f64, vy: f64) { swap(i, j); WET.s(i, 0); WET.s(j, 0); VX.s(j, vx); VY.s(j, vy); S.s(j, stamp() as i32); }
#[no_mangle] pub extern "C" fn press() { let gf = grav(); if gf == 0.0 { return; } let (w, h) = (W(), H()); let up = gf > 0.0; let tw = TW(); let Y = |y: i32| if up { y } else { h - 1 - y }; let dn = if up { w } else { -w }; let mut n = 0;
  for x in 0..w { COLQ.s(x, n); let (mut on, mut was) = (false, 0.0); let mut y = 0; while y < h { let i = Y(y) * w + x;
      if LQ.g((Y(y) >> 4) * tw + (x >> 4)) == 0 { if on { Q1.s(n, y - 1); n += 1; on = false; } let g = Y(y); y += if up { 15 - (g & 15) } else { g & 15 }; y += 1; continue; }
      let t = T.g(i); let wet = t != 0 && F.g(i) == 0 && VY.g(i) * gf < 1.2 && stateOf(t, K.g(i), i) == 2;
      if on && (!wet || (DN.g(t) - was).abs() > 0.25) { Q1.s(n, y - 1); QS.s(n, (T.g(i) != 0 && !open(i)) as i32); n += 1; on = false; }
      if wet && !on { on = true; was = DN.g(t); QX.s(n, x); Q0.s(n, y); Q1.s(n, h - 1); QS.s(n, 1); QB.s(n, n); QP.s(n, n); let u = if y > 0 { i - dn } else { -1 }; QF.s(n, if u < 0 { 0 } else if open(u) { 1 } else if F.g(u) == 0 && st(u) == 2 { 2 } else { 0 }); } y += 1; } if on { n += 1; } }
  COLQ.s(w, n); if n == 0 { return; } let id = |a: i32| Y(Q0.g(a)) * w + QX.g(a); let mut nl = 0;
  for x in 0..w - 1 { let (mut a, mut b) = (COLQ.g(x), COLQ.g(x + 1)); let (ea, eb) = (COLQ.g(x + 1), COLQ.g(if x + 2 > w { w } else { x + 2 })); while a < ea && b < eb { let lo = Q0.g(a).max(Q0.g(b)); let hi = Q1.g(a).min(Q1.g(b));
      if lo <= hi && (DN.g(T.g(id(a))) - DN.g(T.g(id(b)))).abs() < 0.25 { join(QB, a, b); if QF.g(a) == 1 && QF.g(b) == 1 { join(QP, a, b); } else { LINKS.s(nl, a); LINKS.s(nl + 1, b); LINKS.s(nl + 2, hi - lo + 1); nl += 3; } } if Q1.g(a) < Q1.g(b) { a += 1; } else { b += 1; } } }
  // bodies, kept under the number of their first run; BFREE holds their open runs one body after another, BFOFF where each begins
  for a in 0..n { BN.s(a, 0); BREST.s(a, 0); BTOP.s(a, 1000000000); BLV.s(a, -1); BAT.s(a, 0); BAW.s(a, 0); BLEFT.s(a, 0); }
  for a in 0..n { let r = root(QB, a); BN.s(r, BN.g(r) + 1); BREST.s(r, BREST.g(r) + QS.g(a)); if QF.g(a) != 0 { BLEFT.s(r, BLEFT.g(r) + 1); if Q0.g(a) < BTOP.g(r) { BTOP.s(r, Q0.g(a)); } } if BAW.g(r) == 0 && (RUN.g(CT.g(CI.g(id(a)))) == 1 || RUN.g(CT.g(CI.g(Y(Q1.g(a)) * w + QX.g(a)))) == 1) { BAW.s(r, 1); } }
  let mut o = 0; for a in 0..n { BFOFF.s(a, o); o += BLEFT.g(a); BLEFT.s(a, 0); } BFOFF.s(n, o); for a in 0..n { if QF.g(a) != 0 { let r = root(QB, a); BFREE.s(BFOFF.g(r) + BLEFT.g(r), a); BLEFT.s(r, BLEFT.g(r) + 1); } }
  let take = |q: i32, below: i32| -> i32 { let (o, len) = (BFOFF.g(q), BFOFF.g(q + 1) - BFOFF.g(q)); if len == 0 { return -1; } if BLV.g(q) < 0 { BLV.s(q, BTOP.g(q)); BAT.s(q, (R() * len as f64) as i32); BLEFT.s(q, len); }
    while BLV.g(q) < below - 1 { loop { let l = BLEFT.g(q); BLEFT.s(q, l - 1); if l <= 0 { break; } BAT.s(q, (BAT.g(q) + 1) % len); let a = BFREE.g(o + BAT.g(q)); if Q0.g(a) <= BLV.g(q) && Q0.g(a) < Q1.g(a) { let i = id(a); if F.g(i) == 0 && T.g(i) != 0 && st(i) == 2 && Q0.g(a) < below - 1 { Q0.s(a, Q0.g(a) + 1); return i; } } } BLV.s(q, BLV.g(q) + 1); BLEFT.s(q, len); } -1 };
  let near = |a: i32, d: i32, below: i32| -> i32 { let (mut best, mut y, x, p) = (-1, Q0.g(a), QX.g(a), root(QP, a)); let reach = 6 + (R() * 22.0) as i32; for k in 0..reach { let c = x - d * k; if c < 0 || c >= w { break; } let mut hit = false; for b in COLQ.g(c)..COLQ.g(c + 1) { if QF.g(b) == 1 && root(QP, b) == p { hit = true; if Q0.g(b) < Q1.g(b) && (best < 0 || Q0.g(b) <= y) { best = b; y = Q0.g(b); } } } if !hit { break; } }
    if best < 0 || y >= below - 1 { return -1; } let i = id(best); if F.g(i) != 0 || T.g(i) == 0 || st(i) != 2 { return -1; } Q0.s(best, Q0.g(best) + 1); i };
  for a in 0..n { let q = root(QB, a); if BAW.g(q) == 0 { continue; } let (x, y0, y1) = (QX.g(a), Q0.g(a), Q1.g(a)); let vis = runny(T.g(id(a)), K.g(id(a))); let bare = QF.g(a) == 1; if y1 - y0 < 2 && bare && QS.g(a) != 0 { continue; } let firm = BREST.g(q) as f64 > BN.g(q) as f64 * 0.5;
    if QS.g(a) != 0 { for d in if dir() > 0.0 { [1, -1] } else { [-1, 1] } { let e = x + d; if e < 0 || e >= w { continue; } let mut y = y1; while y >= y0 + if bare { 2 } else { 0 } { let yy = y; y -= 1; let j = Y(yy) * w + e; if !open(j) { continue; } let hh = if bare { yy - y0 } else { yy - BTOP.g(q) }; if hh < 2 || !bare && !firm { continue; }
        let v = 6f64.min((2.0 * G * hh as f64).sqrt()) * vis; let c = ((if bare { 0.33 } else { 0.62 }) * v + R()) as i32; for k in 0..c { let p = e + d * k; let z = Y(yy) * w + p; if p < 0 || p >= w || !open(z) { break; } let s = if bare { near(a, d, yy) } else { take(q, yy) }; if s < 0 { break; } let vx = d as f64 * v * (0.75 + R() * 0.3); let vy = gf * R() * 0.3; send(s, z, vx, vy); } } } }
    else if firm && y1 < h - 1 { let hh = y1 - BTOP.g(q); if hh < 4 { continue; } let v = 6f64.min((2.0 * G * hh as f64).sqrt()) * vis; let c = (0.62 * v + R()) as i32; let mut k = 1; while k <= c && y1 + k < h { let z = Y(y1 + k) * w + x; if !open(z) { break; } let s = take(q, y1); if s < 0 { break; } send(s, z, (R() - 0.5) * 0.3, gf * v); k += 1; } } }
  if nl == 0 { return; }
  // pools: numbered in the order they are met; PLST holds their runs one pool after another
  let mut np = 0; for a in 0..n { PLID.s(a, -1); } for a in 0..n { if QF.g(a) == 1 { let p = root(QP, a); if PLID.g(p) < 0 { PLID.s(p, np); PLB.s(np, root(QB, a)); PLSUM.s(np, 0); PLMO.s(np, 0); PLNX.s(np, 0); np += 1; } let o = PLID.g(p); PLSUM.s(o, PLSUM.g(o) + Q0.g(a)); PLNX.s(o, PLNX.g(o) + 1); } }
  let mut o = 0; for p in 0..np { PLOFF.s(p, o); o += PLNX.g(p); PLNX.s(p, 0); } PLOFF.s(np, o); for a in 0..n { if QF.g(a) == 1 { let p = PLID.g(root(QP, a)); PLST.s(PLOFF.g(p) + PLNX.g(p), a); PLNX.s(p, PLNX.g(p) + 1); } }
  let mut z = 0; while z < nl { for (a, b) in [(LINKS.g(z), LINKS.g(z + 1)), (LINKS.g(z + 1), LINKS.g(z))] { if QF.g(a) == 1 && QF.g(b) != 1 { let p = PLID.g(root(QP, a)); PLMO.s(p, PLMO.g(p) + LINKS.g(z + 2)); } } z += 3; }
  for a in 0..n { BYH.s(a, -1); } let mut nb = 0; for p in 0..np { PLNX.s(p, -1); if PLMO.g(p) != 0 { let b = PLB.g(p); if BYH.g(b) < 0 { BYH.s(b, p); BYL.s(nb, b); nb += 1; } else { PLNX.s(BYT.g(b), p); } BYT.s(b, p); } }
  let len = |p: i32| PLOFF.g(p + 1) - PLOFF.g(p); let top = |p: i32| PLSUM.g(p) as f64 / len(p) as f64; let pickr = |p: i32| PLST.g(PLOFF.g(p) + (R() * len(p) as f64) as i32);
  for v in 0..nb { let r = BYL.g(v); let first = BYH.g(r); if PLNX.g(first) < 0 || BAW.g(r) == 0 || (BREST.g(r) as f64) < BN.g(r) as f64 * 0.4 { continue; } let mut hi = first; let mut o = first; while o >= 0 { if len(o) > 1 && top(o) < top(hi) { hi = o; } o = PLNX.g(o); }
    let mut o = first; while o >= 0 { let cur = o; o = PLNX.g(o); if cur == hi { continue; } let hh = top(cur) - top(hi); if hh < 1.6 { continue; } let i0 = id(PLST.g(PLOFF.g(cur))); let vis = runny(T.g(i0), K.g(i0)); let v = 6f64.min((2.0 * G * hh).sqrt()) * vis; let c = (160f64.min(0.6 * v * PLMO.g(cur).min(PLMO.g(hi)) as f64).min(hh * len(cur).min(len(hi)) as f64 * 0.25) + R()) as i32;
      for _ in 0..c { let mut s = -1; for _ in 0..4 { let b = pickr(hi); if Q0.g(b) < Q1.g(b) && (s < 0 || Q0.g(b) < Q0.g(s)) { s = b; } } let mut g = -1; for _ in 0..4 { let b = pickr(cur); if Q0.g(b) > 0 && (g < 0 || Q0.g(b) > Q0.g(g)) { g = b; } }
        if s < 0 || g < 0 || Q0.g(g) - Q0.g(s) < 2 { continue; } let i = id(s); let j = Y(Q0.g(g) - 1) * w + QX.g(g); if !open(j) || F.g(i) != 0 || T.g(i) == 0 || st(i) != 2 { continue; } Q0.s(s, Q0.g(s) + 1); Q0.s(g, Q0.g(g) - 1); send(i, j, 0.0, 0.0); } } } }
