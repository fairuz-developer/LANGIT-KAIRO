// Tubuh tokoh bergaya anime dengan proporsi natural: satu kulit halus yang digerakkan tulang.
// Semua bentuk dibuat lewat kode, jadi tiap pilihan penampilan langsung terlihat.
import * as T from 'three';
import { bahanGaris, bahanTokoh, CORAK } from '../inti/bahan.js';
import { jepit, TAU } from '../inti/mat.js';
import { KULIT, WARNA_BAWAH, WARNA_KAIN, WARNA_RAMBUT } from './rupa.js';

// Nama tulang, induknya, dan letaknya (meter). Tokoh menghadap +z, kiri tokoh = +x.
const TULANG = [
  ['pinggul', null, [0, .93, 0]], ['dada', 'pinggul', [0, 1.12, 0]], ['kepala', 'dada', [0, 1.455, -.005]],
  ['lenganKi', 'dada', [.158, 1.375, -.005]], ['sikuKi', 'lenganKi', [.212, 1.115, -.012]], ['tanganKi', 'sikuKi', [.25, .875, .012]],
  ['lenganKa', 'dada', [-.158, 1.375, -.005]], ['sikuKa', 'lenganKa', [-.212, 1.115, -.012]], ['tanganKa', 'sikuKa', [-.25, .875, .012]],
  ['pahaKi', 'pinggul', [.086, .9, 0]], ['lututKi', 'pahaKi', [.09, .49, .006]], ['kakiKi', 'lututKi', [.09, .085, -.012]],
  ['pahaKa', 'pinggul', [-.086, .9, 0]], ['lututKa', 'pahaKa', [-.09, .49, .006]], ['kakiKa', 'lututKa', [-.09, .085, -.012]],
  ['mataKi', 'kepala', [.046, 1.592, .1]], ['mataKa', 'kepala', [-.046, 1.592, .1]], ['mulut', 'kepala', [0, 1.522, .112]],
  ['kain', 'dada', [0, 1.36, -.1]],
];
const NOMOR = Object.fromEntries(TULANG.map((t, i) => [t[0], i]));
const PK = [0, 1.605, 0], JK = [.104, .136, .118]; // pusat dan jari-jari kepala
const RAHANG = [.40, .30, .33];

class Jahit {
  constructor(r) { this.p = []; this.w = []; this.b = []; this.t = []; this.s = []; this.i = []; this.r = r; this.corak = 0; this.o = []; this.garis = 1; }
  static c = new T.Color();
  titik(p, warna, bobot) { this.p.push(...p); const c = Jahit.c.set(warna); this.w.push(c.r, c.g, c.b); this.s.push(0, this.corak); this.o.push(this.garis); const s = bobot.slice(0, 4), j = s.reduce((a, q) => a + q[1], 0) || 1; for (let k = 0; k < 4; k++) { this.b.push(s[k] ? NOMOR[s[k][0]] : 0); this.t.push(s[k] ? s[k][1] / j : 0); } return this.p.length / 3 - 1; }

