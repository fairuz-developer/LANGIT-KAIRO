// Gerak badan buatan untuk laga: kuda-kuda silek, pukulan, tendangan, tangkisan, terpukul, jatuh, ditahan.
// Semua ditulis di atas klip berjalan/berdiri lewat aim() dan ik() milik Person.
import { THREE, V3, clamp, damp, smooth } from './core.js';
const F = new V3(), L = new V3(), T = new V3(), O = new V3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(); let k = 1;
const at = (f, t, l) => new V3().copy(O).addScaledVector(F, f * k).addScaledVector(T, t * k).addScaledVector(L, l * k), ke = (f, t, l) => new V3().addScaledVector(F, f).addScaledVector(T, t).addScaledVector(L, l);
// putar tulang di sumbu dunia
function turn(p, n, ax, a) { const B = p.b[n]; if (!B || Math.abs(a) < 1e-4) return; B.parent.getWorldQuaternion(q0); B.getWorldQuaternion(q1).premultiply(q2.setFromAxisAngle(ax, a)); B.quaternion.copy(q0.invert().multiply(q1)); B.updateMatrixWorld(true); }
// campur pose dengan klip sebanyak w
function mix(p, ns, w, fn) { if (w <= .004) return; const s = ns.map(n => p.b[n].quaternion.clone()); fn(); if (w < .996) { ns.forEach((n, i) => { const B = p.b[n], e = B.quaternion.clone(); B.quaternion.copy(s[i]).slerp(e, w); }); p.b[ns[0]].updateMatrixWorld(true); } }
const arm = (p, s, w, t, pole) => mix(p, [s + '_UpperArm', s + '_Forearm'], w, () => p.ik(s + '_UpperArm', s + '_Forearm', t, pole));
// kaki: telapak tetap datar setelah IK
function leg(p, s, w, t, pole, flat = 1) { const f = p.b[s + '_Foot'], r = f.getWorldQuaternion(new THREE.Quaternion()); mix(p, [s + '_Thigh', s + '_Calf'], w, () => p.ik(s + '_Thigh', s + '_Calf', t, pole)); if (flat) { p.b[s + '_Calf'].getWorldQuaternion(q0); const e = q0.invert().multiply(r); f.quaternion.slerp(e, flat * w); f.updateMatrixWorld(true); } }
function fist(p, s, w) { if (w < .02) return; for (let i = 1; i < 5; i++) for (const j of ['', '1', '2']) { const b = p.b[s + '_Finger' + i + j]; if (b) b.quaternion.multiply(q2.setFromAxisAngle(Z, -(j ? 1.45 : 1.15) * w)); } const a = p.b[s + '_Finger01']; if (a) a.quaternion.multiply(q2.setFromAxisAngle(Z, -.7 * w)); }
const Z = new V3(0, 0, 1);
export const MOVES = { kanan: { T: .44, hit: .13, r: 1.55, d: 12 }, kiri: { T: .40, hit: .12, r: 1.5, d: 10 }, tendang: { T: .74, hit: .27, r: 1.85, d: 24 }, sergap: { T: 1.0, hit: .22, r: 2.6, d: 30 }, rebut: { T: .7, hit: .2, r: 1.3, d: 0 }, kunci: { T: 1.05, hit: .34, r: 1.7, d: 38 } };
export const rig = () => ({ g: 0, G: 0, mv: null, t: 0, hurt: 0, hs: 1, fall: 0, down: 0, dir: -1, tied: 0, Tied: 0, blk: 0, Blk: 0, bag: 0, limp: 0, stun: 0, v: 0, bow: 0 });
// majukan keadaan; kembalikan true bila masih perlu pose
export function maju(r, dt) {
  r.g = damp(r.g, r.G, 9, dt); r.tied = damp(r.tied, r.Tied, 7, dt); r.blk = damp(r.blk, r.Blk, 22, dt); r.hurt = Math.max(0, r.hurt - dt); if (r.mv) { r.t += dt; if (r.t >= MOVES[r.mv].T) r.mv = null; }
  const s = r.down ? 1 : 0, sp = r.down ? 2.5 : 1.25; r.fall = clamp(r.fall + Math.sign(s - r.fall) * Math.min(Math.abs(s - r.fall), dt * sp)); r.wob = (r.wob || 0) + dt; return r.g > .01 || r.tied > .01 || r.blk > .01 || r.hurt > 0 || r.mv || r.fall > 0 || r.bag || r.stun > 0;
}
export function silat(p) {
  const r = p.f; if (!r) return; k = p.L.H / .895 * p.g.scale.x; const fall = r.fall, e = r.down ? 1 - Math.pow(1 - fall, 2.2) : smooth(0, 1, fall), mv = r.mv, t = r.t, M = mv && MOVES[mv];
  let tilt = r.dir * e * 1.52, lift = e * (r.dir < 0 ? .13 : .16); if (mv === 'sergap') { const s = smooth(0, .2, t) * (1 - smooth(.55, 1, t)); tilt = 1.02 * s; lift = -.02 + .16 * s * (1 - s) * 4; }
  p.g.rotation.x = tilt; p.b.Root.position.y -= .075 * k * Math.max(r.g, r.blk) * (1 - e); if (r.stun > 0) p.b.Root.position.y -= .05 * k; const mid = Math.sin(clamp(fall) * Math.PI) * (r.down ? .5 : 1); if (mid > .02) p.b.Root.position.y -= .26 * k * mid; p.g.updateMatrixWorld(true); if (Math.abs(lift) > .002) { p.g.getWorldQuaternion(q0); p.b.Root.position.add(O.set(0, lift * k / p.g.scale.x, 0).applyQuaternion(q0.invert())); p.g.updateMatrixWorld(true); }
  p.g.matrixWorld.extractBasis(L, T, F); L.normalize(); T.normalize(); F.normalize(); O.setFromMatrixPosition(p.g.matrixWorld); const up = 1 - e, g = Math.max(r.g, mv && mv !== 'rebut' ? 1 : 0) * up;
  // --- kaki
  const st = g * (1 - smooth(.4, 1.6, r.v)), kick = mv === 'tendang' ? smooth(.04, .27, t) * (1 - smooth(.38, .68, t)) : 0, lock = mv === 'kunci' ? smooth(.12, .34, t) * (1 - smooth(.6, 1.0, t)) : 0;
  if (st > .02 || kick > .01) { const fl = .10; leg(p, 'L', st, at(.21, fl, .12), ke(1, .1, .25)); if (kick > .01) { const a = smooth(.04, .16, t), b = smooth(.14, .27, t); leg(p, 'R', Math.max(st, kick), at(-.22 + a * .42 + b * .62 * kick, fl + (a * .62 + b * .22) * kick, -.13 + .10 * kick), ke(1, .5, -.1), 1 - kick); } else leg(p, 'R', st, at(-.24, fl, -.15), ke(1, .1, -.45)); }
  if (mid > .02 && !r.down) for (const [s, i] of [['L', 1], ['R', -1]]) leg(p, s, mid, at(.12 * i + .1, .1, .14 * i), ke(1, .3, .3 * i));
  if (e > .3) { const w = smooth(.3, 1, e); if (r.dir < 0) { mix(p, ['L_Thigh', 'L_Calf'], w * .9, () => { p.aim('L_Thigh', ke(.62, -.78, .22), F); p.aim('L_Calf', ke(-.62, -.78, .05), F); }); mix(p, ['R_Thigh', 'R_Calf'], w * .9, () => { p.aim('R_Thigh', ke(.05, -.98, -.28), F); p.aim('R_Calf', ke(-.06, -.99, -.12), F); }); } }
  if (mv === 'sergap') { const w = smooth(0, .18, t) * (1 - smooth(.6, 1, t)); mix(p, ['L_Thigh', 'L_Calf'], w, () => { p.aim('L_Thigh', ke(.5, -.86, .1), F); p.aim('L_Calf', ke(-.4, -.9, 0), F); }); mix(p, ['R_Thigh', 'R_Calf'], w, () => { p.aim('R_Thigh', ke(-.35, -.94, -.1), F); p.aim('R_Calf', ke(-.5, -.86, 0), F); }); }
  // --- badan
  const ex = M ? smooth(0, M.hit, t) * (1 - smooth(M.hit + .07, M.T, t)) : 0, tw = (mv === 'kanan' ? .62 : mv === 'kiri' ? -.40 : mv === 'kunci' ? .5 : mv === 'rebut' ? .5 : 0) * ex, h = r.hurt > 0 ? Math.sin(clamp(r.hurt / .36) * Math.PI * .5) : 0;
  turn(p, 'Spine', T, tw * .55 - g * .22); turn(p, 'Spine1', T, tw * .45 - g * .14); turn(p, 'Spine', L, .13 * g + ex * (mv === 'kanan' || mv === 'kiri' ? .12 : mv === 'rebut' ? .35 : 0) - kick * .42 - h * .42 - r.blk * .08 + lock * .3); if (h) { turn(p, 'Spine1', T, h * .5 * r.hs); turn(p, 'Head', L, -h * .35); turn(p, 'Head', T, h * .55 * r.hs); }
  turn(p, 'Neck', T, -(tw * .8) + g * .32); if (r.stun > 0) { turn(p, 'Spine', L, .28); turn(p, 'Spine', F, Math.sin(r.wob * 5) * .12); turn(p, 'Head', L, .35); } if (r.tied > .02) { turn(p, 'Spine1', L, .10 * r.tied); turn(p, 'Head', L, .42 * r.tied); }
  // --- lengan
  const dn = ke(-.15, -1, 0), gl = g * (1 - h * .6); let lt = at(.40, 1.36, .13), rt = at(.27, 1.31, -.13), wl = gl, wr = gl;
  if (r.blk > .02 && !mv) { lt = lt.lerp(at(.30, 1.50, .075), r.blk); rt = rt.lerp(at(.27, 1.47, -.075), r.blk); wl = Math.max(wl, r.blk * up); wr = Math.max(wr, r.blk * up); }
  if (mv === 'kanan') { rt.lerp(at(.74, 1.43, .02), ex); lt.lerp(at(.22, 1.30, .17), ex); } else if (mv === 'kiri') { lt.lerp(at(.72, 1.44, -.01), ex); rt.lerp(at(.20, 1.30, -.16), ex); } else if (mv === 'tendang') { lt.lerp(at(.10, 1.30, .42), kick); rt.lerp(at(-.12, 1.10, -.38), kick); }
  else if (mv === 'rebut') { rt = at(.18 + .5 * ex, 1.05, -.30 + .1 * ex); wr = ex; } else if (mv === 'sergap') { const w = smooth(0, .18, t) * (1 - smooth(.6, .95, t)); lt = at(.72, 1.25, .16); rt = at(.72, 1.25, -.16); wl = wr = w; } else if (mv === 'kunci') { lt.lerp(at(.55, 1.12, .10), lock); rt.lerp(at(.50, .92, -.05), lock); }
  if (wl > .01) arm(p, 'L', wl, lt, ke(-.1, -.9, .42)); if (wr > .01) arm(p, 'R', wr, rt, ke(-.1, -.9, -.42)); const fw = Math.max(g, r.blk * up); fist(p, 'L', fw * .95); fist(p, 'R', fw * .95);
  if (r.bag && !mv && e < .1) { arm(p, 'L', .9, at(.20, 1.02, .10), ke(-.6, -.7, .5)); fist(p, 'L', .6); }
  if (r.tied > .01) { arm(p, 'L', r.tied, at(-.17, .93, .03), ke(-.7, .1, .8)); arm(p, 'R', r.tied, at(-.19, .91, -.03), ke(-.7, .1, -.8)); }
  if (e > .05) { const w = smooth(.05, .6, e); if (r.dir < 0) { arm(p, 'L', w, at(.02, 1.12, .62), ke(-1, -.4, .2)); arm(p, 'R', w, at(.24, 1.02, -.18), ke(-.2, -.6, -1)); } else { arm(p, 'L', w, at(-.02, 1.62, .34), ke(.2, -.3, 1)); arm(p, 'R', w, at(-.02, 1.42, -.46), ke(.2, -.3, -1)); turn(p, 'Head', T, w * .7); } }
}
