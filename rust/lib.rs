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
mod air; mod flow; mod motion; mod water; mod fluid; mod paint; mod bodies; mod soft; mod time; mod pull; mod par; mod mpm; pub use motion::*; pub use pull::{felt, slump, field, pulling, way};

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

#[no_mangle] pub extern "C" fn heat() { let airC = if AIRM() != 0.0 { 0.045 } else { 0.0 }; let AQ = 0.25; let (w, h, tw) = (W(), H(), TW()); let flowing = vflowing() != 0.0; let FIRE = vFIRE() as i32; let (gr, tk) = (grav(), tick() as i32);
  for y in 0..h { let row = (y >> 4) * tw; let up = y > 15 && (y & 15) == 0; for a in 0..tw { let t0 = row + a; if !(HRUN.g(t0) != 0 || a > 0 && HRUN.g(t0 - 1) != 0 || up && HRUN.g(t0 - tw) != 0) { continue; }
    let e = w.min((a << 4) + 16) + y * w; for i in y * w + (a << 4)..e { let t = T.g(i); QH.s(i, if t != 0 { capAt(t, K.g(i), CI.g(i)) } else { AQ }); } } }
  for y in 0..h { let row = (y >> 4) * tw; let amb = AMB.g(y); let last = y == h - 1; for a in 0..tw { let tl = row + a; if HRUN.g(tl) == 0 { continue; } let mut m = 0.0f64; let x1 = w.min((a << 4) + 16);
    for x in a << 4..x1 { let i = y * w + x; let t = T.g(i); let c = coAt(t, K.g(i), CI.g(i), airC); let mut k = K.g(i); let k0 = k; let qa = QH.g(i);
      if c != 0.0 { for (ok, j) in [(x < w - 1, i + 1), (!last, i + w)] { if ok { let d = k - K.g(j); if d != 0.0 { let u = T.g(j); let e = coAt(u, K.g(j), CI.g(j), airC); if e != 0.0 { let qb = QH.g(j); let lim = 0.35 * if qa < qb { qa } else { qb };
        let mut f = (if c < e { c } else { e }) * 0.9; if c == 0.015 && e > c || e == 0.015 && c > e { let kj = K.g(j); if (if k < kj { k } else { kj }) < boilAt(vWATER() as i32, LP.g(CI.g(i))) - WB.g(vWATER() as i32) { let o = if c > e { c } else { e }; f = (if o < 0.3 { o } else { 0.3 }) * 0.9; } } if f > lim { f = lim; } f *= d; k -= f / qa; K.add(j, f / qb); } } } } }
      if t != 0 && !last && gr != 0.0 && (x + y + tk) & 1 != 0 && T.g(i + w) == t { let j = i + w; let d = (K.g(j) as f64 - k) * gr; if d > 0.5 && stateOf(t, k, i) == 2 && stateOf(t, K.g(j), j) == 2 && runny(t, k) > 0.5 { let v = K.g(j); K.s(j, k); k = v; } }
      if t == 0 && !last && gr != 0.0 && (x + y + tk) & 1 != 0 && T.g(i + w) == 0 && SHUT.g(CI.g(i)) != 0 { let j = i + w; if (K.g(j) as f64 - k) * gr > 1.0 { let v = K.g(j); K.s(j, k); k = v; } }
      if t == 0 { if SHUT.g(CI.g(i)) == 0 { k += (amb + (if flowing { TF.g(CI.g(i)) } else { 0.0 }) - k) * 0.06; } } else if flowing && PH.g(t) == 3 && t != FIRE { let h = TF.g(CI.g(i)); if h > 2.0 || h < -2.0 { k += (amb + h - k) * 0.05; } }
      let g = k - k0; if g > m { m = g; } else if -g > m { m = -g; } K.s(i, if k > 15000.0 { 15000.0 } else if k < 1.0 { 1.0 } else { k }); }
    if m > 0.04 { HA.s(tl, 10); } } } }

// heat as light, see radiate in the page
#[inline(always)] fn clear(j: i32) -> bool { T.g(j) == 0 || stateOf(T.g(j), K.g(j), j) == 3 }
#[no_mangle] pub extern "C" fn radiate(rk: f64) { let (w, hh, tw, tk) = (W(), H(), TW(), tick() as i32); let (FIRE, PLAS, SMOK, GLASS, DIAM) = (vFIRE() as i32, vPLAS() as i32, vSMOK() as i32, vGLASS() as i32, vDIAM() as i32);
  for y in 0..hh { let row = (y >> 4) * tw; for a in 0..tw { let tl = row + a; if HRUN.g(tl) == 0 { continue; } let x1 = w.min((a << 4) + 16); for x in a << 4..x1 { let i = y * w + x; let k = K.g(i); if k < 480.0 { continue; } let t = T.g(i); if t == 0 || !(EMI.g(t) > 0.0) { continue; }
    let mut h = (i as u32).wrapping_mul(374761393).wrapping_add((tk as u32).wrapping_mul(668265263)); h = (h ^ (h >> 13)).wrapping_mul(1274126177); h ^= h >> 16; if (h >> 13) & 1 != 0 { continue; } if t != FIRE && t != PLAS && stateOf(t, k, i) == 3 { continue; }
    let q0 = (h & 63) as i32 * 2; let (mut dx, mut dy, mut px, mut py) = (RAYD.g(q0), RAYD.g(q0 + 1), x as f64 + 0.5, y as f64 + 0.5); let (mut cx, mut cy, mut j, mut out) = (x, y, -1, false); let e = EMI.g(t) * rk * 2.0;
    for _ in 0..200 { px += dx; py += dy; let (x2, y2) = (px.floor() as i32, py.floor() as i32); if x2 < 0 || y2 < 0 || x2 >= w || y2 >= hh { out = true; break; } if x2 == cx && y2 == cy { continue; } let q = y2 * w + x2; let u = T.g(q);
      if u == 0 || clear(q) { if u == SMOK { h = (h ^ (h >> 15)).wrapping_mul(1597334677); if ((h >> 8) & 255) < 10 { j = q; break; } } cx = x2; cy = y2; continue; }
      if cx == x && cy == y { break; }
      h = (h ^ (h >> 15)).wrapping_mul(1597334677); let luck = ((h >> 8) & 255) as f64; if u == GLASS || u == DIAM { if luck < (k - 700.0) * 0.11 { cx = x2; cy = y2; continue; } j = q; break; }
      if luck < EMI.g(u) * 256.0 { j = q; break; }
      let sx = x2 != cx && !clear(cy * w + x2); let sy = y2 != cy && !clear(y2 * w + cx); if sx || !sy { dx = -dx; } if sy || !sx { dy = -dy; } px = cx as f64 + 0.5; py = cy as f64 + 0.5; }
    if j < 0 && !out { continue; } let kj = if j < 0 { AMB.g(y) } else { K.g(j) }; if kj >= k { continue; } let qa = capAt(t, k, CI.g(i)); let qb = if j < 0 { qa } else { capAt(T.g(j), kj, CI.g(j)) }; let mut f = e * (k * k * k * k - kj * kj * kj * kj); let lim = 0.12 * (k - kj) * if qa < qb { qa } else { qb }; if f > lim { f = lim; } if j >= 0 && f > 60.0 * qb { f = 60.0 * qb; }
    if t == PLAS { f = f.min(0.024 * k * qa); } else { K.s(i, k - f / qa); } if j >= 0 { K.s(j, kj + f / qb); if f / qb > 0.02 { HA.s(CT.g(CI.g(j)), 10); } } if f / qa > 0.02 && HA.g(tl) < 10 { HA.s(tl, 10); } } } } }
