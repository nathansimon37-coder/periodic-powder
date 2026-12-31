// The heavy part of the simulation. It shares its memory with the page: every array sits at a fixed place (map.rs), the page looks at the same bytes.
// All sums are done in 64 bits and stored in 32, the way the page does it, so both give the same world grain for grain.
#![allow(non_snake_case, non_upper_case_globals, static_mut_refs, clippy::all)]
#[derive(Clone, Copy)] pub struct U8(pub usize);
#[derive(Clone, Copy)] pub struct U16(pub usize);
#[derive(Clone, Copy)] pub struct F32(pub usize);
#[derive(Clone, Copy)] pub struct I32(pub usize);
#[derive(Clone, Copy)] pub struct F64(pub usize);
macro_rules! arr { ($n:ident,$t:ty,$o:ty) => { impl $n {
  #[inline(always)] pub fn g(self, i: i32) -> $o { unsafe { *(self.0 as *const $t).offset(i as isize) as $o } }
  #[inline(always)] pub fn s(self, i: i32, v: $o) { unsafe { *(self.0 as *mut $t).offset(i as isize) = v as $t } }
  pub fn fill(self, n: i32, v: $o) { for i in 0..n { self.s(i, v) } }
}}}
arr!(U8, u8, i32); arr!(U16, u16, i32); arr!(F32, f32, f64); arr!(I32, i32, i32); arr!(F64, f64, f64);
impl U8 { pub fn zero(self, i: i32, n: i32) { unsafe { core::ptr::write_bytes((self.0 as *mut u8).offset(i as isize), 0, n.max(0) as usize) } } }
impl F32 { #[inline(always)] pub fn p(self) -> *mut f32 { self.0 as *mut f32 } pub fn zero(self, i: i32, n: i32) { unsafe { core::ptr::write_bytes((self.0 as *mut f32).offset(i as isize), 0, n.max(0) as usize) } } #[inline(always)] pub fn add(self, i: i32, v: f64) { self.s(i, self.g(i) + v) } } impl F64 { #[inline(always)] pub fn add(self, i: i32, v: f64) { self.s(i, self.g(i) + v) } }
mod map; pub use map::*;
mod air; mod flow; mod motion; mod water; mod fluid; mod paint; mod bodies; mod soft; mod time; mod pull; mod par; mod mpm; mod burst; pub use motion::*; pub use pull::{felt, slump, field, pulling, way};

// single numbers both sides know
pub const VARS: usize = 3 << 20;
macro_rules! vars { ($($n:ident $i:expr),*) => { $(#[inline(always)] pub fn $n() -> f64 { unsafe { *((VARS + $i * 8) as *const f64) } })* } }
vars!(vW 0, vH 1, tick 2, grav 3, vedges 4, vsky 5, vox 6, envK 7, atm 8, LPA 9, AIRM 10, wind 11, dir 12, stamp 13, jit 14, vflowing 15, vmagnetic 16, vpumped 17, regions 18, peak 19, LZ 20, vpages 21, fb0 22, fb1 23, fb2 24, fb3 25, fbon 26, sooton 27, vSMOK 28, vSOIL 29, vSAND 30, vASH 31, vSTONE 32, vVIB 33, vFIRE 34, vWATER 35, vSi 36, vFLUB 37, vUNOB 38, vPLAS 39, vGLASS 40, vCARBON 41, vVAPR 42, runson 43, vframe 44, vall 45, vfresh 46, vx0 47, vx1 48, vy0 49, vy1 50, vday 51, vNZ 52, vHOLE 53, vFUSE 54, vMAGN 55, vFUEL 56, vWOOD 57, vOIL 58, vPLANT 59, vWIRE 60, vFVAP 61, vDIAM 62, vmoved 64, vleft 65, vPSI 130, vEMPG 131, vREFR 132);
// open sides of the world: 1 top, 2 right, 4 bottom, 8 left
#[inline(always)] pub fn ajar(m: i32) -> bool { vedges() as i32 & m != 0 }
#[inline(always)] pub fn beyond(x: i32, y: i32) -> bool { vedges() != 0.0 && !(y < 0 && !ajar(1) || x >= W() && !ajar(2) || y >= H() && !ajar(4) || x < 0 && !ajar(8)) }
#[inline(always)] pub fn NUMV(i: usize) -> f64 { unsafe { *((VARS + i * 8) as *const f64) } }
#[inline(always)] pub fn setv(i: usize, v: f64) { unsafe { *((VARS + i * 8) as *mut f64) = v } }
#[inline(always)] pub fn W() -> i32 { vW() as i32 }
#[inline(always)] pub fn H() -> i32 { vH() as i32 }
#[inline(always)] pub fn PW() -> i32 { (W() + 3) >> 2 }
#[inline(always)] pub fn PH2() -> i32 { (H() + 3) >> 2 }
#[inline(always)] pub fn TW() -> i32 { (W() + 15) >> 4 }
#[inline(always)] pub fn TH() -> i32 { (H() + 15) >> 4 }
#[inline(always)] pub fn NT() -> i32 { TW() * TH() }
pub const SEED: usize = VARS + 2048;

#[link(wasm_import_module = "m")] extern "C" { pub fn log(x: f64) -> f64; pub fn exp(x: f64) -> f64; pub fn pow(x: f64, y: f64) -> f64; pub fn log10(x: f64) -> f64;
  pub fn own(i: i32, x: i32, y: i32, lz: f64); pub fn react(i: i32, n: i32, lz: f64) -> i32; pub fn knock(j: i32, v: f64, den: f64, vert: i32); pub fn tally(kind: i32, x: f64, y: f64, v: f64); pub fn snap(t: i32, x: i32, y: i32); pub fn dye(q: i32); pub fn cloth(t: i32); pub fn sin(x: f64) -> f64; }

// the same dice as the page
#[inline(always)] pub fn R() -> f64 { unsafe { let p = SEED as *mut u32; let a = (*p).wrapping_add(0x6D2B79F5); *p = a;
  let mut t = (a ^ (a >> 15)).wrapping_mul(1 | a); t ^= t.wrapping_add((t ^ (t >> 7)).wrapping_mul(61 | t)); (t ^ (t >> 14)) as f64 / 4294967296.0 } }

#[inline(always)] pub fn boilAt(t: i32, lp: f64) -> f64 { let q = SB.g(t) * lp; BL.g(t) / (1.0 - if q > 0.41 { 0.41 } else { q }) }
#[inline(always)] pub fn meltAt(t: i32, p: f64) -> f64 { ML.g(t) + (if t == vWATER() as i32 { -0.0074 } else { ML.g(t) * 2e-6 }) * (p - 1.0) }
#[inline(always)] pub fn stateOf(t: i32, k: f64, j: i32) -> i32 { let p = PH.g(t); if p != 0 { return p; } let c = CI.g(j); if k >= boilAt(t, LP.g(c)) { return 3; }
  let m = if PT.g(c) > 3.0 { meltAt(t, PT.g(c)) } else { ML.g(t) }; if k < m { 1 } else { 2 } }
