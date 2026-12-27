use crate::*;
const NMAX: usize = 1 << 17; static mut SUM: [f64; NMAX] = [0.0; NMAX]; static mut VOL: [f64; NMAX] = [0.0; NMAX]; static mut SIZE: [i32; NMAX] = [0; NMAX];
pub fn field(n: i32) { let (p, r, a) = (vpumped() != 0.0, atm(), LPA()); for c in 0..n { let lo = if p && RP.g(c) < 0.0 { (r * 0.006).max((r * 0.1).min(r + RP.g(c))) } else { r * 0.1 }; let P = lo.max(r + AP.g(c) + RP.g(c)); PT.s(c, P); LP.s(c, if P == r { a } else { unsafe { log(P) } }); } }
// closed containers: gas inside obeys P = nT/V
unsafe fn vessels(n: i32) { let (w, h, pw) = (W(), H(), PW()); let (at, ek) = (atm(), envK()); let mut l = 0i32;
  for c in 0..n { LAB.s(c, 0); RP0.s(c, RP.g(c)); RP.s(c, 0.0); }
  for c in 0..n { if BLK.g(c) != 0 || SEEN.g(CT.g(c)) == 0 { continue; } let (a, b) = (c % pw, c / pw); let (mut v, mut s) = (0.0, 0.0);
    for y in b * 4..h.min(b * 4 + 4) { for x in a * 4..w.min(a * 4 + 4) { let i = y * w + x; let t = T.g(i); if t == 0 { v += 1.0; s += K.g(i) / ek * at; } else if stateOf(t, K.g(i), i) == 3 { v += 1.0; s += if BL.g(t) < ek && t != vREFR() as i32 { K.g(i) / ek * at } else { K.g(i) / 300.0 * 45.0 }; } } } VV.s(c, v); VS2.s(c, s); }
  let mut out = 0; if ajar(15) { for c in 0..n { let a = c % pw; if BLK.g(c) == 0 && (ajar(1) && c < pw || ajar(4) && c >= n - pw || ajar(8) && a == 0 || ajar(2) && a == pw - 1) { LAB.s(c, 1); FS2.s(out, c); out += 1; } } } let led = out > 0;
  for z in (if led { -1 } else { 0 })..n { let s = z; if s >= 0 && (BLK.g(s) != 0 || LAB.g(s) != 0) { continue; } l += 1; let (mut sm, mut vl, mut sz, mut p) = (0.0, 0.0, 0, 1); if s < 0 { p = out; } else { FS2.s(0, s); LAB.s(s, l); }
    while p > 0 { p -= 1; let c = FS2.g(p); let a = c % pw; sz += 1; sm += VS2.g(c); vl += VV.g(c);
      for (ok, d) in [(a > 0, c - 1), (a < pw - 1, c + 1), (c >= pw, c - pw), (c < n - pw, c + pw)] { if ok && BLK.g(d) == 0 && LAB.g(d) == 0 { LAB.s(d, l); FS2.s(p, d); p += 1; } } }
    SUM[l as usize] = sm; VOL[l as usize] = vl; SIZE[l as usize] = sz; }
  SIZE[1] = if l > 0 { SIZE[1] } else { 0 }; let mut main = 1; for q in 2..=l { if !led && SIZE[q as usize] > SIZE[main as usize] { main = q; } } setv(18, (l - 1) as f64);
  for c in 0..n { let q = LAB.g(c); SHUT.s(c, (q != 0 && q != main) as i32); }
  for c in 0..n { if BLK.g(c) != 0 { let a = c % pw; let mut q = 2; for (ok, d) in [(a > 0, c - 1), (a < pw - 1, c + 1), (c >= pw, c - pw), (c < n - pw, c + pw)] { if !ok { continue; } if SHUT.g(d) == 1 { q = 2; break; } if LAB.g(d) == main { q = 0; } } SHUT.s(c, q); } }
  if vpumped() != 0.0 { for q in 0..=l { EXV.s(q, 0.0); } for c in 0..n { if PMP.g(c) != 0.0 { if SHUT.g(c) == 1 { EXV.add(LAB.g(c), PMP.g(c)); } else { PMP.s(c, 0.0); } } } let mut on = false;
    for q in 1..=l { if EXV.g(q) != 0.0 { let u = q as usize; EXV.s(q, EXV.g(q).max(-SUM[u] * 0.995)); SUM[u] += EXV.g(q); if EXV.g(q).abs() > 0.01 { on = true; } } } setv(17, on as i32 as f64);
    for c in 0..n { if SHUT.g(c) == 1 { let q = LAB.g(c); PMP.s(c, EXV.g(q) / SIZE[q as usize] as f64); } } }
  let mut wet = false; let fresh = tick() - NUMV(117) < 6.0; for c in 0..n { let q = LAB.g(c); let old = RP0.g(c); if BLK.g(c) != 0 { RP.s(c, 0.0); continue; } let k = if fresh { PKR.g(c) } else { 0.0 }; if k != 0.0 && (q == 0 || q == main) { RP.s(c, k); wet = true; continue; } if PKH.g(c) != 0 && (q == 0 || q == main) { RP.s(c, 0.0); continue; } if q == 0 || q == main { if old > 0.5 || old < -0.3 { AP.add(c, old.min(60.0)); } RP.s(c, 0.0); } else { let u = q as usize;
      let want = if VOL[u] != 0.0 { (-at * if PMP.g(c) < 0.0 { 0.995 } else { 0.9 }).max((SUM[u] / VOL[u] - at).min(2000.0)) } else { 0.0 }; RP.s(c, old + (want - old) * 0.25); if RP.g(c) > 12.0 || RP.g(c) < -12.0 || PMP.g(c) != 0.0 && (want - old).abs() > 0.02 { AW.s(CT.g(c), 30); } } }
  for c in 0..n { PKH.s(c, (fresh && PKR.g(c) != 0.0) as i32); }
  if wet { setv(18, ((l - 1) as f64).max(1.0)); } if l - 1 != 0 || wet { for c in 0..n { if BLK.g(c) != 0 { let a = c % pw; let mut m = 0.0f64; for (ok, d) in [(a > 0, c - 1), (a < pw - 1, c + 1), (c >= pw, c - pw), (c < n - pw, c + pw)] { if ok && BLK.g(d) == 0 { let v = RP.g(d); if v.abs() > m.abs() { m = v; } } } RP.s(c, m); } } } }
