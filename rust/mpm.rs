/* ---------- solids in a hard hit ----------
   What is hit hard is worked out grain by grain: each carries its own speed, stress, heat and damage, and a coarse grid (two cells to a node) passes the pushes on between them (the material point method).
   A step of the world is cut into as many turns as the speed of sound in there asks for. The page may stop after any turn, draw, and go on: that is the slow motion of a hit (game/melee.js).
   Real sound is far too fast to follow. It is slowed down to what still keeps the stretch before something gives way small. */
#![allow(static_mut_refs)]
use crate::{par::par, *};
#[derive(Clone, Copy)] #[repr(C, align(64))] pub struct P { x: f32, y: f32, u: f32, v: f32, c: [f32; 4], s: [f32; 3], j: f32, ep: f32, d: f32, t: f32, m: u8, r: u8, g: u16 }
// density, yield, tensile limit, stretch before it tears, hardening, heat to energy, melting point, 1 for what never gives way, then what is worked out here: pressure and shear stiffness, the stiffness before
#[repr(C)] #[derive(Clone, Copy)] struct M { rho: f32, y: f32, ts: f32, ef: f32, hard: f32, heat: f32, tm: f32, rigid: f32, kk: f32, gg: f32, old: f32, fr: f32, _r: [f32; 4] }
type Q = [f32; 4];
struct S { n: usize, gw: usize, gh: usize, w: f32, h: f32, dt: f32, left: i32, grav: f32, swap: bool, sort: i32, every: i32, rows: usize, bx: [usize; 4], rig: usize }
static mut ST: S = S { n: 0, gw: 0, gh: 0, w: 0., h: 0., dt: 0., left: 0, grav: 0., swap: false, sort: 0, every: 1, rows: 0, bx: [0; 4], rig: 0 };
const TOP: f32 = 420.; // nothing flies faster than this, see VTOP
const BAND: usize = 8; const RIG: usize = 64;
#[derive(Clone, Copy)] struct Rg { m: f32, x: f32, y: f32, u: f32, v: f32, i: f32, l: f32 }
static mut RG: [Rg; RIG] = [Rg { m: 0., x: 0., y: 0., u: 0., v: 0., i: 0., l: 0. }; RIG];
#[inline(always)] fn pt(i: usize) -> &'static mut P { unsafe { &mut *(MPP.0 as *mut P).add(i) } }
#[inline(always)] fn mt(i: usize) -> &'static mut M { unsafe { &mut *(MPM.0 as *mut M).add(i) } }
#[inline(always)] fn node(b: usize, i: usize) -> &'static mut Q { unsafe { &mut *(b as *mut Q).add(i) } }
#[inline(always)] fn wts(f: f32) -> [f32; 3] { [0.5 * (1.5 - f) * (1.5 - f), 0.75 - (f - 1.) * (f - 1.), 0.5 * (f - 0.5) * (f - 0.5)] }
#[inline(always)] fn at(x: f32) -> (usize, f32) { let g = x * 0.5 + 0.5; let b = g as usize; (b, g - b as f32 + 0.5) }
#[inline(always)] fn give(g: usize, gw: usize, p: &P, m: &M, dt: f32) { let ((bx, fx), (by, fy)) = (at(p.x), at(p.y)); let (wx, wy) = (wts(fx), wts(fy)); let ma = m.rho; let mut pr = m.kk * (p.j - 1.); if p.d >= 1. && pr > 0. || m.rigid > 0. { pr = 0.; } let k = -dt * p.j;
  let (a0, a1, a2, a3) = (k * (p.s[0] + pr) + ma * p.c[0], k * p.s[2] + ma * p.c[1], k * p.s[2] + ma * p.c[2], k * (p.s[1] + pr) + ma * p.c[3]);
  for b in 0..3 { let dy = (b as f32 - fy) * 2.; let (ru, rv) = (ma * p.u + a1 * dy, ma * p.v + a3 * dy); for a in 0..3 { let dx = (a as f32 - fx) * 2.; let w = wx[a] * wy[b]; let q = node(g, (by + b) * gw + bx + a); q[0] += w * (ru + a0 * dx); q[1] += w * (rv + a2 * dx); q[2] += w * ma; } } }