#[inline(always)] pub fn coAt(t: i32, k: f64, c: i32, air: f64) -> f64 { if t != 0 { if t == vWATER() as i32 && k > 374.0 && k > boilAt(t, LP.g(c)) + WB.g(t) { 0.015 } else { CO.g(t) } } else if SHUT.g(c) != 0 { air * 0.02 } else { air } }
#[inline(always)] pub fn capAt(t: i32, k: f64, c: i32) -> f64 { let mut q = HCV.g(t); if PH.g(t) != 0 { return q; } let a = k - ML.g(t); let w = WM.g(t); if a > -w && a < w { q += LF.g(t); }
  let e = k - boilAt(t, LP.g(c)); let z = WB.g(t); if e > -z && e < z { q += LV.g(t); } q }
// the marks where the heat a grain takes per degree changes: where it starts and ends melting, and where it starts and ends boiling
fn marks(t: i32, c: i32) -> [f64; 4] { let (m, w, b, z) = (ML.g(t), WM.g(t), boilAt(t, LP.g(c)), WB.g(t)); [m - w, m + w, b - z, b + z] }
fn between(t: i32, k: f64, c: i32) -> (f64, f64) { if t == 0 || PH.g(t) != 0 { return (-1e30, 1e30); } let (mut lo, mut hi) = (-1e30, 1e30); /* most are nowhere near boiling, and need no division to know */ let q = SB.g(t) * LP.g(c); if (k + WB.g(t) + 50.0) * (1.0 - if q > 0.41 { 0.41 } else { q }) <= BL.g(t) { let (m, w) = (ML.g(t), WM.g(t)); hi = k + 50.0; for e in [m - w, m + w] { if e <= k && e > lo { lo = e; } if e >= k && e < hi { hi = e; } } return (lo, hi); }
  for e in marks(t, c) { if e <= k && e > lo { lo = e; } if e >= k && e < hi { hi = e; } } (lo, hi) }