#[no_mangle] pub extern "C" fn air() { let (w, h, pw, ph) = (W(), H(), PW(), PH2()); let n = pw * ph; for t in 0..NT() { if RUN.g(t) != 0 || HRUN.g(t) != 0 { SEEN.s(t, 1); } }
  if AIRM() == 0.0 { for a in [AP, AU, AV, RP] { a.fill(n, 0.0); } field(n); return; }
  if tick() as i64 % 4 == 1 { let vib = vVIB() as i32; let _ = vib; for b in 0..ph { for a in 0..pw { if SEEN.g(CT.g(b * pw + a)) == 0 { continue; } let mut c = 0; for y in b * 4..h.min(b * 4 + 4) { for x in a * 4..w.min(a * 4 + 4) { if F.g(y * w + x) != 0 { c += 1; } } } BLK.s(b * pw + a, (c >= 4) as i32); } }
    unsafe { vessels(n); } SEEN.fill(NT(), 0); }
  let mut any = false; for c in 0..n { if AP.g(c) > 0.01 || AP.g(c) < -0.01 { any = true; break; } } if !any { AU.fill(n, 0.0); AV.fill(n, 0.0); field(n); return; }
  for _ in 0..2 { let mut c = 0;
    for b in 0..ph { for a in 0..pw { AU.s(c, if a < pw - 1 && BLK.g(c) == 0 && BLK.g(c + 1) == 0 { (AU.g(c) + (AP.g(c) - AP.g(c + 1)) * 0.5) * 0.985 } else { 0.0 });
      AV.s(c, if b < ph - 1 && BLK.g(c) == 0 && BLK.g(c + pw) == 0 { (AV.g(c) + (AP.g(c) - AP.g(c + pw)) * 0.5) * 0.985 } else { 0.0 }); c += 1; } }
    c = 0; for b in 0..ph { for a in 0..pw { AP.s(c, (AP.g(c) - 0.5 * (AU.g(c) - (if a > 0 { AU.g(c - 1) } else { 0.0 }) + AV.g(c) - (if b > 0 { AV.g(c - pw) } else { 0.0 }))) * 0.982); if ajar(15) { for on in [ajar(1) && b == 0, ajar(4) && b == ph - 1, ajar(8) && a == 0, ajar(2) && a == pw - 1] { if on { AP.s(c, AP.g(c) * 0.5); } } } c += 1; } } }
  for c in 0..n { RP0.s(c, AP.g(c)); } let o = RP0; let mut c = 0; for b in 0..ph { for a in 0..pw { if BLK.g(c) == 0 { let mut q = 0.0; if a > 0 && BLK.g(c - 1) == 0 { q += o.g(c - 1) - o.g(c); } if a < pw - 1 && BLK.g(c + 1) == 0 { q += o.g(c + 1) - o.g(c); } if b > 0 && BLK.g(c - pw) == 0 { q += o.g(c - pw) - o.g(c); } if b < ph - 1 && BLK.g(c + pw) == 0 { q += o.g(c + pw) - o.g(c); } AP.s(c, o.g(c) + q * 0.1); } c += 1; } }
  field(n); }