  // Pipa dari cincin-cincin: {p: pusat, r: [lebar, tebal], w: warna, b: bobot tulang atau fungsi(sudut), g: gelombang(sudut), y: naik(sudut)}
  pipa(cincin, sisi = 14, { tutupAwal = true, tutupAkhir = true, acuan = null } = {}) {
    const baris = cincin.map((c, k) => {
      const a = cincin[Math.max(0, k - 1)].p, b = cincin[Math.min(cincin.length - 1, k + 1)].p, d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d.lengthSq() < 1e-10) d.set(0, 1, 0); d.normalize(); if (!acuan && d.y < 0) d.negate();
      const v = new T.Vector3(...(acuan || [0, 0, 1])); v.addScaledVector(d, -v.dot(d)).normalize(); const u = new T.Vector3().crossVectors(d, v);
      return Array.from({ length: sisi }, (_, i) => { const s = i / sisi * TAU, g = c.g ? c.g(s) : 1, x = Math.sin(s) * c.r[0] * g, z = Math.cos(s) * c.r[1] * g; return this.titik([c.p[0] + u.x * x + v.x * z, c.p[1] + u.y * x + v.y * z + (c.y ? c.y(s) : 0), c.p[2] + u.z * x + v.z * z], c.w, typeof c.b === 'function' ? c.b(s) : c.b); });
    });
    const naik = acuan ? true : cincin.at(-1).p[1] >= cincin[0].p[1];
    for (let k = 0; k < baris.length - 1; k++) for (let i = 0; i < sisi; i++) { const j = (i + 1) % sisi, a = baris[k][i], b = baris[k][j], c = baris[k + 1][i], d = baris[k + 1][j]; naik ? this.i.push(a, b, c, b, d, c) : this.i.push(a, c, b, b, c, d); }
    const tutup = (c, r, atas) => { const m = this.titik(c.p, c.w, typeof c.b === 'function' ? c.b(0) : c.b); for (let i = 0; i < sisi; i++) { const j = (i + 1) % sisi; atas ? this.i.push(m, r[i], r[j]) : this.i.push(m, r[j], r[i]); } };
    if (tutupAwal) tutup(cincin[0], baris[0], !naik); if (tutupAkhir) tutup(cincin.at(-1), baris.at(-1), naik); return this;
  }

  // Lembaran kain dari baris-baris titik (tidak tertutup), misalnya sisi jaket yang terbuka
  lembar(baris, warna, balik = false) { const r = baris.map(b => b.map(([p, w]) => this.titik(p, warna, w))); for (let k = 0; k < r.length - 1; k++) for (let i = 0; i < r[k].length - 1; i++) { const a = r[k][i], b = r[k][i + 1], c = r[k + 1][i], d = r[k + 1][i + 1]; balik ? this.i.push(a, c, b, b, c, d) : this.i.push(a, b, c, b, d, c); } return this; }

  bola(p, r, warna, bobot, { sisi = 12, tinggi = 8, ubah = null, putar = null } = {}) {
    const g = new T.SphereGeometry(1, sisi, tinggi), a = g.attributes.position, m = this.p.length / 3, v = new T.Vector3(), e = putar && new T.Euler(...putar), b = typeof bobot === 'string' ? [[bobot, 1]] : bobot;
    for (let i = 0; i < a.count; i++) { v.set(a.getX(i) * r[0], a.getY(i) * r[1], a.getZ(i) * r[2]); ubah?.(v); if (e) v.applyEuler(e); this.titik([p[0] + v.x, p[1] + v.y, p[2] + v.z], warna, b); }
    for (const q of g.index.array) this.i.push(m + q); return this;
  }

  // Bentuk kepala anime: pipi menyempit ke dagu, wajah sedikit rata
  bentukKepala(v) { const t = jepit(-v.y / JK[1], 0, 1), k = 1 - RAHANG[this.r.wajah] * t ** (this.r.wajah === 2 ? 2.6 : 1.7); v.x *= k * (this.r.wajah === 1 ? 1.05 : 1); if (v.z > 0) v.z *= .97 - .10 * t; else { v.z *= 1 - .38 * t; } return v; }
  // Titik di permukaan wajah: x, y meter dari pusat, tinggi = jarak dari kulit
  muka(x, y, tinggi) { const a = x / JK[0], b = jepit(y / JK[1], -1.5, 1.5), v = this.bentukKepala(new T.Vector3(Math.sin(a) * Math.cos(b) * JK[0], Math.sin(b) * JK[1], Math.cos(a) * Math.cos(b) * JK[2])); const n = new T.Vector3(v.x / JK[0] ** 2, v.y / JK[1] ** 2, v.z / JK[2] ** 2).normalize(); return [PK[0] + v.x + n.x * tinggi, PK[1] + v.y + n.y * tinggi, PK[2] + v.z + n.z * tinggi]; }
  tempel(x, y, rx, ry, warna, tulang, tinggi, { sisi = 18, y0 = -1, y1 = 1, warna2 = null, bentuk = null } = {}) { // bidang pipih di wajah; warna2 = warna di bagian atas
    const W1 = new T.Color(warna), W2 = new T.Color(warna2 ?? warna), f = (a, b) => { const c = W1.clone().lerp(W2, jepit(b * .5 + .5, 0, 1)); return this.titik(this.muka(x + a * rx, y + b * ry, tinggi), c, [[tulang, 1]]); };
    const m = f(0, (y0 + y1) / 2), r = []; for (let i = 0; i < sisi; i++) { const s = i / sisi * TAU; let a = Math.cos(s), b = Math.sin(s); if (bentuk) [a, b] = bentuk(a, b); r.push(f(a, jepit(b, y0, y1))); } for (let i = 0; i < sisi; i++) this.i.push(m, r[i], r[(i + 1) % sisi]); return this;
  }
  goresan(titik, tebal, warna, tulang, tinggi) { let lalu = null; titik.forEach(([x, y], i) => { const a = titik[Math.max(0, i - 1)], b = titik[Math.min(titik.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, t = tebal * (.25 + .75 * Math.sin((i + .4) / (titik.length - .2) * Math.PI)); const q = [this.titik(this.muka(x + nx * t, y + ny * t, tinggi), warna, [[tulang, 1]]), this.titik(this.muka(x - nx * t, y - ny * t, tinggi), warna, [[tulang, 1]])]; if (lalu) { const [p0, p1] = lalu; b[0] >= a[0] ? this.i.push(p1, q[1], p0, p0, q[1], q[0]) : this.i.push(p0, q[0], p1, p1, q[0], q[1]); } lalu = q; }); return this; }

  // Selubung kepala (rambut, kerudung, janggut): buka(sudut) = lebar bukaan wajah dalam derajat, 90 = ke atas
  selubung(tebal, warna, buka, { sisi = 28, sampai = 180, kembang = .2 } = {}) {
    const n = 9, baris = []; for (let k = 0; k <= n; k++) { const r = []; for (let i = 0; i < sisi; i++) { const s = i / sisi * TAU, a0 = buka(s) * Math.PI / 180, u = Math.max(0, k - 1) / (n - 1), a = a0 + (sampai * Math.PI / 180 - a0) * u * .999, q = k === 0 ? -.004 : tebal * (1 + kembang * Math.sin(u * Math.PI)), v = this.bentukKepala(new T.Vector3(Math.sin(a) * Math.cos(s) * JK[0], Math.sin(a) * Math.sin(s) * JK[1], Math.cos(a) * JK[2])), l = v.clone().normalize(); r.push(this.titik([PK[0] + v.x + l.x * q, PK[1] + v.y + l.y * q, PK[2] + v.z + l.z * q], warna, [['kepala', 1]])); } baris.push(r); }
    for (let k = 0; k < n; k++) for (let i = 0; i < sisi; i++) { const j = (i + 1) % sisi, a = baris[k][i], b = baris[k][j], c = baris[k + 1][i], d = baris[k + 1][j]; this.i.push(a, c, b, b, c, d); } return this;
  }
  // Sehelai rambut: dari pangkal ke ujung lewat titik tengah, meruncing
  helai(a, b, c, lebar, warna, tebal = .35) { const n = 6, C = []; for (let i = 0; i <= n; i++) { const t = i / n, q = 1 - t, p = [0, 1, 2].map(k => q * q * a[k] + 2 * q * t * b[k] + t * t * c[k]), w = lebar * (i === n ? .06 : Math.sin((t * .72 + .28) * Math.PI) ** .8 * .9 + .12); C.push({ p, r: [w, w * tebal], w: warna, b: [['kepala', 1]] }); } const m = [(a[0] + c[0]) / 2 - PK[0], (a[1] + c[1]) / 2 - PK[1], (a[2] + c[2]) / 2 - PK[2]], l = Math.hypot(...m); return this.pipa(C, 7, { acuan: m.map(v => v / l) }); }
  kotak(p, u, warna, bobot, putar = [0, 0, 0], tumpul = .14) { const g = new T.BoxGeometry(...u, 3, 3, 3), a = g.attributes.position, m = this.p.length / 3, v = new T.Vector3(), e = new T.Euler(...putar); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const n = [v.x / u[0] * 2, v.y / u[1] * 2, v.z / u[2] * 2], h = Math.hypot(...n), k = 1 - tumpul * jepit(h - 1, 0, 1); v.multiplyScalar(k).applyEuler(e); this.titik([p[0] + v.x, p[1] + v.y, p[2] + v.z], warna, bobot); } for (const q of g.index.array) this.i.push(m + q); return this; }

  jadi() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.w, 3)); g.setAttribute('sifat', new T.Float32BufferAttribute(this.s, 2)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.b, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.t, 4)); g.setIndex(this.i); g.computeVertexNormals();
    // titik yang berimpit diberi arah garis tepi yang sama
    const peta = new Map(), n = g.attributes.normal, arah = new Float32Array(this.p.length), k = i => `${Math.round(this.p[i * 3] * 5e3)},${Math.round(this.p[i * 3 + 1] * 5e3)},${Math.round(this.p[i * 3 + 2] * 5e3)}`;
    for (let i = 0; i < n.count; i++) { const q = k(i), v = peta.get(q) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); peta.set(q, v); } for (let i = 0; i < n.count; i++) { const v = peta.get(k(i)), l = Math.hypot(...v) || 1; arah.set([v[0] / l * this.o[i], v[1] / l * this.o[i], v[2] / l * this.o[i]], i * 3); }
    g.setAttribute('arah', new T.BufferAttribute(arah, 3)); return g;
  }
}