// give a grain an amount of heat, or take it away (q below zero), and say how hot that leaves it. Melting and boiling are paid for in full, however big the jump
pub fn gain(t: i32, k: f64, q: f64, c: i32) -> f64 { if t == 0 { return k + q / 0.25; } let h = HCV.g(t); if PH.g(t) != 0 { return k + q / h; } let e = marks(t, c); let up = q > 0.0; let (mut k, mut q) = (k, q);
  for _ in 0..5 { let within = |a: f64, b: f64| if up { k >= a && k < b } else { k > a && k <= b }; let cap = h + if within(e[0], e[1]) { LF.g(t) } else { 0.0 } + if within(e[2], e[3]) { LV.g(t) } else { 0.0 };
    let mut to = if up { 1e30 } else { -1e30 }; for v in e { if up { if v > k && v < to { to = v; } } else if v < k && v > to { to = v; } } let d = q / cap; if (if up { k + d <= to } else { k + d >= to }) { return k + d; } q -= cap * (to - k); k = to; } k + q / h }
// Two grains trade an amount of heat where at least one passes a mark. A grain that just finishes boiling takes far less per degree from there on, so the amount is cut down
// until neither ends up on the far side of the other: heat never makes anything hotter than what it came from
#[allow(clippy::too_many_arguments)] fn trade(t: i32, k: f64, c: i32, u: i32, kj: f64, e: i32, f0: f64, own: f64) -> (f64, f64) { let mut f = f0;
  for _ in 0..12 { let a = gain(t, k, -f * own, c); let b = gain(u, kj, f, e); if (if k > kj { a >= b } else { a <= b }) { return (a, b); } f *= 0.5; } (k, kj) }
// What burns on wood is only its outer skin, and water that boils on it takes the heat out of that skin at once, however badly wood conducts. DOUS: 1 what burns, 2 watery liquids
fn quench(t: i32, k: f64, c: f64, u: i32, kj: f64, e: f64) -> bool { let _ = u; if DOUS.g(t) == 1 { k > 400.0 && kj < k && e != 0.015 } else { kj > 400.0 && k < kj && c != 0.015 } }
#[inline(always)] pub fn wake(i: i32) { let t = CT.g(CI.g(i)); AW.s(t, 30); if WETT.g(T.g(i)) != 0 { LQ.s(t, 1); } }
#[inline(always)] pub fn warm(i: i32) { HA.s(CT.g(CI.g(i)), 12); }
// only for what the callers here need: smoke and the like
pub fn put(i: i32, t: i32, k: f64) { if WETT.g(t) != 0 { LQ.s(CT.g(CI.g(i)), 1); } wake(i); if k > K.g(i) + 3.0 || k < K.g(i) - 3.0 { warm(i); } if T.g(i) == 0 || t == 0 { VX.s(i, 0.0); VY.s(i, 0.0); }
  T.s(i, t); MELT.s(i, 0); L.s(i, 0.0); C.s(i, 0); A.s(i, 0); K.s(i, k); F.s(i, if FIX.g(t) != 0 { FIX.g(t) } else if F.g(i) == 2 && t != 0 && stateOf(t, K.g(i), i) == 1 { 2 } else { 0 }); if t == vFIRE() as i32 { L.s(i, 12.0 + R() * 22.0); } }

