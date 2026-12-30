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
// where solid things stand (BLK), and where loose grains or a liquid fill the space (THK): air has a hard time getting through those, so most of a wave turns back. Looked up every fourth step, and before a blast sets out: its wave is across the map in a few steps
fn walls(w: i32, h: i32, pw: i32, ph: i32) { for b in 0..ph { for a in 0..pw { if SEEN.g(CT.g(b * pw + a)) == 0 { continue; } let (mut c, mut z) = (0, 0); for y in b * 4..h.min(b * 4 + 4) { for x in a * 4..w.min(a * 4 + 4) { let i = y * w + x; let t = T.g(i); if F.g(i) != 0 { c += 1; z += 1; } else if t != 0 && PH.g(t) != 3 && stateOf(t, K.g(i), i) != 3 { z += 1; } } } BLK.s(b * pw + a, (c >= 4) as i32); THK.s(b * pw + a, (z >= 10) as i32); } } }
#[no_mangle] pub extern "C" fn air() { let (w, h, pw, ph) = (W(), H(), PW(), PH2()); let n = pw * ph; for t in 0..NT() { if RUN.g(t) != 0 || HRUN.g(t) != 0 { SEEN.s(t, 1); } }
  if AIRM() == 0.0 { for a in [AP, AU, AV, RP, APW, AUW, AVW, APO, SWRL] { a.fill(n, 0.0); } field(n); return; }
  let beat = tick() as i64 % 4 == 1; if beat || (0..n).any(|c| (AP.g(c) - APO.g(c)).abs() > 1.0) { walls(w, h, pw, ph); } if beat {
    unsafe { vessels(n); } SEEN.fill(NT(), 0); }
  for c in 0..n { let v = SWRL.g(c); if v != 0.0 { SWRL.s(c, if v < 0.001 { 0.0 } else { v * 0.9 }); } } waves(pw, ph, n); field(n); }