#[inline(always)] fn take(g: usize, gw: usize, p: &mut P) { let ((bx, fx), (by, fy)) = (at(p.x), at(p.y)); let (wx, wy) = (wts(fx), wts(fy)); let (mut u, mut v, mut c) = (0f32, 0f32, [0f32; 4]);
  for b in 0..3 { let ey = b as f32 - fy; let (mut ru, mut rv, mut xu, mut xv) = (0f32, 0f32, 0f32, 0f32); for a in 0..3 { let ex = a as f32 - fx; let q = node(g, (by + b) * gw + bx + a); let (nu, nv) = (wx[a] * q[0], wx[a] * q[1]); ru += nu; rv += nv; xu += nu * ex; xv += nv * ex; }
    let z = wy[b]; u += z * ru; v += z * rv; c[0] += z * xu; c[1] += z * ru * ey; c[2] += z * xv; c[3] += z * rv * ey; }
  p.u = u; p.v = v; for z in 0..4 { p.c[z] = c[z] * 2.; } }
#[inline(always)] fn go(p: &mut P, s: &S) { p.x = (p.x + p.u * s.dt).clamp(1.5, s.w - 1.5); p.y = (p.y + p.v * s.dt).clamp(1.5, s.h - 1.5); }
#[inline(always)] fn strain(p: &mut P, m: &M, dt: f32) { let c = p.c; let tr = c[0] + c[3]; let torn = p.d >= 1.; p.j = (p.j * (1. + tr * dt)).clamp(0.4, if torn { 50. } else { 1.6 }); let r = if m.hard > 0. { 0.85 + p.r as f32 * 0.0011765 } else if p.r >= 200 { 5. } else { 0.85 + p.r as f32 * 0.0015 };
  let (kk, gg) = (m.kk, m.gg); let wz = 0.5 * (c[2] - c[1]) * dt; let (a, b, s) = (p.s[0], p.s[1], p.s[2]); let k2 = 2. * gg * dt; let e3 = tr / 3.; let q = 1. - 0.3 * dt; /* what rings on dies away: metal is not a bell for long */
  let s = [q * (a - 2. * wz * s + k2 * (c[0] - e3)), q * (b + 2. * wz * s + k2 * (c[3] - e3)), q * (s + wz * (a - b) + k2 * 0.5 * (c[1] + c[2]))]; p.s = s;
  let sz = s[0] + s[1]; let pr = kk * (p.j - 1.); let e2 = 1.5 * (s[0] * s[0] + s[1] * s[1] + sz * sz + 2. * s[2] * s[2]); let soft = (1. - (p.t - 293.).max(0.) / (m.tm - 293.).max(1.)).clamp(0.02, 1.);
  let y = if torn { ((-pr).max(0.) * m.fr).min(m.y * soft) } else { m.y * r * (1. + m.hard * p.ep.sqrt().min(1.)) * soft };
  if e2 > y * y { let eq = e2.sqrt(); let f = y / eq; let de = (eq - y) / (3. * gg); for z in 0..3 { p.s[z] *= f; } p.ep += de; p.t += 0.9 * y * de * m.heat; if !torn { p.d += de / (m.ef * r * (0.3 + 1.6 * (-1.5 * pr / y.max(1.)).exp()).min(8.)); } }
  if !torn && pr > 0. { let me = 0.5 * (p.s[0] + p.s[1]); let rr = (0.25 * (p.s[0] - p.s[1]).powi(2) + p.s[2] * p.s[2]).sqrt(); if pr + me + rr > m.ts * r * soft { p.d = 1.; } } }