#[no_mangle] pub extern "C" fn spread(which: i32) { let (on, run) = if which == 0 { (AW, RUN) } else { (HA, HRUN) }; let (tw, th) = (TW(), TH()); let k = tick() as i32; let mut t = 0;
  for b in 0..th { for a in 0..tw { let mut v = on.g(t) != 0; if !v { let (l, r) = (a > 0, a < tw - 1);
      v = l && on.g(t - 1) != 0 || r && on.g(t + 1) != 0 || b > 0 && (on.g(t - tw) != 0 || l && on.g(t - tw - 1) != 0 || r && on.g(t - tw + 1) != 0) || b < th - 1 && (on.g(t + tw) != 0 || l && on.g(t + tw - 1) != 0 || r && on.g(t + tw + 1) != 0); }
    run.s(t, if v { 1 } else if (k + t * 5) % 8 == 0 { 2 } else { 0 }); t += 1; } }
  for t in 0..tw * th { if on.g(t) != 0 { on.s(t, on.g(t) - 1); } } }

// The boiling point follows the pressure. When that moves, a grain keeps the heat it has: let the pressure off a boiler and only as much of the hot water flashes into steam as it has heat to spare
// for, some tenth of it, and the rest cools down to the new boiling point. LPO is the pressure each block had when this was last looked at
fn repress() { let n = PW() * PH2(); let calm = tick() < NUMV(133); let (w, h, pw) = (W(), H(), PW()); let refr = vREFR() as i32;
  for c in 0..n { let (o, p) = (LPO.g(c), LP.g(c)); if (p - o).abs() < 0.01 { continue; } LPO.s(c, p); if calm { continue; } let (a, b) = (c % pw, c / pw);
    for y in b * 4..h.min(b * 4 + 4) { for x in a * 4..w.min(a * 4 + 4) { let i = y * w + x; let t = T.g(i); if t == 0 || t == refr || PH.g(t) != 0 { continue; } let v = LV.g(t); if v == 0.0 { continue; } let (k, z, q) = (K.g(i), WB.g(t), HCV.g(t)); let ql = SB.g(t) * o.min(p); if (k + z) * (1.0 - if ql > 0.41 { 0.41 } else { ql }) <= BL.g(t) { continue; } let (bo, bn) = (boilAt(t, o), boilAt(t, p));
      if k <= bo.min(bn) - z || k >= bo.max(bn) + z { continue; } let mut r;
      if bo - bn > 3.0 && k <= bo - z { let part = q * (k - bn + z) / ((q + v) * 2.0 * z); r = if R() < part { bn + z } else { bn - z }; }
      else { let e = q * k + v * (k - bo + z).max(0.0).min(2.0 * z); let e0 = q * (bn - z); let e1 = e0 + (q + v) * 2.0 * z; r = if e <= e0 { e / q } else if e >= e1 { (e - v * 2.0 * z) / q } else { bn - z + (e - e0) / (q + v) }; }
      if r > 1e7 { r = 1e7; } if r < 1.0 { r = 1.0; } K.s(i, r); wake(i); warm(i); } } } }
