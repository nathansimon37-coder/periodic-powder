/* ---------- more cores ----------
   The page may start helpers, each with this same core on the same memory (game/cores.js). par(n, f) does f(0) .. f(n - 1), in any order and at the same time, and comes back when all are done. Without helpers it does them itself, one after the other. The page writes into USE whether they are to be used (1), or not (0); -1 is for the tests, it goes backwards, which must not change anything.
   Whoever is free takes the next number: LEFT counts down, and whoever takes it from v to v - 1 does number v - 1. JOB is written before LEFT and only changes once everything taken is DONE, so a helper that looks in late can never mix two jobs up. */
use core::sync::atomic::{AtomicI32, Ordering::*};
use crate::{F64, VARS};
const AT: usize = VARS + 8192;
pub const PSUM: F64 = F64(AT + 1024); // what each strip found, side by side
#[inline(always)] fn cell(k: usize) -> &'static AtomicI32 { unsafe { &*((AT + k * 64) as *const AtomicI32) } }
const HOT: usize = 0; const LEFT: usize = 1; const DONE: usize = 2; const USE: usize = 5;
const JOB: *mut &'static dyn Fn(i32) = (AT + 4 * 64) as *mut _;
#[inline(always)] fn take() -> i32 { let c = cell(LEFT); let mut v = c.load(Relaxed); while v > 0 { match c.compare_exchange_weak(v, v - 1, AcqRel, Relaxed) { Ok(_) => return v - 1, Err(q) => v = q } } -1 }
pub fn par(n: i32, f: &dyn Fn(i32)) { if n < 2 || cell(USE).load(Relaxed) == 0 { for q in 0..n { f(q); } return; } if cell(USE).load(Relaxed) < 0 { for q in (0..n).rev() { f(q); } return; }
  unsafe { *JOB = core::mem::transmute(f); } cell(DONE).store(0, Relaxed); cell(LEFT).store(n, Release); loop { let q = take(); if q < 0 { break; } f(q); cell(DONE).fetch_add(1, AcqRel); } while cell(DONE).load(Acquire) < n { core::hint::spin_loop(); } }
// a helper stays in here as long as there is liquid to work out, then the page lets it sleep
#[no_mangle] pub extern "C" fn help() { while cell(HOT).load(Acquire) != 0 { let q = take(); if q >= 0 { let f = unsafe { *JOB }; f(q); cell(DONE).fetch_add(1, AcqRel); } else { core::hint::spin_loop(); } } }
