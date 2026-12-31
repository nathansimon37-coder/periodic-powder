/* ---------- how a nuclear blast digs ----------
   The same calculation as burstRun in game/burst.js, which explains it: hot gas and blocks of ground, moved by a coarse grid that passes the pressure on. */
#![allow(static_mut_refs)]
use crate::*;
const G0: usize = 2400; const SOFT: f64 = 6e4; const GAM: f64 = 0.4; const AIR: f64 = 0.05; const STIFF: f64 = 0.3; const FRIC: f64 = 0.6; const CRUSH: f64 = 1.5;
const NN: usize = 4900; type A = [f64; NN];
#[repr(C)] struct Work { m: A, mu: A, mw: A, nu: A, nv: A, du: A, dv: A, vr: A, ec: A, mc: A, pg: A, pt: A, pr: A, rt: A, dd: A, dx: A, dy: A, sx: A, sy: A, ea: A, eb: A, g: [[f64; 5]; G0] }
#[no_mangle] pub extern "C" fn burst_run(r2: f64, n: f64, h: f64, gx: f64, gy: f64, gr: f64, e0: f64, gm: f64, gv: f64, time: f64, from: f64, till: f64) -> f64 {
  let (r2, n) = (r2 as usize, n as usize); let n1 = n + 1; if n1 * n1 > NN || r2 > 18000 { return 0.; }
  let w: &mut Work = unsafe { &mut *(BXWK.0 as *mut Work) }; let ps: &mut [[f64; 14]] = unsafe { std::slice::from_raw_parts_mut(BXPB.0 as *mut [f64; 14], r2) }; let wall: &[u8] = unsafe { std::slice::from_raw_parts(BXWL.0 as *const u8, n1 * n1) };
  let (area, lim, far, cells, nodes) = (h * h, n as f64 - 1.001, n as f64 * h, n * n, n1 * n1); 
  if from == 0. { w.dx.fill(0.); w.dy.fill(0.); for q in 0..G0 { let (a, d) = (q as f64 * 2.39996, gr * ((q as f64 + 0.5) / G0 as f64).sqrt()); w.g[q] = [gx + a.cos() * d, gy + a.sin() * d, 0., 0., e0 / G0 as f64]; } }
  let out = |x: f64, y: f64| !(x >= 0. && y >= 0. && x < far && y < far);
  let spot = |x: f64, y: f64| -> (usize, [f64; 4]) { let (a, c) = (x / h, y / h); let (i, j) = (a as usize, c as usize); let (f, g) = (a - i as f64, c - j as f64); (j * n1 + i, [(1. - f) * (1. - g), f * (1. - g), (1. - f) * g, f * g]) };
  let get = |a: &A, k: usize, z: &[f64; 4]| a[k] * z[0] + a[k + 1] * z[1] + a[k + n1] * z[2] + a[k + n1 + 1] * z[3];
  let (mut t, mut steps) = (from, 0);
  while t < till && steps < 900 { steps += 1; let soft = if t < time / 6. { SOFT } else { (SOFT * (-(t - time / 6.) * 3.).exp()).max(4000.) };
    w.m.fill(AIR * area); w.mc.fill(AIR * area); for a in [&mut w.mu, &mut w.mw, &mut w.vr, &mut w.ec, &mut w.pr, &mut w.ea, &mut w.eb] { a.fill(0.); }
    for p in ps.iter() { if out(p[0], p[1]) { continue; } let (k, z) = spot(p[0], p[1]); let m = p[4];
      for (o, s) in [k, k + 1, k + n1, k + n1 + 1].into_iter().zip(z) { let q = s * m; w.m[o] += q; w.mu[o] += q * p[2]; w.mw[o] += q * p[3]; }
      let c = (p[1] / h) as usize * n + (p[0] / h) as usize; let s = p[8]; w.vr[c] += p[5] * s.min(1.); w.mc[c] += m; if s < 1. || p[7] == 0. { w.pr[c] += soft * m * (1. - s) / s.max(0.2); }
      if p[7] == 0. { let q = STIFF * soft * m; w.ea[c] += q * p[9]; w.eb[c] += q * p[10]; } }
    for q in 0..G0 { let p = w.g[q]; if out(p[0], p[1]) { continue; } let (k, z) = spot(p[0], p[1]);
      for (o, s) in [k, k + 1, k + n1, k + n1 + 1].into_iter().zip(z) { let q = s * gm; w.m[o] += q; w.mu[o] += q * p[2]; w.mw[o] += q * p[3]; }
      let (a, c) = ((p[0] / h - 0.5).min(lim).max(0.), (p[1] / h - 0.5).min(lim).max(0.)); let (i, j) = (a as usize, c as usize); let (f, g, k, e) = (a - i as f64, c - j as f64, j * n + i, p[4]);
      w.ec[k] += e * (1. - f) * (1. - g); w.ec[k + 1] += e * f * (1. - g); w.ec[k + n] += e * (1. - f) * g; w.ec[k + n + 1] += e * f * g; w.mc[k] += gm; }
    let mut cm = 0f64; for c in 0..cells { let pg = GAM * w.ec[c] / (area - w.vr[c]).max(area * 0.12); let p = pg + w.pr[c] / area; w.pg[c] = pg; w.pt[c] = p;
      cm = cm.max((1.5 * p.abs() + if w.vr[c] > area * 0.7 { soft * w.mc[c] / area } else { 0. }) / (w.mc[c] / area)); }
    let mut vm = 0f64; for k in 0..nodes { let (u, v) = (w.mu[k] / w.m[k], w.mw[k] / w.m[k]); vm = vm.max(u * u + v * v); w.du[k] = u; w.dv[k] = v; }
    let dt = (till - t + 1e-6).min(0.4 * h / (cm.sqrt() + vm.sqrt())); t += dt;
    for c in 0..cells { let (a, b) = (w.dx[c], w.dy[c]); let d = (a * a + b * b).sqrt(); let q = if w.vr[c] > area * 0.3 && d > 1e-9 { (FRIC * (w.pr[c] / area).max(0.) / d).min(0.12 * w.mc[c] / area * area / dt) } else { 0. };
      w.sx[c] = q * a + w.ea[c] / area; w.sy[c] = q * b + w.eb[c] / area; }
    for j in 0..n1 { for i in 0..n1 { let k = j * n1 + i; let (u0, v0) = (w.du[k], w.dv[k]); if wall[k] != 0 { w.nu[k] = 0.; w.nv[k] = 0.; w.du[k] = -u0; w.dv[k] = -v0; continue; }
      let z = |a: &A| -> [f64; 4] { let (l, r, u, d) = (i > 0, i < n, j > 0, j < n); [if l && u { a[(j - 1) * n + i - 1] } else { 0. }, if r && u { a[(j - 1) * n + i] } else { 0. }, if l && d { a[j * n + i - 1] } else { 0. }, if r && d { a[j * n + i] } else { 0. }] };
      let (p, a, b) = (z(&w.pt), z(&w.sx), z(&w.sy)); let s = 0.5 * h * dt / w.m[k]; let rim = i.min(j).min(n - i).min(n - j) as f64; let sink = if rim < 5. { 1. - 0.35 * (5. - rim) / 5. } else { 1. };
      let u = sink * (u0 + (p[0] + p[2] - p[1] - p[3] - a[0] - a[2] + a[1] + a[3] + b[2] + b[3] - b[0] - b[1]) * s); let v = sink * (v0 + (p[0] + p[1] - p[2] - p[3] + a[0] + a[1] - a[2] - a[3] + b[1] + b[3] - b[0] - b[2]) * s);
      w.nu[k] = u; w.nv[k] = v; w.du[k] = u - u0; w.dv[k] = v - v0; } }
    for j in 0..n { for i in 0..n { let (k, c) = (j * n1 + i, j * n + i); let (a, b) = (&w.nu, &w.nv);
      let (ux, uy, vx, vy) = (a[k + 1] + a[k + n1 + 1] - a[k] - a[k + n1], a[k + n1] + a[k + n1 + 1] - a[k] - a[k + 1], b[k + 1] + b[k + n1 + 1] - b[k] - b[k + n1], b[k + n1] + b[k + n1 + 1] - b[k] - b[k + 1]); let d = (ux + vy) * 0.5 * h;
      w.dd[c] = (d / area).min(0.2 / dt).max(-0.2 / dt); w.dx[c] = (ux - vy) * 0.5 / h; w.dy[c] = (uy + vx) * 0.5 / h; w.rt[c] = if w.ec[c] > 0. { (1. - w.pg[c] * d * dt / w.ec[c]).min(1.6).max(0.6) } else { 1. }; } }
    for p in ps.iter_mut() { if out(p[0], p[1]) { continue; } let (k, z) = spot(p[0], p[1]); let (u, v) = (get(&w.nu, k, &z), get(&w.nv, k, &z)); let c = (p[1] / h) as usize * n + (p[0] / h) as usize; let (pp, s) = (w.pt[c], p[6]);
      p[2] = (1. - 0.008) * (p[2] + get(&w.du, k, &z)) + 0.008 * u; p[3] = (1. - 0.008) * (p[3] + get(&w.dv, k, &z)) + 0.008 * v; if pp > p[11] { p[11] = pp; } if pp < -s * if p[12] > 0. { 1. } else { 0.12 } { p[7] = 1.; }
      if p[7] == 0. { p[9] += w.dx[c] * dt; p[10] += w.dy[c] * dt; let e = (p[9] * p[9] + p[10] * p[10]).sqrt(); let y = STIFF * soft * p[4] / p[5] * e; if p[12] > 0. { if y > s * 0.5 { let z = s * 0.5 / y; p[13] += (1. - z) * e; p[9] *= z; p[10] *= z; if p[13] > p[12] { p[7] = 1.; } } } else if y > s.min(s * 0.4 + FRIC * pp.max(0.)) || pp > s * CRUSH { p[7] = 1.; } }
      p[8] *= 1. + w.dd[c] * dt; if p[7] != 0. { if p[8] > 1.3 { p[8] = 1.3; } p[3] += gv * dt; } p[0] += u * dt; p[1] += v * dt; }
    for q in 0..G0 { let mut p = w.g[q]; if out(p[0], p[1]) { continue; } let (k, z) = spot(p[0], p[1]); let (u, v) = (get(&w.nu, k, &z), get(&w.nv, k, &z)); p[2] = 0.8 * (p[2] + get(&w.du, k, &z)) + 0.2 * u; p[3] = 0.8 * (p[3] + get(&w.dv, k, &z)) + 0.2 * v;
      p[4] *= w.rt[(p[1] / h) as usize * n + (p[0] / h) as usize]; p[0] += u * dt; p[1] += v * dt; w.g[q] = p; } }
  steps as f64 }