#[no_mangle] pub extern "C" fn heat() { repress(); let airC = if AIRM() != 0.0 { 0.045 } else { 0.0 }; let AQ = 0.25; let (w, h, tw) = (W(), H(), TW()); let flowing = vflowing() != 0.0; let FIRE = vFIRE() as i32; let (gr, tk) = (grav(), tick() as i32);
  for y in 0..h { let row = (y >> 4) * tw; let up = y > 15 && (y & 15) == 0; for a in 0..tw { let t0 = row + a; if !(HRUN.g(t0) != 0 || a > 0 && HRUN.g(t0 - 1) != 0 || up && HRUN.g(t0 - tw) != 0) { continue; }
    let e = w.min((a << 4) + 16) + y * w; for i in y * w + (a << 4)..e { let t = T.g(i); QH.s(i, if t != 0 { capAt(t, K.g(i), CI.g(i)) } else { AQ }); let (lo, hi) = between(t, K.g(i), CI.g(i)); QLO.s(i, lo); QHI.s(i, hi); } } }
  for y in 0..h { let row = (y >> 4) * tw; let amb = AMB.g(y); let last = y == h - 1; for a in 0..tw { let tl = row + a; if HRUN.g(tl) == 0 { continue; } let mut m = 0.0f64; let x1 = w.min((a << 4) + 16);
    for x in a << 4..x1 { let i = y * w + x; let t = T.g(i); let c = coAt(t, K.g(i), CI.g(i), airC); let mut k = K.g(i); let k0 = k; let qa = QH.g(i);
      if c != 0.0 { for (ok, j) in [(x < w - 1, i + 1), (!last, i + w)] { if ok { let d = k - K.g(j); if d != 0.0 { let u = T.g(j); let e = coAt(u, K.g(j), CI.g(j), airC); if e != 0.0 { let qb = QH.g(j); let lim = 0.35 * if qa < qb { qa } else { qb };
        let mut f = (if c < e { c } else { e }) * 0.9; if c == 0.015 && e > c || e == 0.015 && c > e { let kj = K.g(j); if (if k < kj { k } else { kj }) < boilAt(vWATER() as i32, LP.g(CI.g(i))) - WB.g(vWATER() as i32) { let o = if c > e { c } else { e }; f = (if o < 0.3 { o } else { 0.3 }) * 0.9; } } if DOUS.g(t) + DOUS.g(u) == 3 && quench(t, k, c, u, K.g(j), e) { f = 0.27; } if f > lim { f = lim; } f *= d; let o = K.g(j); let (v, z) = (k - f / qa, o + f / qb); if v > QLO.g(i) && v < QHI.g(i) && z > QLO.g(j) && z < QHI.g(j) { k = v; K.s(j, z); } else { let (v, z) = trade(t, k, CI.g(i), u, o, CI.g(j), f, 1.0); k = v; K.s(j, z); } } } } } }
      if t != 0 && !last && gr != 0.0 && (x + y + tk) & 1 != 0 && T.g(i + w) == t { let j = i + w; let d = (K.g(j) as f64 - k) * gr; if d > 0.5 && stateOf(t, k, i) == 2 && stateOf(t, K.g(j), j) == 2 && runny(t, k) > 0.5 { let v = K.g(j); K.s(j, k); k = v; } }
      if t == 0 && !last && gr != 0.0 && (x + y + tk) & 1 != 0 && T.g(i + w) == 0 && SHUT.g(CI.g(i)) != 0 { let j = i + w; if (K.g(j) as f64 - k) * gr > 1.0 { let v = K.g(j); K.s(j, k); k = v; } }
      if t == 0 { if SHUT.g(CI.g(i)) == 0 { k += (amb + (if flowing { TF.g(CI.g(i)) } else { 0.0 }) - k) * 0.06; } } else if flowing && PH.g(t) == 3 && t != FIRE { let h = TF.g(CI.g(i)); if h > 2.0 || h < -2.0 { k += (amb + h - k) * 0.05; } }
      let g = k - k0; if g > m { m = g; } else if -g > m { m = -g; } K.s(i, if k > 1e7 { 1e7 } else if k < 1.0 { 1.0 } else { k }); }
    if m > 0.04 { HA.s(tl, 10); } } } }

