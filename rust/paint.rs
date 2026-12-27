// the picture: one pixel per grain, plus the light and gas sheets that are laid over it
use crate::*;
#[inline(always)] fn dot(o: i32, v: f64) { IMG.s(o, if v > 0.0 { if v < 255.0 { v.round_ties_even() as i32 } else { 255 } } else { 0 }); }
type Rgb = (f64, f64, f64);
#[inline(always)] fn tri(a: F64, i: i32) -> Rgb { (a.g(i * 3), a.g(i * 3 + 1), a.g(i * 3 + 2)) }
// kinds of tint: 0 flame, 1 gas, 2 glow under current, 3 shines by itself
#[inline(always)] fn tint(kind: i32, t: i32) -> Option<Rgb> { let q = kind << 9 | t; if TINF.g(q) != 0 { Some(tri(TINT, q)) } else { None } }
#[inline(always)] fn dyed(t: i32, a: i32) -> Rgb { let q = t << 9 | a; if COLF.g(q) == 0 { unsafe { dye(q); } COLF.s(q, 1); } tri(COLT, q) }
fn grain(i: i32, x: i32, y: i32, t: i32) -> (f64, f64) { if TXOK.g(t) == 0 { unsafe { cloth(t); } TXOK.s(t, 1); } let mut j = (y & 63) * 64 + (x & 63); if F.g(i) == 2 { let b = B.g(i); if BODF.g(b) != 0 { let v = |q: i32| BODT.g(b * 6 + q); let (dx, dy) = (x as f64 - v(0), y as f64 - v(1)); let (c, s) = (v(2), v(3)); let r = |z: f64| (z + 0.5).floor() as i32; j = (r(c * dy - s * dx + v(5)) & 63) * 64 + (r(c * dx + s * dy + v(4)) & 63); } } (TXF.g(t << 12 | j), HXF.g(t << 12 | j)) }
#[no_mangle] pub extern "C" fn paint() { let (w, h, tw, pw) = (W(), H(), TW(), PW()); let nc = w * h; let sw = (w + 1) >> 1; let sky = vsky() != 0.0; let day = vday(); let lit = if sky { 0.35 + 0.65 * day } else { 1.0 }; let (all, fresh) = (vall() != 0.0, vfresh() != 0.0); let (a0, a1, b0_, b1_) = (vx0() as i32, vx1() as i32, vy0() as i32, vy1() as i32); let fr = vframe() as i32; let (gr, tk) = (grav(), tick());
  let (sand, soil, glass, water, fire, smok, plas, vib, magn, fuse, hole) = (vSAND() as i32, vSOIL() as i32, vGLASS() as i32, vWATER() as i32, vFIRE() as i32, vSMOK() as i32, vPLAS() as i32, vVIB() as i32, vMAGN() as i32, vFUSE() as i32, vHOLE() as i32); let (mut gx0, mut gy0, mut gx1, mut gy1) = (1i32 << 29, 1i32 << 29, 0, 0);
  for y in 0..h { let sh = y as f64 / h as f64; let dusk = if sky { 0f64.max(1.0 - (day - 0.35).abs() * 5.0) * sh * sh } else { 0.0 }; let b0 = if sky { 9.0 + sh * 8.0 + day * day * (48.0 + sh * 84.0) + dusk * 150.0 } else { 11.0 + sh * 10.0 }; let b1 = if sky { 12.0 + sh * 10.0 + day * day * (96.0 + sh * 82.0) + dusk * 60.0 } else { 14.0 + sh * 11.0 }; let b2 = if sky { 28.0 + sh * 18.0 + day * day * (148.0 + sh * 46.0) } else { 26.0 + sh * 20.0 };
    let gy = (y >> 2) * pw; let row = (y >> 4) * tw; let iny = y >> 4 >= b0_ && y >> 4 <= b1_;
    for ta in 0..tw { let tt = row + ta; let seen = iny && ta >= a0 && ta <= a1; if !(all && (seen || fresh)) && !(seen && (AW.g(tt) != 0 || HA.g(tt) != 0 || HOTT.g(tt) != 0)) && (fr + tt * 3) % 8 != 0 { continue; } let mut hot = false;
      for x in ta << 4..w.min((ta << 4) + 16) { let i = y * w + x; let t = T.g(i); let k = K.g(i); let o = i << 2; let (mut r, mut g, mut b) = (b0, b1, b2); let (mut er, mut eg, mut eb, mut gas) = (0.0, 0.0, 0.0, 0.0); let hotc = |k: f64| tri(HOTCT, 127.min((k / 60.0) as i32)); let mut s = 0; let a = A.g(i); let l = L.g(i);
        if t == fire { let f = 1f64.min(l / 18.0); if let Some(c) = tint(0, a) { let m = 0.4 + 0.6 * f; r = c.0 * m; g = c.1 * m; b = c.2 * m; } else { r = 255.0 * (0.5 + 0.5 * f); g = 70.0 + 150.0 * f * f; b = 20.0 + 70.0 * f * f * f; } er = r * 0.5; eg = g * 0.5; eb = b * 0.5; gas = THINT.g(t); }
        else if t != 0 { let m = dyed(t, a); s = stateOf(t, k, i);
          if s == 3 { let c = if a != 0 && t == smok { m } else { tint(1, t).unwrap_or(m) }; let q = if t == plas || NOBLE.g(t) != 0 && l > 0.0 { 1.0 } else { lit }; gas = THINT.g(t); r = c.0 * q; g = c.1 * q; b = c.2 * q; if t == plas && a != 0 { let z = tint(2, a).unwrap_or_else(|| dyed(a, 0)); r = r * 0.3 + z.0 * 0.7; g = g * 0.3 + z.1 * 0.7; b = b * 0.3 + z.2 * 0.7; } }
          else { let (mut v, mut lean) = if s == 2 { (1.02, 0.0) } else if F.g(i) != 0 { grain(i, x, y, t) } else { (0.8 + 0.28 * HASHT.g((i * 7 + t * 31) & 4095), 0.0) }; if s == 2 { lean = 0.0; if y > 0 && T.g(i - w) == 0 { v = 1.25; } } r = m.0 * v * (1.0 + lean); g = m.1 * v; b = m.2 * v * (1.0 - lean);
            if t == water && s == 1 { r = 190.0 * v; g = 222.0 * v; b = 245.0 * v; } if t == glass && s == 1 { r = r * 0.45 + b0 * 0.55; g = g * 0.45 + b1 * 0.55; b = b * 0.45 + b2 * 0.55; } }
          if let Some(e) = tint(3, t) { let p = 0.35 + 0.12 * unsafe { sin(tk * 0.07 + x as f64 * 0.3 + y as f64 * 0.2) }; let m = 1.0; er += e.0 * p * m; eg += e.1 * p * m; eb += e.2 * p * m; }
          let current = if NOBLE.g(t) != 0 && l > 0.0 { tint(2, t) } else { None };
          if let Some(c) = current { let p = 1f64.min(l / 12.0); r += (c.0 - r) * p; g += (c.1 - g) * p; b += (c.2 - b) * p; er += c.0 * p * 0.7; eg += c.1 * p * 0.7; eb += c.2 * p * 0.7; }
          else if t == fuse && l > 0.0 { r = 255.0; g = 190.0; b = 90.0; er += 170.0; eg += 95.0; eb += 25.0; } else if C.g(i) == 4 { r = 255.0; g = 250.0; b = 170.0; er += 130.0; eg += 120.0; eb += 50.0; }
          else if t == vPSI() as i32 { if a != 0 { r = 255.0; g = 170.0; b = 120.0; er += 70.0; eg += 35.0; eb += 20.0; } } else if t == vEMPG() as i32 { if a != 0 { let p = 1.0 - 0.6 * (a as f64 / 120.0); r *= p; g *= p; b *= p; } }
          else if t >= vWIRE() as i32 && t <= vWIRE() as i32 + 9 { match t - vWIRE() as i32 { 9 if a != 0 => { r = 255.0; g = 244.0; b = 205.0; er += 210.0; eg += 185.0; eb += 120.0; } 2 => { if l > 0.0 { r = 70.0; g = 210.0; b = 110.0; } else { r = 190.0; g = 70.0; b = 70.0; } }
            4 => { let h = (if a != 0 { a } else { 1 }) as f64 * 2.4; r = 130.0 + 100.0 * unsafe { sin(h) }; g = 130.0 + 100.0 * unsafe { sin(h + 2.1) }; b = 130.0 + 100.0 * unsafe { sin(h + 4.2) }; } _ => {} } }
          if t == vib && l > 5.0 { let p = 1f64.min(l / 500.0); r += 130.0 * p; g += 40.0 * p; b += 255.0 * p; er += 120.0 * p; eg += 30.0 * p; eb += 230.0 * p; }
          if k > 750.0 && t != vib { let c = hotc(k); let q = if s == 3 { 0.6 } else { 1.0 }; r += c.0 * q; g += c.1 * q; b += c.2 * q; er += c.0 * 0.4 * q; eg += c.1 * 0.4 * q; eb += c.2 * 0.4 * q; } }
        else if k > 900.0 { let c = hotc(k); r += c.0 * 0.09; g += c.1 * 0.07; b += c.2 * 0.06; }
        let isgas = gas != 0.0; MASK.s(i, if t != 0 && !isgas { 255 } else { 0 });
        if isgas { hot = true; if seen { gx0 = gx0.min(x); gx1 = gx1.max(x); gy0 = gy0.min(y); gy1 = gy1.max(y); let q = ((y >> 1) * sw + (x >> 1)) * 4; GA.add(q, r.min(255.0) * gas); GA.add(q + 1, g.min(255.0) * gas); GA.add(q + 2, b.min(255.0) * gas); GA.add(q + 3, gas); } r = b0; g = b1; b = b2; }
        else if (t == soil || t == sand) && l > 0.0 { let q = 1.0 - 3f64.min(l) * 0.12; r *= q; g *= q; b *= q; }
        if t == magn && l != 0.0 && F.g(i) != 0 { if l > 0.0 { r = r * 0.65 + 80.0; g *= 0.6; b *= 0.6; } else { r *= 0.6; g *= 0.75; b = b * 0.65 + 80.0; } }
        if t != 0 && !isgas && F.g(i) == 0 && VY.g(i) * gr > 0.5 && (PH.g(t) == 2 || t == water || s == 2) { let v = VY.g(i).abs(); let sg = if gr > 0.0 { -w } else { w }; let m = 16.min((3.0 + v * 3.0) as i32); let mut to = 0; let mut j = i + sg; let mut q = 1; while q <= m && j >= 0 && j < nc { if T.g(j) != 0 { if T.g(j) == t && F.g(j) == 0 { to = q; } break; } q += 1; j += sg; }
          let n = if to != 0 { to - 1 } else { 5.min(v as i32) }; let mut j = i + sg; let mut q = 1; while q <= n && j >= 0 && j < nc && T.g(j) == 0 { let f = if to != 0 { 0.82 } else { 0.7 * (1.0 - q as f64 / (n as f64 + 1.5)) }; let z = j << 2; if sg < 0 { for (e, c) in [(z, r), (z + 1, g), (z + 2, b)] { let u = IMG.g(e) as f64; dot(e, u + (c - u) * f); } } q += 1; j += sg; } }
        if er != 0.0 || eg != 0.0 || eb != 0.0 { hot = true; if seen { let q = (gy + (x >> 2)) * 3; ACC.add(q, er); ACC.add(q + 1, eg); ACC.add(q + 2, eb); } }
        dot(o, r); dot(o + 1, g); dot(o + 2, b); IMG.s(o + 3, 255); }
      if y & 15 == 0 { HOTT.s(tt, hot as i32); } else if hot { HOTT.s(tt, 1); } } }
  for (i, v) in [gx0, gy0, gx1, gy1].iter().enumerate() { setv(47 + i, *v as f64); } }