const gelap = (w, k) => new T.Color(w).multiplyScalar(k), terang = (w, k) => new T.Color(w).lerp(new T.Color(0xffffff), k);

function jahit(r) {
  const j = new Jahit(r), P = r.jk === 'P', kulit = KULIT[r.kulit], bibir = new T.Color(kulit).lerp(new T.Color(0xb04a4a), P ? .55 : .35), warna = r.kain ?? WARNA_KAIN[r.warnaBaju], bawah = r.jubah || (P && r.baju === 1) ? gelap(r.kain ?? WARNA_KAIN[r.warnaBaju], .6) : WARNA_BAWAH[r.warnaBawah], tutup = r.kerudung ?? WARNA_KAIN[r.warnaRambut], rambut = WARNA_RAMBUT[r.warnaRambut] ?? WARNA_RAMBUT[0], sepatu = r.sepatu ?? (P ? 0x6b4a3c : 0xe8e4dc);
  const L = [.93, 1, 1.13][r.badan], jubah = r.jubah || (P && r.baju === 1), D = [['dada', 1]], H = [['pinggul', 1]], DH = [['dada', 1], ['pinggul', 1]], pendek = !P && !r.jubah && r.baju === 3, X = P ? .93 : 1;
  // ----- kaki dan sepatu -----
  for (const [s, x] of [['Ki', 1], ['Ka', -1]]) {
    const a = 'paha' + s, b = 'lutut' + s, c = 'kaki' + s, lebar = jubah ? .8 : P ? 1.08 : 1, atasan = jubah ? .74 : P ? .86 : 1;
    j.pipa([{ p: [x * .062, .95, 0], r: [.066 * L * atasan, .085 * L * atasan], w: bawah, b: [['pinggul', 1], [a, 1]] }, { p: [x * .08, .84, 0], r: [.079 * L * atasan, .093 * L * atasan], w: bawah, b: [[a, 1]] }, { p: [x * .088, .66, .002], r: [.071 * L * atasan, .08 * L * atasan], w: bawah, b: [[a, 1]] }, { p: [x * .09, .53, .005], r: [.06 * lebar, .066 * lebar], w: bawah, b: [[a, 2], [b, 1]] }, { p: [x * .09, .46, .005], r: [.058 * lebar, .064 * lebar], w: bawah, b: [[a, 1], [b, 2]] }, { p: [x * .09, .35, -.005], r: [.059 * lebar, .066 * lebar], w: bawah, b: [[b, 1]] }, { p: [x * .09, .2, -.012], r: [.055 * lebar, .06 * lebar], w: bawah, b: [[b, 1]] }, { p: [x * .09, .095, -.012], r: [.057 * lebar, .064 * lebar], w: gelap(bawah, .9), b: [[b, 1]] }], 12);
    j.pipa([{ p: [x * .09, .13, -.012], r: [.036, .042], w: P ? 0xf2ede2 : sepatu, b: [[b, 1], [c, 1]] }, { p: [x * .09, .06, -.008], r: [.042, .05], w: sepatu, b: [[c, 1]] }], 10);
    j.bola([x * .093, .045, .042], [.047, .05, .115], sepatu, c, { sisi: 14, ubah: v => { if (v.y < -.022) v.y = -.022; if (v.z > .02 && v.y > 0) v.y *= 1 - (v.z - .02) * 4.4; } }); j.bola([x * .093, .015, .042], [.051, .015, .121], P ? 0x4a342c : 0xb9b4aa, c, { sisi: 14, tinggi: 4 });
  }
  // ----- badan -----
  const bagi = (d, k) => s => { const x = Math.sin(s), t = 1 - Math.abs(x) * .5; return [['pinggul', d], ['pahaKi', k * (Math.max(0, x) + t * .5)], ['pahaKa', k * (Math.max(0, -x) + t * .5)]]; }, bagiBawah = (d, k, m) => s => { const x = Math.sin(s), ki = Math.max(0, x) + .3, ka = Math.max(0, -x) + .3; return [['pinggul', d], ['pahaKi', k * ki], ['pahaKa', k * ka], x > 0 ? ['lututKi', m * ki] : ['lututKa', m * ka]]; }, lipit = (n, k) => s => 1 + k * Math.sin(s * n);
  const c = (y, rx, rz, w, b, x = {}) => ({ p: [0, y, x.z || 0], r: [rx * L * X, rz * (.5 + L * .5)], w, b, ...x }), atas = [c(1.17, .147, .107, warna, D), c(1.28, .166, .114, warna, D), c(1.355, .157, .1, warna, D), c(1.41, .105, .078, warna, D), c(1.44, .062, .06, warna, D)];
  if (jubah) { // gamis perempuan atau jalabiya
    const t = r.jubah ? .115 : .1, g = lipit(7, .035); j.pipa([c(t, .235, .21, gelap(warna, .85), bagiBawah(.08, .35, .65), { g }), c(t + .03, .234, .208, gelap(warna, .85), bagiBawah(.08, .35, .65), { g }), c(t + .03, .234, .208, warna, bagiBawah(.08, .35, .65), { g }), c(.35, .212, .188, warna, bagiBawah(.1, .62, .34), { g }), c(.6, .188, .16, warna, bagi(.16, .84), { g: lipit(7, .02) }), c(.82, .178, .146, warna, bagi(.4, .6)), c(.95, .16, .126, warna, H), c(1.06, .136, .104, warna, DH), ...atas], 28);
    if (P) j.pipa([c(1.035, .141, .108, terang(warna, .45), DH), c(1.065, .14, .107, terang(warna, .45), DH)], 24); else j.pipa([c(1.43, .068, .066, terang(warna, .2), D), c(1.462, .064, .062, terang(warna, .2), D)], 18);
  } else if (P) { // tunik atau kardigan panjang
    const y = r.baju === 0 ? .52 : .7, dalam = r.baju === 2 ? 0xf4efe6 : warna, isi = [c(1.17, .147, .107, dalam, D), c(1.28, .166, .114, dalam, D), c(1.355, .157, .1, dalam, D), c(1.41, .105, .078, dalam, D), c(1.44, .062, .06, dalam, D)], g = lipit(8, .025);
    j.pipa([c(y, .196, .17, gelap(dalam, .88), bagi(.2, .8), { g }), c(y + .025, .195, .169, gelap(dalam, .88), bagi(.2, .8), { g }), c(y + .025, .195, .169, dalam, bagi(.2, .8), { g }), c(.8, .18, .146, dalam, bagi(.45, .55)), c(.95, .16, .124, dalam, H), c(1.06, .136, .104, dalam, DH), ...isi], 26);
    if (r.baju === 0) j.pipa([c(1.03, .142, .109, gelap(warna, .72), DH), c(1.055, .14, .107, gelap(warna, .72), DH)], 24); else sisiJaket(j, c, warna, .46, bagi(.25, .75), .47, L * X);
  } else { // kemeja, koko, jaket, kaus
    const y = r.baju === 1 ? .74 : r.baju === 3 ? .87 : .845, w = r.baju === 2 ? 0xf2efe8 : warna, isi = [c(1.17, .15, .11, w, D), c(1.28, .172, .117, w, D), c(1.355, .163, .102, w, D), c(1.41, .108, .08, w, D), c(1.44, .064, .062, w, D)];
    j.pipa([c(y, .176, .134, gelap(w, .9), bagi(.5, .5)), c(y + .02, .176, .134, w, bagi(.5, .5)), c(.95, .163, .124, w, H), c(1.06, .15, .111, w, DH), ...isi], 24);
    if (r.baju === 0) { // kerah dan kancing
      for (const x of [1, -1]) j.lembar([[.004, 1.405], [.03, 1.452], [.055, 1.468]].map(([, q], i) => [0, .35, .8, 1.35, 1.9].map(a => { const R = [.078, .069, .064][i], m = i ? 0 : (a < .5 ? -.018 : 0); return [[Math.sin(x * (a + .1)) * R * 1.02, q + m, Math.cos(a + .1) * R + (i ? 0 : .006)], D]; })), terang(w, .18), x < 0); j.lembar([.86, .95, 1.06, 1.17, 1.28, 1.36, 1.41].map((q, i) => [-.013, .013].map(a => [[a, q, [.135, .125, .113, .113, .119, .104, .083][i] * (.5 + L * .5) + .002], q > 1.06 ? D : H])), gelap(w, .93)); j.garis = 0; for (let i = 0; i < 5; i++) j.bola([0, .93 + i * .095, [.127, .118, .114, .118, .118][i] * (.5 + L * .5) + .004], [.006, .006, .004], 0xf4f0e6, i > 1 ? D : H, { sisi: 6, tinggi: 5 }); j.garis = 1;
    } else if (r.baju === 1) { j.pipa([c(1.435, .068, .066, gelap(w, .8), D), c(1.472, .064, .062, gelap(w, .8), D)], 18); j.lembar([1.17, 1.28, 1.36, 1.41, 1.44].map((q, i) => [-.02, .02].map(a => [[a, q, [.112, .119, .104, .083, .067][i] * (.5 + L * .5) + .003], D])), gelap(w, .8)); } else if (r.baju === 2) sisiJaket(j, c, warna, .5, bagi(.5, .5), .82, L); else j.pipa([c(1.43, .072, .068, gelap(w, .82), D), c(1.447, .066, .064, gelap(w, .82), D)], 18);
  }
  // ----- lengan dan tangan -----
  for (const [s, x] of [['Ki', 1], ['Ka', -1]]) {
    const a = 'lengan' + s, b = 'siku' + s, t = 'tangan' + s, w = r.baju === 2 || jubah || P ? warna : warna, q = (jubah || P ? .012 : 0) + (r.baju === 2 ? .004 : 0), S = x * X;
    j.bola([S * .15, P ? 1.35 : 1.362, -.003], P ? [.046 * L, .048, .05] : [.058 * L, .056, .058], w, [[a, 2], ['dada', 1]]);
    if (pendek) { j.pipa([{ p: [S * .15, 1.38, -.004], r: [.056, .058], w, b: [['dada', 1], [a, 2]] }, { p: [S * .178, 1.28, -.007], r: [.056, .058], w, b: [[a, 1]] }, { p: [S * .192, 1.21, -.009], r: [.056, .058], w, b: [[a, 1]] }], 12); j.pipa([{ p: [S * .185, 1.25, -.008], r: [.041, .042], w: kulit, b: [[a, 1]] }, { p: [S * .206, 1.14, -.012], r: [.036, .038], w: kulit, b: [[a, 2], [b, 1]] }, { p: [S * .217, 1.08, -.011], r: [.036, .037], w: kulit, b: [[a, 1], [b, 2]] }, { p: [S * .23, 1, -.002], r: [.034, .034], w: kulit, b: [[b, 1]] }, { p: [S * .247, .89, .01], r: [.024, .026], w: kulit, b: [[b, 1]] }, { p: [S * .252, .85, .015], r: [.024, .028], w: kulit, b: [[t, 1]] }], 12); }
    else j.pipa([{ p: [S * (P ? .144 : .15), P ? 1.36 : 1.38, -.004], r: P ? [.044 * L, .046] : [.053 * L, .056], w, b: [['dada', 1], [a, 2]] }, { p: [S * .178, 1.27, -.007], r: [(P ? .045 : .05) * L, P ? .046 : .052], w, b: [[a, 1]] }, { p: [S * .206, 1.145, -.012], r: [.043, .045], w, b: [[a, 2], [b, 1]] }, { p: [S * .217, 1.085, -.012], r: [.042, .044], w, b: [[a, 1], [b, 2]] }, { p: [S * .233, .99, -.002], r: [.042 + q, .043 + q], w, b: [[b, 1]] }, { p: [S * .247, .9, .009], r: [.037 + q * 1.7, .039 + q * 1.7], w, b: [[b, 1]] }, { p: [S * .247, .9, .009], r: [.038 + q * 1.7, .04 + q * 1.7], w: gelap(w, .84), b: [[b, 1]] }, { p: [S * .25, .878, .012], r: [.038 + q * 1.7, .04 + q * 1.7], w: gelap(w, .84), b: [[b, 1]] }], 12);
    if (!pendek) j.pipa([{ p: [S * .247, .9, .01], r: [.022, .025], w: kulit, b: [[b, 1]] }, { p: [S * .254, .845, .016], r: [.024, .029], w: kulit, b: [[t, 1]] }], 10);
    j.bola([S * .258, .815, .02], [.021, .045, .036], kulit, t, { sisi: 10 }); for (let f = 0; f < 4; f++) { const z = .046 - f * .0175, l = [.058, .066, .062, .048][f]; j.pipa([{ p: [S * .258, .79, z], r: [.0098, .0098], w: kulit, b: [[t, 1]] }, { p: [S * .259, .785 - l * .5, z + .001], r: [.0092, .0092], w: kulit, b: [[t, 1]] }, { p: [S * .252, .785 - l, z + .003], r: [.006, .006], w: kulit, b: [[t, 1]] }], 6); } j.pipa([{ p: [S * .255, .835, .038], r: [.012, .012], w: kulit, b: [[t, 1]] }, { p: [S * .247, .8, .062], r: [.0105, .0105], w: kulit, b: [[t, 1]] }, { p: [S * .243, .775, .067], r: [.007, .007], w: kulit, b: [[t, 1]] }], 7);
  }
  // ----- leher, kepala, dan wajah -----
  j.pipa([{ p: [0, 1.39, -.006], r: [.05, .05], w: gelap(kulit, .93), b: D }, { p: [0, 1.44, -.004], r: [.046, .048], w: gelap(kulit, .93), b: [['dada', 1], ['kepala', 1]] }, { p: [0, 1.52, .002], r: [.046, .05], w: gelap(kulit, .93), b: [['kepala', 1]] }], 14);
  j.bola(PK, JK, kulit, 'kepala', { sisi: 32, tinggi: 24, ubah: v => { j.bentukKepala(v); } });
  const iris = r.iris ?? (r.kulit > 3 ? 0x5a3524 : 0x7a4a2c), hitam = 0x1d1519, mx = .0465, my = -.013, tua = r.tua ? .82 : 1, ex = P ? .0275 : .025, ey = (P ? .0275 : .0232) * tua, cerah = (w, k = 1.16) => new T.Color(w).multiplyScalar(k);
  for (const [s, x] of [['Ki', 1], ['Ka', -1]]) {
    const m = 'mata' + s, a = x * mx; j.tempel(a, my, ex, ey, cerah(0xffffff), m, .0012, { bentuk: (u, v) => [u, v > 0 ? v : v * .92], warna2: 0xe4e2ea });
    j.tempel(a - x * .0015, my - .0005, .0182, ey * .95, cerah(terang(iris, .12), 1.3), m, .0022, { warna2: gelap(iris, .4) }); j.tempel(a - x * .0015, my + .001, .0082, ey * .5, hitam, m, .003); j.tempel(a - x * .0015 + .0065, my + ey * .42, .0052, .0058, 0xffffff, m, .0042, { sisi: 10 }); j.tempel(a - x * .0015 - .006, my - ey * .5, .003, .003, 0xffffff, m, .0042, { sisi: 8 });
    const garis = [-1.12, -.8, -.42, 0, .42, .8, 1.12].map(q => [a + q * ex, my + ey * (1.04 * Math.sqrt(Math.max(0, 1 - (q / 1.16) ** 2)) - (q * x > .9 ? .1 : 0))]); j.goresan(x > 0 ? garis : garis, P ? .0052 : .0042, hitam, m, .0045); if (P) { j.goresan([[a + x * ex * .95, my + ey * .42], [a + x * ex * 1.18, my + ey * .6], [a + x * ex * 1.36, my + ey * .92]].sort((u, v) => u[0] - v[0]), .0026, hitam, m, .0045); }
    j.goresan([-.6, 0, .6].map(q => [a + q * ex, my - ey * (.97 - q * q * .25)]), .0012, gelap(kulit, .55), m, .003); // garis kelopak bawah
    const alis = r.uban ? 0xa8a6a4 : P ? 0x3a2a28 : gelap(rambut, .9); j.goresan([-.026, -.014, 0, .014, .026].map(q => [a + q, my + ey + .0165 - q * q * 9 + q * x * (P ? -.02 : -.10)]), P ? .0024 : .0042, alis, 'kepala', .0022); j.tempel(x * .062, -.05, .017, .009, new T.Color(kulit).lerp(new T.Color(0xe8705a), P ? .42 : .24), 'kepala', .0008, { sisi: 12 });
  }
  j.garis = 0; j.bola([0, PK[1] - .037, JK[2] * .955], [.0088, .0115, .0125], kulit, 'kepala', { sisi: 8, tinggi: 6, ubah: v => { if (v.y > 0) v.z -= v.y * .6; } }); j.goresan([-.0045, 0, .0045].map(q => [q, -.0475]), .0011, gelap(kulit, .6), 'kepala', .0065); j.garis = 1;
  j.goresan([-.02, -.012, -.004, .004, .012, .02].map(q => [q, -.0775 + q * q * 9]), .0021, gelap(bibir, .55), 'mulut', .0024); j.goresan([-.009, 0, .009].map(q => [q, -.087]), .0016, bibir, 'mulut', .0018);
  // ----- rambut atau kerudung -----
  if (P) kerudung(j, r, tutup, D); else rambutLaki(j, r, r.uban ? 0xb8b6b4 : rambut, kulit);
  if (r.kumis) j.goresan([-.028, -.018, -.007, 0, .007, .018, .028].map(q => [q, -.0655 - q * q * 9]), .0056, r.uban ? 0xb8b6b4 : 0x2a2022, 'kepala', .005); if (r.janggut) { j.corak = CORAK.rambut; const w = r.uban ? 0xc4c2c0 : 0x2a2022; for (let i = -6; i <= 6; i++) { const a = i / 6 * 1.35, x = Math.sin(a) * .1; const p = j.muka(x * 1.02, -.07 + Math.abs(i) * .009, .004), q = j.muka(x * .85, -.125 + Math.abs(i) * .008, .012), t = [q[0] * .86, q[1] - .03 * r.janggut, q[2] + .004]; j.helai(p, q, t, .021, w, .4); } j.corak = 0; }
  if (r.kacamata) { j.garis = 0; for (const x of [1, -1]) { const n = 20, q = []; for (let i = 0; i <= n; i++) { const s = i / n * TAU, a = x * mx + Math.cos(s) * .0315, b = my - .001 + Math.sin(s) * .027, p = j.muka(a, b, .0135); q.push({ p, r: [.0021, .0021], w: 0x23242b, b: [['kepala', 1]] }); } j.pipa(q, 5, { acuan: [0, 0, 1], tutupAwal: false, tutupAkhir: false }); const p = j.muka(x * (mx + .031), my + .008, .0135); j.pipa([{ p, r: [.0022, .0022], w: 0x23242b, b: [['kepala', 1]] }, { p: [x * .112, PK[1] - .004, -.005], r: [.0022, .0022], w: 0x23242b, b: [['kepala', 1]] }], 5, { acuan: [0, 1, 0] }); } j.pipa([{ p: j.muka(-.016, my + .008, .012), r: [.002, .002], w: 0x23242b, b: [['kepala', 1]] }, { p: j.muka(0, my + .012, .014), r: [.002, .002], w: 0x23242b, b: [['kepala', 1]] }, { p: j.muka(.016, my + .008, .012), r: [.002, .002], w: 0x23242b, b: [['kepala', 1]] }], 5, { acuan: [0, 1, 0] }); j.garis = 1; }
  if (r.tas) { // ransel mahasiswa
    const w = r.warnaTas ?? (P ? 0x8a5a48 : 0x37475f), z = -.118 * (.5 + L * .5); j.kotak([0, 1.19, z - .066], [.25, .34, .13], w, D, [.04, 0, 0], .16); j.kotak([0, 1.12, z - .138], [.19, .16, .05], gelap(w, .82), D, [.04, 0, 0], .16); j.kotak([0, 1.33, z - .07], [.24, .035, .125], gelap(w, .82), D, [.04, 0, 0], .1);
    for (const x of [1, -1]) j.pipa([[.088, 1.395, -.075], [.098, 1.425, -.02], [.1, 1.402, .052], [.104, 1.31, .112], [.112, 1.18, .104], [.135, 1.08, .06], [.142, 1.06, -.03], [.11, 1.06, -.1]].map(p => ({ p: [x * p[0] * X * (.6 + L * .4), p[1] + .006, p[2] * (P ? 1 : 1.06) * (.5 + L * .5)], r: [.018, .007], w: gelap(w, .9), b: D })), 7, { acuan: [0, .25, 1] });
  }
  return j.jadi();
}