// SWRL: the eddies a gust leaves behind, whichever way it went. They die down over some ten steps, and stir whatever burns there
// Sound covers 81 squares in a step, some twenty cells, so the wave is worked out in twenty rounds. APW, AUW and AVW hold the wave itself; whatever was added to AP since the last step joins it, and whatever was taken off it (a limit, a leak) makes the wave as much smaller.
// AP, AU and AV are what things feel: a wave is past in a fraction of a step, and what moves a piece or breaks a wall is how hard it pressed times how long, so they hold the sum over the step.
pub const ROUNDS: i32 = 20;
// what draws air in does so all through the step
const SUCK: usize = 4096; static mut SUCKC: [i32; SUCK] = [0; SUCK]; static mut SUCKD: [f32; SUCK] = [0.0; SUCK];
fn waves(pw: i32, ph: i32, n: i32) { let (mut x0, mut x1, mut y0, mut y1) = (pw, -1, ph, -1); let mut c = 0; let mut felt = false; let mut ns = 0;
  for b in 0..ph { for a in 0..pw { let (v, o) = (AP.g(c), APO.g(c)); if v != 0.0 || o != 0.0 { felt = true; } if v != o { let mut d = v - o; if v * o < 0.0 { APW.s(c, 0.0); d = v; } else if v.abs() < o.abs() { APW.s(c, APW.g(c) * (v / o)); d = 0.0; } if d < 0.0 && ns < SUCK { unsafe { SUCKC[ns] = c; SUCKD[ns] = (d / ROUNDS as f64) as f32; } ns += 1; if a < x0 { x0 = a; } if a > x1 { x1 = a; } if b < y0 { y0 = b; } y1 = b; } else { APW.add(c, d); } } let q = APW.g(c); if q > 0.01 || q < -0.01 { if a < x0 { x0 = a; } if a > x1 { x1 = a; } if b < y0 { y0 = b; } y1 = b; } c += 1; } }
  if felt { for a in [AP, AU, AV] { a.fill(n, 0.0); } } if x1 < 0 { if felt { for a in [APW, AUW, AVW, APO] { a.fill(n, 0.0); } } return; }
  for c in 0..n { let r = c % pw < pw - 1 && BLK.g(c) == 0 && BLK.g(c + 1) == 0; AMU.s(c, if !r { 0.0 } else if THK.g(c) + THK.g(c + 1) != 0 { 0.1 } else { 0.985 }); let d = c < n - pw && BLK.g(c) == 0 && BLK.g(c + pw) == 0; AMV.s(c, if !d { 0.0 } else if THK.g(c) + THK.g(c + pw) != 0 { 0.1 } else { 0.985 }); }
  let open = ajar(15); let low = (-atm() / ROUNDS as f64) as f32; // there is nothing emptier than empty: behind a strong wave the air can pull with one atmosphere, no more
  unsafe { let (p, u, v, mu, mv, sp, su, sv, o) = (APW.p(), AUW.p(), AVW.p(), AMU.p(), AMV.p(), AP.p(), AU.p(), AV.p(), RP0.p()); let sw = SWRL.p(); let w = pw as usize;
  for _ in 0..ROUNDS { x0 = (x0 - 3).max(0); x1 = (x1 + 3).min(pw - 1); y0 = (y0 - 3).max(0); y1 = (y1 + 3).min(ph - 1); for q in 0..ns { *p.add(SUCKC[q] as usize) += SUCKD[q]; }
    for _ in 0..2 {
      for b in y0..=y1 { let r = b as usize * w; for a in x0 as usize..=x1 as usize { let c = r + a; let q = *p.add(c); let m = *mu.add(c); *u.add(c) = if m != 0.0 { (*u.add(c) + (q - *p.add(c + 1)) * 0.5) * m } else { 0.0 }; let m = *mv.add(c); *v.add(c) = if m != 0.0 { (*v.add(c) + (q - *p.add(c + w)) * 0.5) * m } else { 0.0 }; } }
      for b in y0..=y1 { let r = b as usize * w; for a in x0 as usize..=x1 as usize { let c = r + a; let l = if a > 0 { *u.add(c - 1) } else { 0.0 }; let t = if b > 0 { *v.add(c - w) } else { 0.0 }; *p.add(c) = (*p.add(c) - 0.5 * (*u.add(c) - l + *v.add(c) - t)) * 0.982; } }
      // a wave walks out of an open side at its own speed, so none of it comes back
      if open { if ajar(1) && y0 == 0 { for a in x0..=x1 { *p.add(a as usize) *= 0.5; } } if ajar(4) && y1 == ph - 1 { for a in x0..=x1 { *p.add((n - pw + a) as usize) *= 0.5; } } if ajar(8) && x0 == 0 { for b in y0..=y1 { *p.add((b * pw) as usize) *= 0.5; } } if ajar(2) && x1 == pw - 1 { for b in y0..=y1 { *p.add((b * pw + pw - 1) as usize) *= 0.5; } } } }
    for b in y0..=y1 { let r = b as usize * w; for a in x0 as usize..=x1 as usize { *o.add(r + a) = *p.add(r + a); } }
    for b in y0..=y1 { let r = b as usize * w; for a in x0 as usize..=x1 as usize { let c = r + a; let k = *o.add(c); let mut q = 0.0; if a > x0 as usize && *mu.add(c - 1) > 0.5 { q += *o.add(c - 1) - k; } if a < x1 as usize && *mu.add(c) > 0.5 { q += *o.add(c + 1) - k; } if b > y0 && *mv.add(c - w) > 0.5 { q += *o.add(c - w) - k; } if b < y1 && *mv.add(c) > 0.5 { q += *o.add(c + w) - k; }
      let z = k + q * 0.1; *p.add(c) = z; *sp.add(c) += if z < low { low } else { z }; *su.add(c) += *u.add(c); *sv.add(c) += *v.add(c); *sw.add(c) += ((*u.add(c)).abs() + (*v.add(c)).abs()) * 0.1; } } } }
  for c in 0..n { APO.s(c, AP.g(c)); } }
