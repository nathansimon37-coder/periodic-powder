// Going back in time: compares the world with a copy of how it was, tile by tile, and writes down the old contents of what changed (see time.js)
use crate::*;
const SIZE: [usize; 9] = [1, 1, 1, 1, 1, 2, 4, 4, 2];
#[inline(always)] unsafe fn at<T>(base: usize, i: usize) -> *mut T { (base as *mut T).add(i) }
#[inline(always)] fn pace(v: f32) -> i8 { let q = v * 14.0; if q > 127.0 { 127 } else if q < -127.0 { -127 } else { (if q < 0.0 { q - 0.5 } else { q + 0.5 }) as i8 } }
#[no_mangle] pub extern "C" fn tmcopy() { unsafe { let n = (W() * H()) as usize; for (a, b, z) in [(map::T.0, TMT.0, 1), (C.0, TMC.0, 1), (F.0, TMF.0, 1), (A.0, TMA.0, 1), (MELT.0, TMM.0, 1), (B.0, TMB.0, 2), (K.0, TMK.0, 4), (L.0, TML.0, 4)] { core::ptr::copy_nonoverlapping(a as *const u8, b as *mut u8, n * z); }
  for i in 0..n { *at::<i8>(TMV.0, i * 2) = pace(*at::<f32>(VX.0, i)); *at::<i8>(TMV.0, i * 2 + 1) = pace(*at::<f32>(VY.0, i)); } } }
// returns how many notes were written to TMREC (tile, field, place in TMBUF); the bytes used go into slot 63
#[no_mangle] pub extern "C" fn tmtake(full: i32) -> i32 { let (w, h, tw) = (W() as usize, H() as usize, TW() as usize); let th = (h + 15) / 16; let (mut used, mut m) = (0usize, 0);
  let f = [(map::T.0, TMT.0), (C.0, TMC.0), (F.0, TMF.0), (A.0, TMA.0), (MELT.0, TMM.0), (B.0, TMB.0), (K.0, TMK.0), (L.0, TML.0)]; let buf = TMBUF.0;
  unsafe { for t in 0..tw * th { if full == 0 && *at::<u8>(TMD.0, t) == 0 { continue; } *at::<u8>(TMD.0, t) = 0; let (x0, y0) = (t % tw * 16, t / tw * 16); let (x1, y1) = (w.min(x0 + 16), h.min(y0 + 16)); let wide = x1 - x0;
    for z in 0..9 { let s = SIZE[z]; let mut diff = false;
      if z == 8 { 'v: for y in y0..y1 { for i in y * w + x0..y * w + x1 { if pace(*at::<f32>(VX.0, i)) != *at::<i8>(TMV.0, i * 2) || pace(*at::<f32>(VY.0, i)) != *at::<i8>(TMV.0, i * 2 + 1) { diff = true; break 'v; } } } }
      else if z == 6 { 'k: for y in y0..y1 { for i in y * w + x0..y * w + x1 { let d = *at::<f32>(K.0, i) - *at::<f32>(TMK.0, i); if d > 0.6 || d < -0.6 { diff = true; break 'k; } } } }
      else { for y in y0..y1 { let o = (y * w + x0) * s; if core::slice::from_raw_parts((f[z].0 + o) as *const u8, wide * s) != core::slice::from_raw_parts((f[z].1 + o) as *const u8, wide * s) { diff = true; break; } } }
      if !diff { continue; } TMREC.s(m, t as i32); TMREC.s(m + 1, z as i32); TMREC.s(m + 2, used as i32); m += 3;
      for y in y0..y1 { let i = y * w + x0; if z == 8 { core::ptr::copy_nonoverlapping((TMV.0 + i * 2) as *const u8, (buf + used) as *mut u8, wide * 2); for q in i..i + wide { *at::<i8>(TMV.0, q * 2) = pace(*at::<f32>(VX.0, q)); *at::<i8>(TMV.0, q * 2 + 1) = pace(*at::<f32>(VY.0, q)); } }
        else { core::ptr::copy_nonoverlapping((f[z].1 + i * s) as *const u8, (buf + used) as *mut u8, wide * s); core::ptr::copy_nonoverlapping((f[z].0 + i * s) as *const u8, (f[z].1 + i * s) as *mut u8, wide * s); } used += wide * s; }
      used = (used + 3) & !3; } } } setv(63, used as f64); m }