function sisiJaket(j, c, warna, buka, bobot, y0, L) { // jaket atau kardigan yang terbuka di depan
  const D = [['dada', 1]], H = [['pinggul', 1]], DH = [['dada', 1], ['pinggul', 1]], n = 18, profil = [[y0, .216, .182, bobot], [.8, .196, .158, bobot], [.95, .178, .137, H], [1.06, .164, .122, DH], [1.17, .162, .121, D], [1.28, .184, .129, D], [1.358, .172, .113, D], [1.412, .112, .088, D], [1.45, .075, .073, D]].filter((q, i) => i === 0 || q[0] > y0 + .03);
  const baris = (b0, b1, m, k) => profil.map(([y, rx, rz, b]) => Array.from({ length: m + 1 }, (_, i) => { const s = b0 + (b1 - b0) * i / m; return [[Math.sin(s) * rx * L * k, y, Math.cos(s) * rz * (.5 + L * .5) * k], typeof b === 'function' ? b(s) : b]; })); j.lembar(baris(buka, TAU - buka, n, 1), warna); j.lembar(baris(buka, TAU - buka, n, .985), gelap(warna, .6), true); j.lembar(baris(buka - .05, buka + .13, 2, 1.012), gelap(warna, .84)); j.lembar(baris(TAU - buka - .13, TAU - buka + .05, 2, 1.012), gelap(warna, .84));
}

