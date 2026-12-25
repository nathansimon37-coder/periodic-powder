use crate::*;
#[inline(always)] fn cl(v: f64) -> f64 { if v > 8.0 { 8.0 } else if v < -8.0 { -8.0 } else { v } }
#[inline(always)] fn r4() -> i32 { (R() * 4.0) as i32 }
fn still(n: i32) { if vflowing() != 0.0 || fbon() != 0.0 { for a in [FU, FV, FP, TF, FXN, FYN] { a.fill(n, 0.0); } } setv(15, 0.0); setv(26, 0.0); setv(27, 0.0); }
#[no_mangle] pub extern "C" fn flow() { let (w, hh, p, q) = (W(), H(), PW(), PH2()); let n = p * q; let gr = grav(); if AIRM() == 0.0 || gr == 0.0 { still(n); return; } if tick() as i64 & 1 == 1 { return; }
  let dt = 2.0; let s = dt / 4.0; let tw = TW(); let wd0 = wind(); let sky = vsky() != 0.0; let qf = q as f64; let (sm, si) = (vSMOK() as i32, vSi() as i32);
  let amb = |y: i32| AMB.g((hh - 1).min(y)); let (mut x0, mut y0, mut x1, mut y1) = (1i32 << 29, 1i32 << 29, -1i32, -1i32);
  macro_rules! grow { ($a:expr,$b:expr) => { if $a < x0 { x0 = $a; } if $a > x1 { x1 = $a; } if $b < y0 { y0 = $b; } if $b > y1 { y1 = $b; } } }
  for t in 0..NT() { if HRUN.g(t) != 1 { continue; } let (ta, tb) = ((t % tw) << 2, (t / tw) << 2); for b in tb..q.min(tb + 4) { for a in ta..p.min(ta + 4) { let c = b * p + a; if BLK.g(c) != 0 || VV.g(c) < 5.0 { continue; } let am = amb(b * 4 + 2); let (mut e, mut m) = (0.0, 0.0);
    for y in b * 4..hh.min(b * 4 + 4) { for x in a * 4..w.min(a * 4 + 4) { let i = y * w + x; let u = T.g(i); if u == 0 || PH.g(u) == 3 { e += K.g(i).min(9000.0) - am; m += 1.0; } } }
    if m == 0.0 { continue; } e /= m; let d = e - TF.g(c); let lim = 20.0 + TF.g(c).abs() * 0.15; if d > lim || d < -20.0 - TF.g(c).abs() * 0.15 && e < 0.0 { TF.add(c, d * 0.4); grow!(a, b); } } } }
  let had = fbon() != 0.0; let (a0, b0, a1, b1) = (fb0() as i32, fb1() as i32, fb2() as i32, fb3() as i32);
  if had { for b in b0..b1 { for a in a0..a1 { let c = b * p + a; if TF.g(c) > 2.0 || TF.g(c) < -2.0 || FU.g(c).abs() + FV.g(c).abs() > 0.09 { grow!(a, b); } else if a == a0 || a == a1 - 1 || b == b0 || b == b1 - 1 { for z in [FU, FV, TF, FP] { z.s(c, 0.0); } } } } }
  if x1 < 0 { still(n); return; } x0 = (x0 - 7).max(0); y0 = (y0 - 7).max(0); x1 = p.min(x1 + 8); y1 = q.min(y1 + 8);
  if had { for b in b0..b1 { for a in a0..a1 { if a < x0 || a >= x1 || b < y0 || b >= y1 { for z in [FU, FV, TF, FP, FXN, FYN] { z.s(b * p + a, 0.0); } } } } }
  for (i, v) in [x0, y0, x1, y1].iter().enumerate() { setv(22 + i, *v as f64); } setv(26, 1.0); setv(15, 1.0); let (st, sr, sb, sl) = (!sky && !ajar(1), !sky && !ajar(2), !ajar(4), !sky && !ajar(8));
  for b in y0..y1 { for a in x0..x1 { let c = b * p + a; SOL.s(c, (BLK.g(c) != 0 || VV.g(c) < 5.0) as i32); } }
  let (fx0, fx1, fy0, fy1) = (x0 as f64, (x1 - 1) as f64, y0 as f64, (y1 - 1) as f64);
  let at4 = |z: F32, x: f64, y: f64| -> f64 { let x = if x < fx0 { fx0 } else if x > fx1 { fx1 } else { x }; let y = if y < fy0 { fy0 } else if y > fy1 { fy1 } else { y }; let (mut a, mut b) = (x as i32, y as i32); if a > p - 2 { a = p - 2; } if b > q - 2 { b = q - 2; } let (f, g) = (x - a as f64, y - b as f64); let c = b * p + a;
    (z.g(c) * (1.0 - f) + z.g(c + 1) * f) * (1.0 - g) + (z.g(c + p) * (1.0 - f) + z.g(c + p + 1) * f) * g };
  let fu = |ok: bool, c: i32| if ok { FU.g(c) } else { 0.0 }; let fv = |ok: bool, c: i32| if ok { FV.g(c) } else { 0.0 };
  if sooton() != 0.0 { let mut left = 0.0; for b in y0..y1 { for a in x0..x1 { let c = b * p + a; let mut v = if SOL.g(c) != 0 { 0.0 } else { at4(SOOTM, a as f64 - ((FU.g(c) + fu(a > 0, c - 1)) * 0.5 + if sky { wd0 * (1.4 - b as f64 / qf) } else { 0.0 }) * s, b as f64 - (FV.g(c) + fv(b > 0, c - p)) * 0.5 * s) };
      if v > 0.004 && TF.g(c) < 4200.0 { let x = (w - 1).min(a * 4 + r4()); let y = (hh - 1).min(b * 4 + r4()); let i = y * w + x; if R() < v * 1.4 * (1.0 - TF.g(c) / 4600.0) && T.g(i) == 0 { put(i, sm, AMB.g(y) + TF.g(c).max(0.0)); L.s(i, 900.0 + R() * 1500.0); A.s(i, si); v = (v - 0.0625).max(0.0); } }
      F1.s(c, v); left += v; } } for b in y0..y1 { for c in b * p + x0..b * p + x1 { SOOTM.s(c, F1.g(c)); } } if left < 0.5 { setv(27, 0.0); } }
  for b in y0..y1 { let bf = b as f64; let wd = if sky { wd0 * (1.4 - bf / qf) } else { 0.0 }; let hi = 0f64.max(1f64.min((0.56 - bf / qf) * 3.2)); let lapse = 0.8 + 34.0 * hi * hi; let cold = -0.2 * amb(b * 4 + 2);
    for a in x0..x1 { let c = b * p + a; let af = a as f64; if SOL.g(c) != 0 { F1.s(c, 0.0); F2.s(c, 0.0); F3.s(c, 0.0); continue; } let l = fu(a > 0, c - 1); let u = fv(b > 0, c - p); let ur = if b > 0 && a < p - 1 { FV.g(c - p + 1) } else { u }; let vr = if a < p - 1 { FV.g(c + 1) } else { FV.g(c) }; let dl = if a > 0 && b < q - 1 { FU.g(c + p - 1) } else { l }; let dn = if b < q - 1 { FU.g(c + p) } else { FU.g(c) };
      F1.s(c, at4(FU, af - (FU.g(c) + wd) * s, bf - (FV.g(c) + vr + u + ur) * 0.25 * s)); F2.s(c, at4(FV, af - ((FU.g(c) + l + dn + dl) * 0.25 + wd) * s, bf - FV.g(c) * s));
      let h = at4(TF, af - ((FU.g(c) + l) * 0.5 + wd) * s, bf - (FV.g(c) + u) * 0.5 * s); let z = h / 6000.0; F3.s(c, h * (1.0 - dt * (0.0025 + if z > 0.0 { 0.05 * z * z * z } else { 0.0 }))); if F3.g(c) < 60.0 && F3.g(c) > -60.0 { F3.s(c, F3.g(c) * 0.985); }
      let up = (FV.g(c) + u) * 0.5 * dt * lapse; if up < 0.0 { F3.s(c, F3.g(c).min(cold).max(F3.g(c) + up)); } else if F3.g(c) < 0.0 { F3.s(c, (F3.g(c) + up).min(0.0)); } } }
  for b in y0..y1 { for a in x0..x1 { let c = b * p + a; TF.s(c, F3.g(c)); let dr = (if F3.g(c).abs() < 40.0 { 0.982 } else { 0.996 }) / (1.0 + 0.007 * (F1.g(c) * F1.g(c) + F2.g(c) * F2.g(c)).sqrt() * dt); FU.s(c, F1.g(c) * dr); FV.s(c, F2.g(c) * dr); } }
  for b in y0..y1 - 1 { let am = amb(b * 4 + 4); for a in x0..x1 { let c = b * p + a; let h = (TF.g(c) + TF.g(c + p)) * 0.5; if h > 1.0 || h < -1.0 { FV.s(c, FV.g(c) - gr * G * dt * h / (2.0 * am + h)); } } }
  for b in y0 + 1..y1 - 1 { for a in x0 + 1..x1 - 1 { let c = b * p + a; F1.s(c, (FV.g(c + 1) - FV.g(c - 1) - FU.g(c + p) + FU.g(c - p)) * 0.5); } }
  for b in y0 + 2..y1 - 2 { for a in x0 + 2..x1 - 2 { let c = b * p + a; let gx = F1.g(c + 1).abs() - F1.g(c - 1).abs(); let gy = F1.g(c + p).abs() - F1.g(c - p).abs(); let m = (gx * gx + gy * gy).sqrt(); if m < 0.004 { continue; } let v = F1.g(c).abs() - 0.15; if v <= 0.0 { continue; } let k = (if F1.g(c) > 0.0 { v } else { -v }) * 0.14 * dt / m; FU.add(c, gy * k); FV.s(c, FV.g(c) - gx * k); } }
  for b in y0..y1 { for a in x0..x1 { let c = b * p + a; let o = SOL.g(c) != 0; if o || a < p - 1 && SOL.g(c + 1) != 0 || a == p - 1 && sr { FU.s(c, 0.0); } if o || b < q - 1 && SOL.g(c + p) != 0 || b == q - 1 && sb { FV.s(c, 0.0); } } }
  let its = if (x1 - x0) * (y1 - y0) > 16000 { 14 } else { 22 };
  for _ in 0..its { for k in 0..2 { for b in y0..y1 { let mut a = x0 + ((x0 + b + k) & 1); while a < x1 { let c = b * p + a; if SOL.g(c) == 0 { let (mut m, mut pr) = (0.0, 0.0);
      if a > 0 { if SOL.g(c - 1) == 0 { m += 1.0; pr += FP.g(c - 1); } } else if !sl { m += 1.0; } if a < p - 1 { if SOL.g(c + 1) == 0 { m += 1.0; pr += FP.g(c + 1); } } else if !sr { m += 1.0; }
      if b > 0 { if SOL.g(c - p) == 0 { m += 1.0; pr += FP.g(c - p); } } else if !st { m += 1.0; } if b < q - 1 { if SOL.g(c + p) == 0 { m += 1.0; pr += FP.g(c + p); } } else if !sb { m += 1.0; }
      if m != 0.0 { let dv = FU.g(c) - fu(a > 0, c - 1) + FV.g(c) - fv(b > 0, c - p); FP.add(c, ((pr - dv) / m - FP.g(c)) * 1.75); } } a += 2; } } } }
  for b in y0..y1 { for a in x0..x1 { let c = b * p + a; if SOL.g(c) != 0 { continue; } let pr = FP.g(c); if a < p - 1 { if SOL.g(c + 1) == 0 { FU.s(c, FU.g(c) - (FP.g(c + 1) - pr)); } } else if !sr { FU.add(c, pr); } if b < q - 1 { if SOL.g(c + p) == 0 { FV.s(c, FV.g(c) - (FP.g(c + p) - pr)); } } else if !sb { FV.add(c, pr); } } }
  for b in y0..y1 { for a in x0..x1 { let c = b * p + a; if SOL.g(c) != 0 { FXN.s(c, 0.0); FYN.s(c, 0.0); continue; } FXN.s(c, cl((FU.g(c) + fu(a > 0, c - 1)) * 0.5)); FYN.s(c, cl((FV.g(c) + fv(b > 0, c - p)) * 0.5)); } }
  let (sand, soil, ash, stone) = (vSAND() as i32, vSOIL() as i32, vASH() as i32, vSTONE() as i32);
  for b in y0..y1 - 1 { for a in x0..x1 { let c = b * p + a; if SOL.g(c) != 0 || SOL.g(c + p) == 0 { continue; } let v = FXN.g(c).abs() + FYN.g(c).abs() * 0.5; if v < 0.55 || R() > (v - 0.55) * 0.35 { continue; } let x = (w - 1).min(a * 4 + r4());
    for y in b * 4..hh.min(b * 4 + 8) { let i = y * w + x; let t = T.g(i); if t == 0 || PH.g(t) == 3 { continue; } if F.g(i) == 0 && (t == sand || t == soil || t == ash || t == stone) && !(L.g(i) > 0.0 && t == soil) && stateOf(t, K.g(i), i) == 1 { put(i, sm, K.g(i).max(AMB.g(y) + TF.g(c))); A.s(i, t); L.s(i, 500.0 + R() * 700.0); } break; } } } }