// grains by the band of rows they are in, so that bands with another in between can be worked on at the same time
fn sort(s: &mut S) { let nb = (s.gh / BAND + 2) * 2; s.rows = nb / 2; for b in 0..=s.rows { MPB.s(b as i32, 0); } let band = |p: &P| at(p.y).0 / BAND; let (mut x0, mut x1, mut y0, mut y1) = (f32::MAX, 0f32, f32::MAX, 0f32);
  for i in 0..s.n { let p = pt(i); x0 = x0.min(p.x); x1 = x1.max(p.x); y0 = y0.min(p.y); y1 = y1.max(p.y); let b = band(p) as i32 + 1; MPB.s(b, MPB.g(b) + 1); } for b in 1..=s.rows as i32 { MPB.s(b, MPB.g(b) + MPB.g(b - 1)); }
  for b in 0..s.rows as i32 { MPJ.s(b, MPB.g(b)); } for i in 0..s.n { let b = band(pt(i)) as i32; let k = MPJ.g(b); MPI.s(k, i as i32); MPJ.s(b, k + 1); }
  s.bx = [(at(x0).0).saturating_sub(2), (at(x1).0 + 6).min(s.gw), (at(y0).0).saturating_sub(2), (at(y1).0 + 6).min(s.gh)]; }
fn clear(g: usize, s: &S) { for y in s.bx[2]..s.bx[3] { unsafe { core::ptr::write_bytes(node(g, y * s.gw + s.bx[0]) as *mut Q as *mut u8, 0, (s.bx[1] - s.bx[0]) * 16); } } }
#[inline(always)] fn grids(s: &S) -> (usize, usize) { if s.swap { (MPH.0, MPG.0) } else { (MPG.0, MPH.0) } }
// a new step of the world. Gives how many turns it takes
#[no_mangle] pub extern "C" fn mpm_begin(n: i32, nm: i32) -> i32 { let s = unsafe { &mut ST }; s.n = n as usize; s.w = W() as f32; s.h = H() as f32; s.gw = W() as usize / 2 + 4; s.gh = H() as usize / 2 + 4; s.grav = grav() as f32 * 0.09; s.swap = false;
  let mut vm = 0f32; let mut used = [false; 128]; s.rig = 0; for i in 0..s.n { let p = pt(i); let e = p.u * p.u + p.v * p.v; if !(e < TOP * TOP) { let k = if e.is_finite() { TOP / e.sqrt() } else { p.c = [0.; 4]; p.s = [0.; 3]; p.j = 1.; if !p.u.is_finite() { p.u = 0.; } if !p.v.is_finite() { p.v = 0.; } 0. }; p.u *= k; p.v *= k; for z in p.c.iter_mut() { *z *= k; } } vm = vm.max(p.u * p.u + p.v * p.v); used[p.m as usize & 127] = true; if mt(p.m as usize).rigid > 0. { s.rig = 1; } } vm = vm.sqrt(); let mut cm = 1f32;
  for z in 0..nm as usize { let m = mt(z); m.old = m.kk; if m.rigid > 0. { continue; } let c = (2.5 * vm).max((40. * m.y.min(m.ts * 3.) / m.rho).sqrt()).max(20.).min(1500.); m.kk = m.rho * c * c; m.gg = m.kk * 0.4; if used[z] { cm = cm.max(c * 1.24); } }
  for i in 0..s.n { let p = pt(i); let m = mt(p.m as usize); if m.rigid > 0. { p.j = 1.; p.s = [0.; 3]; } else if m.old > 0. && m.old != m.kk && (p.d < 1. || p.j < 1.) { /* stiffer: the pressure stays. Softer: the energy stays, or what is squeezed would spring back harder than it was pressed, step after step */ let r = m.old / m.kk; p.j = (1. + (p.j - 1.) * if r > 1. { r.sqrt() } else { r }).clamp(0.4, 1.6); if r > 1. { let k = 1. / r.sqrt(); for z in p.s.iter_mut() { *z *= k; } } } }
  let k = ((cm + vm) / 2. / 0.55).ceil().max(4.); s.dt = 1. / k; s.left = k as i32; s.every = ((2.5 * k / vm.max(0.1)) as i32).clamp(1, 24); s.sort = 0; sort(s);
  clear(s_g(s), s); for i in 0..s.n { let p = pt(i); give(MPG.0, s.gw, p, mt(p.m as usize), s.dt); } s.left }