function rambutLaki(j, r, w, kulit) {
  j.corak = CORAK.rambut; const tutup = r.peci || r.sorban, gaya = tutup ? 3 : r.rambut, cepak = gaya === 3, tebal = cepak ? .008 : .017;
  j.selubung(tebal, w, s => { const a = Math.sin(s), c = Math.abs(Math.cos(s)); return a > 0 ? (cepak ? 58 : 60) + c * 24 : 82 + c * 6 - a * 52; }, { kembang: cepak ? .1 : .5 });
  for (const x of [1, -1]) j.lembar([[.0, .012], [-.02, .011], [-.045, .006]].map(([y, l]) => [-1, 1].map(q => [j.muka(x * (.148 + q * l * x * (x > 0 ? 1 : 1)), y, .004), [['kepala', 1]]])), w, x < 0); // cambang
  const di = (yaw, naik, t) => { const a = yaw * Math.PI / 180, b = naik * Math.PI / 180, v = j.bentukKepala(new T.Vector3(Math.sin(a) * Math.cos(b) * JK[0], Math.sin(b) * JK[1], Math.cos(a) * Math.cos(b) * JK[2])), l = v.clone().normalize(); return [PK[0] + v.x + l.x * t, PK[1] + v.y + l.y * t, PK[2] + v.z + l.z * t]; };
  if (gaya === 0) { // belah samping, tersapu ke atas
    for (let i = 0; i < 9; i++) { const y = -46 + i * 12.5, q = i / 8; j.helai(di(y + 22, 66, .012), di(y + 4, 55, .042 + .012 * Math.sin(q * 3)), di(y - 20, 35 - 6 * q, .018), .026, w, .42); } for (const x of [1, -1]) for (let i = 0; i < 4; i++) j.helai(di(x * (62 + i * 17), 52, .012), di(x * (68 + i * 18), 26, .03), di(x * (72 + i * 18), 2 - i * 5, .012), .026, w, .4);
  } else if (gaya === 1) { // poni jatuh
    for (let i = 0; i < 9; i++) { const y = -54 + i * 13.5; j.helai(di(y * .8, 70, .012), di(y * 1.02, 46, .04), di(y * 1.05 + (i % 2 ? 4 : -3), 14 + Math.abs(i - 4) * -1.6 + (i % 3) * 3, .012), .025, w, .4); } for (const x of [1, -1]) for (let i = 0; i < 5; i++) j.helai(di(x * (66 + i * 17), 54, .012), di(x * (74 + i * 18), 24, .038), di(x * (76 + i * 18), -10 - i * 6, .016), .029, w, .4);
  } else if (gaya === 2) { let n = 0; for (let b = 18; b <= 88; b += 15) { const m = Math.max(1, Math.round(17 * Math.cos(b * Math.PI / 180))); for (let i = 0; i < m; i++) { const y = i / m * 360 + n * 17; const depan = Math.cos(y * Math.PI / 180); if (b < 48 && depan > .35) continue; n++; const u = .026 + .006 * Math.sin(n * 2.7); j.bola(di(y, b, .014), [u, u, u], w, 'kepala', { sisi: 8, tinggi: 6 }); } } } // ikal
  j.corak = 0;
  for (const x of [1, -1]) { j.bola([x * .104, PK[1] - .02, -.004], [.0125, .03, .02], kulit, 'kepala', { sisi: 10, putar: [0, x * -.35, 0] }); j.bola([x * .111, PK[1] - .018, .003], [.006, .017, .009], gelap(kulit, .78), 'kepala', { sisi: 8, tinggi: 6 }); }
  if (r.peci) { const w = r.kopiah ? 0xf4f1e8 : 0x1c1b26, e = 1.672, m = r.kopiah ? .055 : .085, b = [['kepala', 1]], g = (y, a, z, q = w) => ({ p: [0, e + y, z - .008], r: [a * .121, a * .137], w: q, b }); j.pipa([g(-.004, .985, 0), g(.012, .99, 0, gelap(w, r.kopiah ? .9 : 1.5)), g(.014, .98, -.001), g(m * .7, .93, -.004), g(m, .84, -.006, terang(w, .06)), g(m + .008, .5, -.007, terang(w, .06))], 26); }
  if (r.sorban) { const b = [['kepala', 1]], S = 0xf2ede0; j.selubung(.02, S, s => { const a = Math.sin(s); return a > 0 ? 56 : 92 - a * 20; }, { kembang: .3 }); for (let k = 0; k < 3; k++) { const n = 26, q = []; for (let i = 0; i <= n; i++) { const s = i / n * TAU; q.push({ p: [Math.sin(s) * .124, 1.668 + k * .022 + Math.sin(s + k * 2.1) * .012, Math.cos(s) * .138 - .006], r: [.021, .017], w: k % 2 ? gelap(S, .94) : S, b }); } j.pipa(q, 7, { acuan: [0, 1, 0], tutupAwal: false, tutupAkhir: false }); } }
}