// gas adds up on a half-size sheet that is blurred, so it looks like one soft body
#[no_mangle] pub extern "C" fn haze(x0: i32, y0: i32, x1: i32, y1: i32) { let sw = (W() + 1) >> 1; let w = sw * 4;
  for _ in 0..2 { for y in y0..y1 { let (s, e) = ((y * sw + x0) * 4, (y * sw + x1) * 4); for i in s..e { GB.s(i, GA.g(i) * 0.5 + ((if i - s >= 4 { GA.g(i - 4) } else { 0.0 }) + if i < e - 4 { GA.g(i + 4) } else { 0.0 }) * 0.25); } }
    for y in y0..y1 { let (s, e) = ((y * sw + x0) * 4, (y * sw + x1) * 4); for i in s..e { GA.s(i, GB.g(i) * 0.5 + ((if y > y0 { GB.g(i - w) } else { 0.0 }) + if y < y1 - 1 { GB.g(i + w) } else { 0.0 }) * 0.25); } } }
  let put = |o: i32, v: f64| GASI.s(o, if v > 0.0 { if v < 255.0 { v.round_ties_even() as i32 } else { 255 } } else { 0 });
  for x in x0..x1 { let mut deep = 0.0; for y in y0..y1 { let i = (y * sw + x) * 4; let a = GA.g(i + 3); if a < 0.004 { GASI.s(i + 3, 0); deep *= 0.8; continue; } deep = deep * 0.93 + 1.2f64.min(a * 0.4); let c = 1.06 - 0.45f64.min(deep * 0.035); let q = c / a; for z in 0..3 { put(i + z, GA.g(i + z) * q); } put(i + 3, 245.0 * (1.0 - (-a * 1.15).exp())); } } }
#[no_mangle] pub extern "C" fn shine(n: i32) { for j in 0..n { for z in 0..3 { let v = ACC.g(j * 3 + z) / 17.0; GLOWI.s(j * 4 + z, if v > 0.0 { if v < 255.0 { v.round_ties_even() as i32 } else { 255 } } else { 0 }); } GLOWI.s(j * 4 + 3, 255); } }