// heat as light, see radiate in the page
#[inline(always)] fn clear(j: i32) -> bool { T.g(j) == 0 || stateOf(T.g(j), K.g(j), j) == 3 }
// what takes on a coat of carbon when fierce light chars it, see soot2 in nuke.js
static mut CHAR: [u8; 1024] = [0; 1024]; #[no_mangle] pub extern "C" fn charred(t: i32) { unsafe { CHAR[t as usize & 1023] = 1; } }
// how many degrees a grain of plasma loses by its glow in one step: glowOff and glowDown in collide.js
#[allow(clippy::too_many_arguments)] fn glowgive(i: i32, x: i32, y: i32, k: f64, w: i32, hh: i32, deut: i32, trit: i32) -> f64 { let a = A.g(i); let star = a == deut || a == trit || a == 2; let mut g = 0.988; if star { let mut o = 0;
    for (u, v) in [(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)] { if u < 0 || v < 0 || u >= w || v >= hh { continue; } let j = v * w + u; let t = T.g(j); if t == 0 || t != vPLAS() as i32 && stateOf(t, K.g(j), j) == 3 { o += 1; } } g = 0.9998 - 0.003 * o as f64; }
  let c = 3.0 * (1.0 - g); let q = |k: f64| (k / 11500.0) * (k / 11500.0) * (k / 11500.0); k - if star { k / (1.0 + c * q(k)).cbrt() } else if k > 11500.0 { k * g / (1.0 + c * (q(k * g) - 1.0)).cbrt() } else { k * g } }