function kerudung(j, r, w, D) {
  const g = r.rambut, bukaan = s => { const a = Math.sin(s); return a > 0 ? 57 - a * 13 + Math.cos(2 * s) * 2 : 57 - a * 3; }; j.selubung(.0065, terang(w, .5), s => bukaan(s) - 3); j.selubung(g === 2 ? .017 : .021, w, bukaan, { kembang: .55 });
  const K = [['kepala', 1]], KD = [['kepala', 1], ['dada', 1]], n = 28, lip = (f, k) => s => 1 + k * Math.sin(s * f + .6), depan = k => s => -k * Math.max(0, Math.cos(s)) ** 2, bawah = gelap(w, .86), isi = (y, rx, rz, b, x = {}) => ({ p: [0, y, x.z ?? 0], r: [rx, rz], w: x.w ?? w, b, ...x });
  const dagu = t => s => -t * Math.max(0, Math.cos(s) + .25) / 1.25, rapat = t => s => 1 - t * Math.max(0, Math.cos(s)) ** 1.5, leher = [isi(1.56, .104, .11, K, { z: -.002, g: rapat(.3), y: dagu(.088) }), isi(1.5, .086, .098, K, { z: .002, g: rapat(.16), y: dagu(.05) })];
  if (g === 2) j.pipa([...leher, isi(1.44, .11, .102, KD, { g: lip(9, .02) }), isi(1.4, .176, .134, D, { g: lip(9, .025) }), isi(1.34, .216, .158, D, { g: lip(9, .025) }), isi(1.26, .232, .172, D, { g: lip(9, .03) }), isi(1.12, .244, .188, D, { g: lip(9, .035), y: depan(.05) }), isi(1.1, .245, .189, D, { g: lip(9, .035), y: depan(.05), w: bawah })], n, { tutupAwal: false });
  else j.pipa([...leher, isi(1.445, .1, .099, KD, { z: .003, g: lip(7, .04) }), isi(1.405, .168, .13, D, { g: lip(7, .035) }), isi(1.345, .21, .155, D, { g: lip(7, .035), y: depan(.03) }), isi(1.272, .216, .164, D, { g: lip(7, .04), y: depan(.075) }), isi(1.256, .217, .165, D, { g: lip(7, .04), y: depan(.075), w: bawah })], n, { tutupAwal: false });
  if (g === 1) { // ujung pasmina jatuh di bahu
    j.pipa([{ p: [-.07, 1.475, .07], r: [.045, .03], w, b: KD }, { p: [.0, 1.44, .108], r: [.05, .024], w: gelap(w, .96), b: D }, { p: [.085, 1.42, .07], r: [.05, .022], w, b: D }, { p: [.125, 1.425, -.01], r: [.05, .02], w, b: D }], 9, { acuan: [0, .8, .6] }); j.pipa([{ p: [.105, 1.41, .085], r: [.052, .012], w, b: D }, { p: [.112, 1.27, .142], r: [.055, .011], w: gelap(w, .97), b: D }, { p: [.115, 1.1, .138], r: [.058, .01], w, b: [['dada', 2], ['pinggul', 1]] }, { p: [.116, 1.08, .137], r: [.059, .01], w: bawah, b: [['dada', 2], ['pinggul', 1]] }], 9); } else if (g === 0) j.bola([.052, 1.485, .088], [.008, .008, .005], 0xe8c56a, 'kepala', { sisi: 8, tinggi: 6 });
  j.pipa([{ p: [0, 1.44, -.1], r: [.09, .03], w, b: [['dada', 1], ['kain', 1]] }, { p: [0, 1.32, -.138], r: [.115, .024], w, b: [['kain', 1]] }, { p: [0, g === 2 ? 1.08 : 1.16, -.15], r: [g === 2 ? .14 : .07, .016], w, b: [['kain', 1]] }, { p: [0, g === 2 ? 1.06 : 1.13, -.15], r: [g === 2 ? .14 : .05, .014], w: bawah, b: [['kain', 1]] }], 14);
}