fn s_g(s: &S) -> usize { grids(s).0 }
#[no_mangle] pub extern "C" fn mpm_run(turns: i32) -> i32 { let s = unsafe { &mut ST }; for _ in 0..turns { if s.left <= 0 { break; } s.left -= 1; turn(s); } s.left }
fn turn(s: &mut S) { let (g, h) = grids(s); let gw = s.gw; let sr: &S = unsafe { &*(s as *const S) }; let gv = sr.grav * sr.dt; let b0 = sr.bx[2] / BAND; let nb = (sr.bx[3] + BAND - 1) / BAND - b0;
  par(nb as i32, &|b| { let b = b0 + b as usize; for y in (b * BAND).max(sr.bx[2])..(b * BAND + BAND).min(sr.bx[3]) { for x in sr.bx[0]..sr.bx[1] { let i = y * gw + x; *node(h, i) = [0.; 4]; let q = node(g, i); if q[2] <= 0. { continue; } let k = 1. / q[2]; q[0] *= k; q[1] = q[1] * k + gv;
    let w = MPS.g(i as i32); if w == 1 { *q = [0.; 4]; } else if w > 1 { /* something else that stands still: it can be slid along and left, not entered */ let a = (w - 2) as f32 * 0.392699; let (nx, ny) = (a.cos(), a.sin()); let d = q[0] * nx + q[1] * ny; if d < 0. { let (tx, ty) = (q[0] - d * nx, q[1] - d * ny); let l = (tx * tx + ty * ty).sqrt(); let f = if l > 1e-6 { (1. + 0.3 * d / l).max(0.) } else { 0. }; q[0] = tx * f; q[1] = ty * f; } } } } });
  if s.sort == 0 { let old = s.bx; sort(s); for y in s.bx[2]..s.bx[3] { for x in s.bx[0]..s.bx[1] { if x < old[0] || x >= old[1] || y < old[2] || y >= old[3] { *node(h, y * gw + x) = [0.; 4]; *node(g, y * gw + x) = [0.; 4]; } } } s.sort = s.every; } s.sort -= 1; let sr: &S = unsafe { &*(s as *const S) };
  if s.rig > 0 { rigid(sr, g, h); }
  for odd in 0..2 { par(((sr.rows + 1 - odd) / 2) as i32, &|b| { let b = b * 2 + odd as i32; for k in MPB.g(b)..MPB.g(b + 1) { let p = pt(MPI.g(k) as usize); let m = mt(p.m as usize); if m.rigid > 0. { continue; } take(g, gw, p); go(p, sr); strain(p, m, sr.dt); give(h, gw, p, m, sr.dt); } }); }
  s.swap = !s.swap; }
// what no force here can bend moves as one
fn rigid(s: &S, g: usize, h: usize) { let r = unsafe { &mut RG }; for q in r.iter_mut() { *q = Rg { m: 0., x: 0., y: 0., u: 0., v: 0., i: 0., l: 0. }; }
  for i in 0..s.n { let p = pt(i); let m = mt(p.m as usize); if m.rigid <= 0. { continue; } take(g, s.gw, p); let q = &mut r[p.g as usize % RIG]; q.m += m.rho; q.x += m.rho * p.x; q.y += m.rho * p.y; q.u += m.rho * p.u; q.v += m.rho * p.v; }
  for q in r.iter_mut() { if q.m > 0. { let k = 1. / q.m; q.x *= k; q.y *= k; q.u *= k; q.v *= k; } }
  for i in 0..s.n { let p = pt(i); let m = mt(p.m as usize); if m.rigid <= 0. { continue; } let q = &mut r[p.g as usize % RIG]; let (a, b) = (p.x - q.x, p.y - q.y); q.i += m.rho * (a * a + b * b + 0.17); q.l += m.rho * (a * p.v - b * p.u); }
  for i in 0..s.n { let p = pt(i); let m = mt(p.m as usize); if m.rigid <= 0. { continue; } let q = &r[p.g as usize % RIG]; let w = q.l / q.i; let (a, b) = (p.x - q.x, p.y - q.y); let t = w * s.dt; let (sn, cs) = (t.sin(), t.cos()); p.u = q.u - w * b; p.v = q.v + w * a; p.c = [0., -w, w, 0.]; p.x = (q.x + q.u * s.dt + cs * a - sn * b).clamp(1.5, s.w - 1.5); p.y = (q.y + q.v * s.dt + sn * a + cs * b).clamp(1.5, s.h - 1.5); give(h, s.gw, p, m, s.dt); } }