#[no_mangle] pub extern "C" fn radiate(rk: f64, deut: i32, trit: i32, folk: i32) { let (w, hh, tw, tk) = (W(), H(), TW(), tick() as i32); let (FIRE, PLAS, SMOK, GLASS, DIAM) = (vFIRE() as i32, vPLAS() as i32, vSMOK() as i32, vGLASS() as i32, vDIAM() as i32);
  for y in 0..hh { let row = (y >> 4) * tw; for a in 0..tw { let tl = row + a; if HRUN.g(tl) == 0 { continue; } let x1 = w.min((a << 4) + 16); for x in a << 4..x1 { let i = y * w + x; let k = K.g(i); if k < 480.0 { continue; } let t = T.g(i); let fierce = k > 11500.0 && t != PLAS && (t == 0 || t == FIRE || stateOf(t, k, i) == 3); if !fierce && (t == 0 || !(EMI.g(t) > 0.0)) { continue; }
    let mut h = (i as u32).wrapping_mul(374761393).wrapping_add((tk as u32).wrapping_mul(668265263)); h = (h ^ (h >> 13)).wrapping_mul(1274126177); h ^= h >> 16; if (h >> 13) & 1 != 0 { continue; } if !fierce && t != FIRE && t != PLAS && stateOf(t, k, i) == 3 { continue; }
    let lit = fierce || t == PLAS; let mut give = 0.0; let mut rays = 1; if lit { let qc = if t == 0 { 0.25 } else { capAt(t, k, CI.g(i)) }; if fierce { let z = k / 11500.0; let kn = k / (1.0 + 0.072 * (z * z * z - 1.0)).cbrt(); give = (k - kn) * qc; K.s(i, kn); HA.s(tl, 10); } else { give = glowgive(i, x, y, k, w, hh, deut, trit) * 2.0 * qc; } if give <= 0.0 { continue; } rays = ((give / 2000.0) as i32 + 1).min(80); give /= rays as f64; }
    for ray in 0..rays { if ray > 0 { h = (h ^ (h >> 15)).wrapping_mul(1597334677).wrapping_add(ray as u32 * 40503); h ^= h >> 13; }
    let q0 = (h & 63) as i32 * 2; let (mut dx, mut dy, mut px, mut py) = (RAYD.g(q0), RAYD.g(q0 + 1), x as f64 + 0.5, y as f64 + 0.5); let (mut cx, mut cy, mut j, mut out, mut who) = (x, y, -1, false, 0); if lit { let z = (((h >> 6) & 127) as f64 / 127.0 - 0.5) * 0.0982; let v = dx; dx -= dy * z; dy += v * z; } let e = (if t == FIRE && SOOTY.g(A.g(i)) != 0.0 { SOOTY.g(A.g(i)) } else { EMI.g(t) }) * rk * 2.0;
    for _ in 0..if lit && give > 20.0 { 1600 } else { 200 } { px += dx; py += dy; let (x2, y2) = (px.floor() as i32, py.floor() as i32); if x2 < 0 || y2 < 0 || x2 >= w || y2 >= hh { out = true; break; } if x2 == cx && y2 == cy { continue; } let q = y2 * w + x2; let u = T.g(q); if folk != 0 { who = BODYM.g(q); if who != 0 { if who < 255 || lit { break; } who = 0; } }
      if u == 0 || clear(q) { if u == SMOK { h = (h ^ (h >> 15)).wrapping_mul(1597334677); if ((h >> 8) & 255) < 10 { j = q; break; } } cx = x2; cy = y2; continue; }
      if cx == x && cy == y { break; }
      h = (h ^ (h >> 15)).wrapping_mul(1597334677); let luck = ((h >> 8) & 255) as f64; if u == GLASS || u == DIAM { if luck < (k - 700.0) * 0.11 { cx = x2; cy = y2; continue; } j = q; break; }
      if luck < EMI.g(u) * 256.0 { j = q; break; }
      let sx = x2 != cx && !clear(cy * w + x2); let sy = y2 != cy && !clear(y2 * w + cx); if sx || !sy { dx = -dx; } if sy || !sx { dy = -dy; } px = cx as f64 + 0.5; py = cy as f64 + 0.5; }
    if who != 0 { if k > 310.0 { let qa = if t == 0 { 0.25 } else { capAt(t, k, CI.g(i)) }; let f = if lit { give } else { (e * (k * k * k * k - 310f64.powi(4))).min(0.12 * (k - 310.0) * qa) }; if who == 255 { let q = (py.floor() as i32) * w + px.floor() as i32; DUSTQ.s(q, DUSTQ.g(q) + f); } else { DOSEP.s(who, DOSEP.g(who) + f); } if !lit { let own = if t == FIRE && SOOTY.g(A.g(i)) != 0.0 { EMI.g(t) / SOOTY.g(A.g(i)) } else { 1.0 }; K.s(i, gain(t, k, -f * own, CI.g(i)).max(310.0)); if f / qa > 0.02 && HA.g(tl) < 10 { HA.s(tl, 10); } } } continue; }
    if j < 0 && !out { continue; } let kj = if j < 0 { AMB.g(y) } else { K.g(j) }; if kj >= k { continue; } let qa = if t == 0 { 0.25 } else { capAt(t, k, CI.g(i)) }; let qb = if j < 0 { qa } else { capAt(T.g(j), kj, CI.g(j)) }; let mut f = if lit { give } else { e * (k * k * k * k - kj * kj * kj * kj) }; let lim = 0.12 * (k - kj) * if qa < qb { qa } else { qb }; if !lit { if f > lim { f = lim; } if j >= 0 && f > 60.0 * qb { f = 60.0 * qb; } }
    let own = if lit { 0.0 } else if t == FIRE && SOOTY.g(A.g(i)) != 0.0 { EMI.g(t) / SOOTY.g(A.g(i)) } else { 1.0 };
    if j < 0 { if own != 0.0 { K.s(i, gain(t, k, -f * own, CI.g(i)).max(kj)); } } else { let (v, z) = trade(t, k, CI.g(i), T.g(j), kj, CI.g(j), f, own); if own != 0.0 { K.s(i, v); } else if give > 100.0 && A.g(j) == 0 && unsafe { CHAR[T.g(j) as usize & 1023] } != 0 && z > 500.0 && ((h >> 17) & 255) as f64 * 5.0 < give { A.s(j, 6); } K.s(j, z); if f / qb > 0.02 { HA.s(CT.g(CI.g(j)), 10); } } if f / qa > 0.02 && HA.g(tl) < 10 { HA.s(tl, 10); } } } } } }
