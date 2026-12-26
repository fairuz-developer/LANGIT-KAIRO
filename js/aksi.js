// Laga lawan haromi: kejar, sergap, pukul, tangkis, kuncian, lalu serahkan ke polisi. Tanpa darah, tanpa senjata.
import { THREE, V3, U, clamp, lerp, damp, dampA, wrapA, parts, Box, M4, std } from './core.js';
import { RX, RZ, NX, NZ, blockRect, groundY } from './city.js';
import { SPEED } from './people.js';
import { rig, maju, silat, MOVES } from './silat.js';
const o = {}, v = new V3(), PI = Math.PI;
// tiga kemampuan yang bisa dipilih & dinaikkan
export const SKILL = {
  cepat: ['Kaki Cepat', 'Lari lebih kencang dan lebih mudah menyergap haromi yang kabur.', ['Lari biasa', 'Lari +6%', 'Lari +12%, sergap dari jarak 3 m', 'Lari +18%, sergap dari jarak 3,5 m']],
  pintar: ['Otak Encer', 'Lebih jeli membaca petunjuk, menjawab soal, dan membujuk orang.', ['Tanpa bantuan', 'Satu jawaban salah dicoret di soal', 'Pilihan bijak terbuka saat bicara, petunjuk lebih jelas', 'Haromi bisa dibujuk menyerah, upah +20%']],
  kuat: ['Tangan Kuat', 'Pukulan lebih mantap dan badan lebih tahan saat melawan haromi.', ['Tenaga biasa', 'Tenaga +20%, badan +20', 'Tenaga +40%, badan +40, tangkisan lebih kokoh', 'Tenaga +60%, badan +60, kuncian menjatuhkan dua orang']],
};
const JENIS = { copet: { hp: 56, d: 7, jeda: 2.1, blok: 0, anc: .58 }, preman: { hp: 82, d: 9, jeda: 1.8, blok: .18, anc: .52 }, jago: { hp: 108, d: 11, jeda: 1.5, blok: .3, anc: .46 }, bos: { hp: 230, d: 14, jeda: 1.15, blok: .34, anc: .42 } };
const TEBAK = ['BAK!', 'BUK!', 'DUG!', 'PLAK!'], GERTAK = ['Minggir, anak kitab!', 'Jangan ikut campur!', 'Mau jadi pahlawan, ya?', 'Pulang sana, belajar!'], AMPUN = ['Khalas! Khalas! Ampun!', 'Cukup, ya {basha|anisah}! Saya menyerah!', 'Aduh… belajar silat di mana kamu?'];
export function tasKecil(c = 0x8c2f39) { const m = new THREE.Mesh(parts([[Box(.27, .19, .09), M4(0, -.17, 0), c], [Box(.28, .05, .1), M4(0, -.09, 0), 0x5a1c24], [Box(.03, .03, .11), M4(0, -.12, 0), 0xe0b04a], [Box(.014, .12, .014), M4(-.1, -.03, 0), 0x3a1218], [Box(.014, .12, .014), M4(.1, -.03, 0), 0x3a1218], [Box(.21, .014, .014), M4(0, .03, 0), 0x3a1218]]), std({ vertexColors: true, roughness: .7 }, { key: 'acc' })); m.castShadow = true; return m; }
// jalur lari menyusuri trotoar, menyeberang di sudut blok
export function jalurLari(R, x, z, n, jauh) {
  const m = 1.95; let i = 0, j = 0; while (i < NX - 1 && x > RX[i + 1]) i++; while (j < NZ - 1 && z > RZ[j + 1]) j++; const K = (a, b, s, t) => { const r = blockRect(a, b); return [s ? r.x1 - m : r.x0 + m, t ? r.z1 - m : r.z0 + m]; }; const r = blockRect(i, j), dx = Math.min(x - r.x0, r.x1 - x), dz = Math.min(z - r.z0, r.z1 - z), P = []; let s, t;
  if (dz < dx) { t = z - r.z0 > r.z1 - z ? 1 : 0; s = (jauh ? x > jauh.x : R() < .5) ? 1 : 0; P.push([x, K(i, j, s, t)[1]]); } else { s = x - r.x0 > r.x1 - x ? 1 : 0; t = (jauh ? z > jauh.z : R() < .5) ? 1 : 0; P.push([K(i, j, s, t)[0], z]); } P.push(K(i, j, s, t)); let ax = dz < dx ? 'x' : 'z';
  for (let k = 0; k < n; k++) { const c = R(); if (ax === 'x') { if (c < .55 && i + (s ? 1 : -1) >= 0 && i + (s ? 1 : -1) < NX) { i += s ? 1 : -1; P.push(K(i, j, 1 - s, t)); } else { t = 1 - t; ax = 'z'; } } else if (c < .55 && j + (t ? 1 : -1) >= 0 && j + (t ? 1 : -1) < NZ) { j += t ? 1 : -1; P.push(K(i, j, s, 1 - t)); } else { s = 1 - s; ax = 'x'; } P.push(K(i, j, s, t)); }
  return P;
}
export class Aksi {
  constructor(G) {
    this.G = G; this.l = []; this.f = G.player.p.f = rig(); this.hp = 100; this.combo = 0; this.ct = 0; this.buf = 0; this.aman = 9; this.T = null; this.blT = 9; this.pop = []; this.imp = new V3(); this.giliran = 0; this.jatuhT = 0; this.bisa = null; this.ko = 0;
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, r = i & 1 ? .4 : 1; i ? s.lineTo(Math.sin(a) * r, Math.cos(a) * r) : s.moveTo(0, 1); } s.closePath(); this.par = new THREE.InstancedMesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), 40); this.par.frustumCulled = false; this.par.count = 0; this.par.setColorAt(0, new THREE.Color()); G.scene.add(this.par); this.pl = [];
  }
  lv(k) { return this.G.save.skill?.[k] || 0; }
  get maks() { return 100 + this.lv('kuat') * 20; }
  get aktif() { return this.l.some(e => LAGA.has(e.st)); }
  // ---- tambah lawan (orang crowd.post yang sudah ada)
  tambah(p, jenis = 'copet', q = {}) { const J = JENIS[jenis], e = { p, J, hp: J.hp, max: J.hp, st: 'siaga', t: 0, imp: new V3(), cd: 1 + this.G.R() * 1.2, sisi: this.G.R() < .5 ? 1 : -1, kawan: 'haromi', ...q }; p.f = p.f || rig(); p.aksi = e; p.look = null; this.l.push(e); if (q.tas) { e.tas = tasKecil(q.warna); p.b.L_Hand.add(e.tas); e.tas.position.set(.08, 0, 0); e.tas.rotation.set(0, PI / 2, -PI / 2); p.f.bag = 1; } return e; }
  lepas(e) { this.l = this.l.filter(q => q !== e); e.tas?.parent?.remove(e.tas); if (e.p.pose === silat) e.p.pose = null; e.p.g.rotation.x = 0; e.p.aksi = null; e.p.f = null; e.p.ghost = false; }
  bersih() { for (const e of [...this.l]) if (e.st !== 'dibawa') this.lepas(e); this.T = null;  }
  serang(e) { e.st = 'dekat'; e.t = 0; e.p.f.bag = 0; }
  lari(e, path, v0 = 6.1) { e.st = 'lari'; e.path = path; e.v0 = v0; e.t = 0; e.p.path = null; }
  // ---- efek
  kata(t, p, c = '#ffd24a', b = 1) { this.pop.push({ t: 0, s: t, x: p.x + (Math.random() - .5) * .5, y: (p.y || 0) + 1.75, z: p.z + (Math.random() - .5) * .5, c, b, r: (Math.random() - .5) * 24 }); if (this.pop.length > 7) this.pop.shift(); }
  bintang(x, y, z, n = 7, c = 0xffd24a) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 1 + Math.random() * 2.4; if (this.pl.length < 40) this.pl.push({ x, y, z, vx: Math.cos(a) * s, vy: 1.2 + Math.random() * 2.4, vz: Math.sin(a) * s, t: 0, T: .45 + Math.random() * .3, s: .045 + Math.random() * .06, c }); } }
  // ---- masukan pemain
  masukan(I) { const T = I.taps, m = T.has('pukul') || (this.T || this.bisa) && T.has('act') && !(this.G.near && !this.G.near.sergap); if (m && (this.aktif || this.bisa)) { this.buf = .28; T.delete('act'); } T.delete('pukul'); const B = !!I.blok && !!this.T; if (B && !this.f.Blk) this.blT = 0; this.f.Blk = B ? 1 : 0; }
  // ---- per bingkai
  update(dt, ctl) {
    const G = this.G, P = G.player, f = this.f, kaki = !P.car && !P.sit; this.ct -= dt; this.buf -= dt; this.blT += dt; this.aman += dt; if (this.aman > 4.5 && !this.ko) this.hp = Math.min(this.maks, this.hp + dt * (this.aktif ? 3 : 14));
    // sasaran terdekat
    let b = null, bd = 9.5; if (kaki && !this.ko) for (const e of this.l) { if (!LAGA.has(e.st) || e.st === 'jatuh' && e.hp <= 0) continue; const d = Math.hypot(e.p.pos.x - P.pos.x, e.p.pos.z - P.pos.z) + (e === this.T ? -.9 : 0) + (e.st === 'jatuh' ? 1.5 : 0); if (d < bd) { bd = d; b = e; } } this.T = b;
    const R = 2.5 + this.lv('cepat') * .33; this.bisa = null; if (kaki && ctl && !f.mv) for (const e of this.l) if (e.st === 'lari') { const d = Math.hypot(e.p.pos.x - P.pos.x, e.p.pos.z - P.pos.z); if (d < R) { this.bisa = { label: 'Sergap!', sergap: 1, fn: () => (this.buf = .28), e }; break; } }
    if (this.jatuhT > 0) { this.jatuhT -= dt; if (this.jatuhT <= 0) f.down = 0; }
    if (this.buf > 0 && ctl && kaki && !f.down && f.fall < .1 && f.hurt < .12 && (!f.mv || f.t > MOVES[f.mv].hit + .13 && f.mv !== 'sergap' && f.mv !== 'kunci')) this.pukul();
    // kena sasaran?
    if (f.mv && !this.kenaP && f.t >= MOVES[f.mv].hit) { this.kenaP = 1; this.dampak(); }
    f.G = b ? 1 : 0; f.v = P.v; const perlu = maju(f, dt); if (kaki) { if (perlu) P.p.pose = silat; else if (P.p.pose === silat) { P.p.pose = null; P.p.g.rotation.x = 0; } }
    this.imp.multiplyScalar(Math.exp(-7 * dt)); this.giliran -= dt; for (const e of [...this.l]) this.musuh(e, dt, P);
    // penonton
    if (this.aktif && (this.pn = (this.pn || 0) - dt) < 0) { this.pn = .5; const c = b ? b.p.pos : P.pos; for (const p of G.crowd.l) { const d = Math.hypot(p.pos.x - c.x, p.pos.z - c.z); if (!p.dead && d < 11 && p.dodge <= 0) { p.st = 'stop'; p.tm = 1.6; p.yaw = Math.atan2(c.x - p.pos.x, c.z - p.pos.z); if (p.cur !== 'look' && p.cur !== 'nervous') p.play(d < 6 ? 'nervous' : 'look', .3); } } }
    const M = this.par; let n = 0; for (const q of this.pl) { q.t += dt; q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.t < q.T) { mt.compose(v.set(q.x, q.y, q.z), G.cam.quaternion, sc.setScalar(q.s * (1 - (q.t / q.T) ** 3))); mt.multiply(mr.makeRotationZ(q.t * 9)); M.setMatrixAt(n, mt); M.setColorAt(n++, cl.set(q.c)); } } this.pl = this.pl.filter(q => q.t < q.T); M.count = n; M.visible = n > 0; if (n) { M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true; } for (const q of this.pop) q.t += dt; this.pop = this.pop.filter(q => q.t < .75);
  }
  pukul() {
    const G = this.G, P = G.player, f = this.f; this.buf = 0; let mv, e = this.T; if (this.bisa) { e = this.bisa.e; mv = 'sergap'; } else if (!e) return; const dx = e.p.pos.x - P.pos.x, dz = e.p.pos.z - P.pos.z, d = Math.hypot(dx, dz) || 1; if (!mv) { if (e.st === 'pusing' && d < 2.4) mv = 'kunci'; else { if (this.ct < 0) this.combo = 0; mv = ['kanan', 'kiri', 'tendang'][this.combo % 3]; this.combo++; } }
    P.yaw = P.p.yaw = Math.atan2(dx, dz); f.mv = mv; f.t = 0; f.Blk = 0; this.kenaP = 0; this.sas = e; this.ct = MOVES[mv].T + .45; const k = clamp(d - (mv === 'sergap' ? .55 : .95), 0, mv === 'sergap' ? 3.4 : 1.7) * (mv === 'sergap' ? 5.2 : 7.4); this.imp.set(dx / d * k, 0, dz / d * k); if (mv === 'sergap') P.v = 0; G.audio.laga('ayun');
  }
  dampak() {
    const G = this.G, P = G.player, f = this.f, M = MOVES[f.mv], e = this.sas; if (!e || !this.l.includes(e)) return; const E = e.p, dx = E.pos.x - P.pos.x, dz = E.pos.z - P.pos.z, d = Math.hypot(dx, dz) || 1, m = f.mv; if (d > M.r + .35 || !LAGA.has(e.st) && e.st !== 'lari') return; const n = [dx / d, dz / d];
    if (m === 'sergap') { this.jatuh(e, 1, 1.5); e.imp.set(n[0] * 3.5, 0, n[1] * 3.5); e.hp = Math.max(e.max * .35, e.hp - 14); this.kata('SERGAP!', E.pos, '#3fdcc8', 1.3); G.audio.laga('jatuh'); P.shake = .5; this.lambat(.28); this.jatuhkanTas(e); e.onSergap?.(e); return; }
    if (e.st !== 'pusing' && m !== 'kunci' && m !== 'tendang' && G.R() < e.J.blok && e.st !== 'ancang' && e.st !== 'kena' && e.st !== 'jatuh') { E.f.Blk = 1; E.f.blk = .8; e.blokT = .4; e.imp.set(n[0] * 1.2, 0, n[1] * 1.2); this.kata('Ditangkis', E.pos, '#cbbfe0', .8); G.audio.laga('tangkis'); return; }
    let D = M.d * (1 + .2 * this.lv('kuat')) * (e.st === 'jatuh' ? .3 : 1); e.hp -= D; E.f.hurt = .36; E.f.hs = m === 'kiri' ? -1 : 1; E.f.mv = null; const k = m === 'tendang' ? 5 : m === 'kunci' ? 2 : 2.1; e.imp.set(n[0] * k, 0, n[1] * k); this.bintang(E.pos.x - n[0] * .2, E.pos.y + 1.3, E.pos.z - n[1] * .2, m === 'tendang' || m === 'kunci' ? 11 : 6); this.kata(m === 'kunci' ? 'KUNCIAN!' : G.R.pick(TEBAK), E.pos, m === 'kunci' ? '#3fdcc8' : '#ffd24a', m === 'tendang' || m === 'kunci' ? 1.3 : 1); G.audio.laga(m === 'tendang' || m === 'kunci' ? 'berat' : 'pukul'); P.shake = Math.max(P.shake, m === 'tendang' || m === 'kunci' ? .5 : .24);
    if (e.hp <= 0) { this.kalah(e); return; } if (m === 'kunci' || m === 'tendang' && (e.J.blok < .3 || G.R() < .5)) { this.jatuh(e, -1, m === 'kunci' ? 1.7 : 1.15); if (m === 'kunci' && this.lv('kuat') > 2) for (const q of this.l) if (q !== e && LAGA.has(q.st) && Math.hypot(q.p.pos.x - E.pos.x, q.p.pos.z - E.pos.z) < 2.4) this.jatuh(q, -1, 1.2); } else if (e.st !== 'jatuh') { e.st = 'kena'; e.t = 0; }
  }
  jatuh(e, dir, T) { const r = e.p.f; r.down = 1; r.dir = dir; r.mv = null; r.stun = 0; r.bag = 0; e.st = 'jatuh'; e.t = 0; e.T = T; e.p.ghost = true; }
  kalah(e) { this.jatuh(e, -1, 1.6); e.hp = 0; e.st = 'kalah'; this.jatuhkanTas(e); const sisa = this.l.some(q => LAGA.has(q.st)); this.lambat(sisa ? .2 : .55); if (!e.sopan) this.G.bark(e.p, this.G.R.pick(AMPUN)); e.onKalah?.(e); }
  lambat(t) { this.G.slow = Math.max(this.G.slow || 0, t); }
  jatuhkanTas(e) { if (!e.tas || !e.tas.parent || e.tas.parent === this.G.scene) return; const w = e.tas.getWorldPosition(new V3()); this.G.scene.add(e.tas); e.tas.position.set(w.x + .5, groundY(w.x, w.z) + .3, w.z + .3); e.tas.rotation.set(0, 1, 0); e.tasJatuh = true; e.p.f.bag = 0; }
  // pemain kena
  kenaPemain(e, D) {
    const G = this.G, P = G.player, f = this.f, E = e.p, dx = P.pos.x - E.pos.x, dz = P.pos.z - E.pos.z, d = Math.hypot(dx, dz) || 1; if (f.down || this.ko || P.car) return; const depan = Math.abs(wrapA(Math.atan2(-dx, -dz) - P.yaw)) < 1.5;
    if (f.Blk && depan) { if (this.blT < .34) { e.st = 'pusing'; e.t = 0; E.f.mv = null; E.f.stun = 1; e.imp.set(-dx / d * 1.6, 0, -dz / d * 1.6); this.kata('PAS!', P.pos, '#3fdcc8', 1.3); this.bintang(E.pos.x, E.pos.y + 1.5, E.pos.z, 8, 0x3fdcc8); G.audio.laga('pas'); this.lambat(.3); if (!this.tipK) { this.tipK = 1; G.ui.toast('Tangkisan pas!', 'Lawan pusing. Pukul sekarang untuk kuncian silek.', 5); } return; } this.hp -= D * (this.lv('kuat') > 1 ? .1 : .25); this.aman = 1; this.imp.set(dx / d * 1.6, 0, dz / d * 1.6); G.audio.laga('tangkis'); P.shake = .2; return; }
    this.hp -= D; this.aman = 0; f.hurt = .36; f.hs = G.R() < .5 ? 1 : -1; if (f.mv !== 'kunci') f.mv = null; this.combo = 0; this.imp.set(dx / d * 2.6, 0, dz / d * 2.6); this.bintang(P.pos.x, P.pos.y + 1.4, P.pos.z, 5, 0xff8a5c); this.kata(G.R.pick(TEBAK), P.pos, '#ff8a5c'); G.audio.laga('pukul'); P.shake = .55; this.merah = 1; G.vib?.(60); if (this.hp > 0 && this.hp < this.maks * .28 && G.save.bekal > 0) { G.save.bekal--; this.hp = Math.min(this.maks, this.hp + 55); this.kata('NYAM!', P.pos, '#7ee0a0', 1.2); G.ui.toast('Bekal rendang dimakan', `Tenaga pulih. Sisa ${G.save.bekal} bungkus.`, 4); }
    if (this.hp <= 0) this.tumbang();
  }
  tumbang() { const G = this.G, f = this.f; this.hp = 0; this.ko = 1; f.down = 1; f.dir = -1; f.mv = null; this.lambat(.8); for (const e of this.l) if (LAGA.has(e.st)) { e.st = 'siaga'; e.p.play(e.sopan ? 'listen' : 'laugh', .3); e.p.f.G = 0; } if (this.onKO) { const h = this.onKO; setTimeout(() => h(), 0); return; } this.bangunkan(); }
  // jelajah bebas: warga menolong berdiri, haromi kabur
  bangunkan() { const G = this.G; G.dir.cut(() => { this.gagalBebas?.(); this.gagalBebas = null; for (const e of [...this.l]) { const p = e.p; this.lepas(e); G.dir.drop(p); } this.pulih(); G.time += .3; }, 1.1).then(() => { G.ui.toast('Warga menolongmu berdiri', 'Haromi itu kabur. Tarik napas, tangkis tepat waktu, lalu balas.', 7); if (G.mission?.acara) G.dir.fail(''); }).catch(() => { }); }
  pulih() { this.ko = 0; this.hp = this.maks; this.jatuhT = 0; Object.assign(this.f, rig()); this.imp.set(0, 0, 0); this.G.player.p.pose = null; this.G.player.p.g.rotation.x = 0; }
  // ---- otak haromi
  musuh(e, dt, P) {
    const G = this.G, p = e.p, r = p.f, J = e.J, S = G.city.solid; e.t += dt; let dx = P.pos.x - p.pos.x, dz = P.pos.z - p.pos.z; if (P.car) { dx = P.x - p.pos.x; dz = P.z - p.pos.z; } const d = Math.hypot(dx, dz) || 1, hadap = Math.atan2(dx, dz); let mx = 0, mz = 0, sp = 0, yaw = null; e.cd -= dt; if ((e.blokT -= dt) < 0) r.Blk = 0; r.v = 0; r.G = LAGA.has(e.st) && e.st !== 'pusing' ? 1 : 0; r.stun = e.st === 'pusing' ? 1 : 0; const beku = G.cine || this.ko || G.mode !== 'main';
    if (e.st === 'lari') { const q = e.path?.[0]; if (!q) { e.path = jalurLari(G.R, p.pos.x, p.pos.z, 5, P.pos); } else { const ax = q[0] - p.pos.x, az = q[1] - p.pos.z, L = Math.hypot(ax, az); if (L < 1) { e.path.shift(); if (!e.path.length) e.path = jalurLari(G.R, p.pos.x, p.pos.z, 5, P.pos); } else { const lelah = Math.max(e.vmin || 4.75, e.v0 - e.t * .055); sp = beku ? 0 : d > 34 ? Math.min(lelah, 3.4) : d < 5 ? lelah + .35 : lelah; mx = ax / L; mz = az / L; yaw = Math.atan2(ax, az); const m = Math.hypot(p.pos.x - (e.px ?? 1e9), p.pos.z - (e.pz ?? 0)); e.dm = (e.dm || 0) + dt; if (e.dm > .7) { if (m < .5 && sp) { e.path.shift(); } e.px = p.pos.x; e.pz = p.pos.z; e.dm = 0; } } } p.play(sp > 4.2 ? 'run' : sp > 1.9 ? 'jog' : sp > .2 ? 'walk' : 'idle', .2, sp > 4.2 ? sp / SPEED.run : sp > 1.9 ? sp / SPEED.jog : 1); }
    else if (e.st === 'dekat') { yaw = hadap; if (beku) { p.play('idle', .3); } else { const giliran = this.giliran <= 0 && e.cd <= 0 && !this.l.some(q => q !== e && (q.st === 'ancang' || q.st === 'pukul')); const jarak = giliran ? 1.05 : 2.35 + (e.sisi > 0 ? .25 : 0); if (d > 16) { sp = 3.3; mx = dx / d; mz = dz / d; } else if (d > jarak + .25) { sp = giliran ? 2.8 : Math.min(2.6, (d - jarak) * 1.6); mx = dx / d; mz = dz / d; } else if (d < jarak - .4) { sp = 1.3; mx = -dx / d; mz = -dz / d; } else if (!giliran) { sp = .75; mx = dz / d * e.sisi; mz = -dx / d * e.sisi; if (G.R() < dt * .3) e.sisi *= -1; } if (giliran && d < 1.5) { e.st = 'ancang'; e.t = 0; this.giliran = .55; e.mv = G.R() < .62 ? 'kanan' : G.R() < .5 ? 'kiri' : 'tendang'; if (!e.gertak && !e.sopan && G.R() < .5) { e.gertak = 1; G.bark(p, G.R.pick(GERTAK)); } G.audio.laga('siap'); } const maju2 = mx * dx + mz * dz >= -.1; p.play(sp > .3 ? sp > 2 ? 'jog' : 'walk' : 'idle', .2, sp > .3 ? (maju2 ? 1 : -1) * clamp(sp / (sp > 2 ? 3.07 : 1.4), .6, 1.4) : 1); r.v = sp > 2 ? 2 : sp; } }
    else if (e.st === 'ancang') { yaw = hadap; r.G = 1; p.play('idle', .15); if (beku) { e.st = 'dekat'; } else if (e.t > J.anc) { e.st = 'pukul'; e.t = 0; r.mv = e.mv; r.t = 0; e.kena = 0; const k = clamp(d - .95, 0, 1.3) * 7; e.imp.set(dx / d * k, 0, dz / d * k); G.audio.laga('ayun'); } }
    else if (e.st === 'pukul') { if (!e.kena && r.t >= MOVES[e.mv].hit) { e.kena = 1; if (d < MOVES[e.mv].r + .2 && !beku) this.kenaPemain(e, J.d * (e.mv === 'tendang' ? 1.4 : 1)); } if (!r.mv && e.st === 'pukul') { e.st = 'dekat'; e.cd = J.jeda * (.7 + G.R() * .8); this.giliran = .35; } }
    else if (e.st === 'kena') { p.play('idle', .2); if (e.t > .42) { e.st = 'dekat'; e.cd = Math.min(e.cd, .9); } }
    else if (e.st === 'pusing') { p.play('idle', .2); if (e.t > (G.warga.teman('Uda Rizal') ? 2.8 : 1.9)) { e.st = 'dekat'; e.cd = .8; } }
    else if (e.st === 'jatuh') { p.play('idle', .2); if (e.t > e.T) { r.down = 0; if (r.fall < .05) { p.ghost = false; p.g.rotation.x = 0; if (e.menyerah) { e.st = 'kalah'; e.t = 9; e.hp = 0; e.onKalah?.(e); } else { e.st = 'dekat'; e.cd = .9; if (!e.gertak && !e.sopan) { e.gertak = 1; G.bark(p, G.R.pick(GERTAK)); } } } } }
    else if (e.st === 'kalah') { if (e.t > 1.7) { r.down = 0; if (r.fall < .05) { p.g.rotation.x = 0; r.Tied = e.sopan ? 0 : 1; p.anim = e.sopan ? 'clap' : 'nervous'; p.play(p.anim, .4); } } }
    // gerak + tabrakan
    e.imp.multiplyScalar(Math.exp(-7 * dt)); let x = p.pos.x + (mx * sp + e.imp.x) * dt, z = p.pos.z + (mz * sp + e.imp.z) * dt; if (sp || e.imp.lengthSq() > .01) { S.push(x, z, .3, o, .1); x = o.x; z = o.z; for (const q of this.l) if (q !== e && !q.p.ghost) { const ax = x - q.p.pos.x, az = z - q.p.pos.z, L = Math.hypot(ax, az); if (L < .8 && L > 1e-3) { x += ax / L * (.8 - L) * .5; z += az / L * (.8 - L) * .5; } } if (e.st !== 'lari' && !p.ghost && !P.car) { const ax = x - P.pos.x, az = z - P.pos.z, L = Math.hypot(ax, az); if (L < .78 && L > 1e-3) { x = P.pos.x + ax / L * .78; z = P.pos.z + az / L * .78; } } p.pos.x = x; p.pos.z = z; } if (e.st !== 'dibawa') p.pos.y = damp(p.pos.y, groundY(p.pos.x, p.pos.z), 14, dt);
    if (yaw !== null) p.yaw = dampA(p.yaw, yaw, e.st === 'lari' ? 7 : 10, dt); if (maju(r, dt)) p.pose = silat; else if (p.pose === silat) { p.pose = null; p.g.rotation.x = 0; }
  }
  // polisi datang membawa haromi yang kalah
  async polisi(d, daftar, kata = 'Bagus, ya {Indunisi|Indunisiyyah}. Yang ini urusan kami.') {
    const G = this.G, P = G.player; daftar = daftar.filter(e => this.l.includes(e)); if (!daftar.length) return; const c = daftar[0].p.pos, cam = new V3(Math.sin(P.cy), 0, Math.cos(P.cy)); let best = null; for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI, x = c.x + Math.sin(a) * 11, z = c.z + Math.cos(a) * 11; G.city.solid.push(x, z, .4, o); if (o.hit > .02) continue; const s = -(Math.sin(a) * cam.x + Math.cos(a) * cam.z) + (groundY(x, z) > .1 ? .6 : 0) + bersih(G.city.solid, x, z, c.x, c.z) * 1.5; if (!best || s > best.s) best = { s, x, z }; } const b = best || { x: c.x + 6, z: c.z }; const pl = G.crowd.post('polisi', b.x, b.z, Math.atan2(c.x - b.x, c.z - b.z), 'idle'); pl.terus = 1; G.dir.walk(pl, [[c.x + (b.x - c.x) / 11 * 1.1, c.z + (b.z - c.z) / 11 * 1.1]], 3.1); G.audio.laga('peluit'); let t = 0; await d.until(dt => (t += dt) > 7 || !pl.path); pl.yaw = Math.atan2(c.x - pl.pos.x, c.z - pl.pos.z); pl.nama = 'Polisi'; G.bark(pl, kata); pl.play('talk', .3); await d.wait(2.1);
    // digiring menyusuri trotoar, lalu hilang setelah jauh atau di luar pandangan
    const jl = jalurLari(G.R, pl.pos.x, pl.pos.z, 3, P.pos); daftar.forEach((e, i) => { e.st = 'dibawa'; e.p.f.Tied = 1; e.p.f.down = 0; e.p.terus = 1; e.p.ghost = true; G.dir.walk(e.p, jl.map(([x, z]) => [x + (i % 2 ? .7 : 0), z + (i > 1 ? .7 : 0)]), 1.45 - i * .06); }); G.dir.walk(pl, jl.map(([x, z]) => [x - .8, z - .5]), 1.36);
    let T = 0; G.terus(dt => { T += dt; const j = Math.hypot(pl.pos.x - P.x, pl.pos.z - P.z); if (T > 70 || j > 46 || T > 8 && j > 12 && !G.tampak(pl.pos)) { for (const e of daftar) { if (this.l.includes(e)) this.lepas(e); G.dir.drop(e.p); } G.dir.drop(pl); return true; } return false; });
  }
}
const LAGA = new Set(['dekat', 'ancang', 'pukul', 'kena', 'pusing', 'jatuh']);
export const bersih = (S, x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); return S.ray(x0, 1.1, z0, (x1 - x0) / L, 0, (z1 - z0) / L, L, .3) > L - .4 ? 1 : 0; };
const mt = new THREE.Matrix4(), mr = new THREE.Matrix4(), sc = new V3(), cl = new THREE.Color();