let badan = null, garis = null; const simpan = new Map();
export function buatTubuh(rupa) {
  const kunci = JSON.stringify(rupa); let g = simpan.get(kunci); if (!g) { if (simpan.size > 60) { const [k, lama] = simpan.entries().next().value; if (!lama.userData.dipakai) { lama.dispose(); simpan.delete(k); } } simpan.set(kunci, g = jahit(rupa)); } badan ||= bahanTokoh(); garis ||= bahanGaris(.85);
  const akar = new T.Group(), tulang = {}, daftar = TULANG.map(([n, induk, p]) => { const b = new T.Bone(); b.name = n; const q = induk ? TULANG[NOMOR[induk]][2] : [0, 0, 0]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b.userData.asal = b.position.clone(); tulang[n] = b; if (induk) tulang[induk].add(b); return b; });
  akar.add(tulang.pinggul); akar.updateMatrixWorld(true); const rangka = new T.Skeleton(daftar), skala = [.95, 1, 1.05][rupa.tinggi] * (rupa.jk === 'P' ? .975 : 1), kulit = []; akar.scale.setScalar(skala); g.userData.dipakai = true;
  for (const b of [badan, garis]) { const m = new T.SkinnedMesh(g, b); m.bind(rangka, new T.Matrix4()); m.frustumCulled = false; if (b === badan) m.castShadow = m.receiveShadow = true; akar.add(m); kulit.push(m); }
  return { rupa, akar, tulang, skala, kulit, garis: kulit[1], buang() { rangka.dispose(); g.userData.dipakai = false; } };
}
