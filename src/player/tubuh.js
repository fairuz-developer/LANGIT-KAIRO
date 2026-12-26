// Tubuh tokoh kartun: satu "kulit" halus yang digerakkan tulang. Semua bentuk dibuat lewat kode.
import * as T from 'three';
import { bahanKartun, bahanGaris } from '../inti/bahan.js';
import { TAU } from '../inti/mat.js';

// Nama tulang, induknya, dan letaknya (meter). Tokoh menghadap +z, kiri tokoh = +x.
const TULANG = [
  ['pinggul', null, [0, .8, 0]], ['dada', 'pinggul', [0, .98, 0]], ['kepala', 'dada', [0, 1.25, 0]],
  ['lenganKi', 'dada', [.165, 1.17, 0]], ['sikuKi', 'lenganKi', [.225, .96, 0]], ['tanganKi', 'sikuKi', [.27, .765, .01]],
  ['lenganKa', 'dada', [-.165, 1.17, 0]], ['sikuKa', 'lenganKa', [-.225, .96, 0]], ['tanganKa', 'sikuKa', [-.27, .765, .01]],
  ['pahaKi', 'pinggul', [.085, .77, 0]], ['lututKi', 'pahaKi', [.092, .43, .005]], ['kakiKi', 'lututKi', [.092, .09, 0]],
  ['pahaKa', 'pinggul', [-.085, .77, 0]], ['lututKa', 'pahaKa', [-.092, .43, .005]], ['kakiKa', 'lututKa', [-.092, .09, 0]],
  ['mataKi', 'kepala', [.083, 1.455, .185]], ['mataKa', 'kepala', [-.083, 1.455, .185]], ['mulut', 'kepala', [0, 1.355, .195]],
  ['kainKi', 'dada', [.1, 1.1, -.13]], ['punggung', 'dada', [0, 1.08, -.15]],
];
const NOMOR = Object.fromEntries(TULANG.map((t, i) => [t[0], i]));
const KEPALA = [0, 1.45, 0], JARI = [.212, .222, .205];

export const GAYA = {
  ikhwan: { kulit: 0xd99a6c, baju: 0xfff3dc, luar: 0x17908f, celana: 0x2f3b73, sepatu: 0x7a4128, hias: 0xffc23d, alis: 0x2a1a22, tas: 0xb5603a },
  akhwat: { kulit: 0xe8ad80, baju: 0x2f4a9c, luar: 0xff7f6b, celana: 0x27346e, sepatu: 0x8a4a34, hias: 0xffc23d, alis: 0x4a2c26, tas: 0xb5603a },
};

class Jahit {
  constructor() { this.p = []; this.w = []; this.b = []; this.t = []; this.i = []; }
  titik(p, warna, bobot) { this.p.push(...p); const c = Jahit.c.set(warna); this.w.push(c.r, c.g, c.b); const s = bobot.slice(0, 4), j = s.reduce((a, q) => a + q[1], 0); for (let k = 0; k < 4; k++) { this.b.push(s[k] ? NOMOR[s[k][0]] : 0); this.t.push(s[k] ? s[k][1] / j : 0); } return this.p.length / 3 - 1; }
  static c = new T.Color();

  // Pipa dari cincin-cincin: {p: pusat, r: [lebar, tebal], w: warna, b: bobot tulang atau fungsi(sudut)}
  pipa(cincin, sisi = 14, { tutupAwal = true, tutupAkhir = true, balik = false } = {}) {
    const baris = cincin.map((c, k) => {
      const a = cincin[Math.max(0, k - 1)].p, b = cincin[Math.min(cincin.length - 1, k + 1)].p, d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d.lengthSq() < 1e-9) d.set(0, 1, 0); d.normalize(); if (d.y < 0) d.negate();
      const v = new T.Vector3(0, 0, 1).addScaledVector(d, -d.z).normalize(), u = new T.Vector3().crossVectors(d, v);
      return Array.from({ length: sisi }, (_, i) => { const s = i / sisi * TAU, x = Math.sin(s) * c.r[0], z = Math.cos(s) * c.r[1]; return this.titik([c.p[0] + u.x * x + v.x * z, c.p[1] + u.y * x + v.y * z + (c.y ? c.y(s) : 0), c.p[2] + u.z * x + v.z * z], c.w, typeof c.b === 'function' ? c.b(s) : c.b); });
    });
    const naik = cincin.at(-1).p[1] > cincin[0].p[1], lipat = naik !== balik;
    for (let k = 0; k < baris.length - 1; k++) for (let i = 0; i < sisi; i++) { const j = (i + 1) % sisi, a = baris[k][i], b = baris[k][j], c = baris[k + 1][i], d = baris[k + 1][j]; lipat ? this.i.push(a, b, c, b, d, c) : this.i.push(a, c, b, b, c, d); }
    const tutup = (c, r, atas) => { const m = this.titik(c.p, c.w, typeof c.b === 'function' ? c.b(0) : c.b); for (let i = 0; i < sisi; i++) { const j = (i + 1) % sisi; atas ? this.i.push(m, r[i], r[j]) : this.i.push(m, r[j], r[i]); } };
    if (tutupAwal) tutup(cincin[0], baris[0], !lipat); if (tutupAkhir) tutup(cincin.at(-1), baris.at(-1), lipat); return this;
  }

  bola(p, r, warna, tulang, { sisi = 14, tinggi = 10, ubah = null } = {}) {
    const g = new T.SphereGeometry(1, sisi, tinggi), a = g.attributes.position, m = this.p.length / 3, v = new T.Vector3();
    for (let i = 0; i < a.count; i++) { v.set(a.getX(i) * r[0], a.getY(i) * r[1], a.getZ(i) * r[2]); ubah?.(v); this.titik([p[0] + v.x, p[1] + v.y, p[2] + v.z], warna, [[tulang, 1]]); }
    for (const q of g.index.array) this.i.push(m + q); return this;
  }

  // Kerudung atau rambut: selubung kepala dengan bukaan wajah. buka(sudut) = lebar bukaan dalam derajat
  selubung(tebal, warna, buka, tulang = 'kepala', sisi = 26) {
    const n = 9, baris = []; for (let k = 0; k <= n; k++) { const r = []; for (let i = 0; i < sisi; i++) { const s = i / sisi * TAU, a0 = buka(s) * Math.PI / 180, u = Math.max(0, k - 1) / (n - 1), a = k === 0 ? a0 : a0 + (Math.PI - a0) * u * .999, q = k === 0 ? tebal * .15 : tebal * (1 + .25 * Math.sin(u * Math.PI)); r.push(this.titik([KEPALA[0] + Math.sin(a) * Math.cos(s) * (JARI[0] + q), KEPALA[1] + Math.sin(a) * Math.sin(s) * (JARI[1] + q), KEPALA[2] + Math.cos(a) * (JARI[2] + q)], warna, [[tulang, 1]])); } baris.push(r); }
    for (let k = 0; k < n; k++) for (let i = 0; i < sisi; i++) { const j = (i + 1) % sisi, a = baris[k][i], b = baris[k][j], c = baris[k + 1][i], d = baris[k + 1][j]; this.i.push(a, c, b, b, c, d); } return this;
  }

  // Menempelkan lingkaran pipih di permukaan wajah (mata, pipi)
  tempel(yaw, naik, rx, ry, warna, tulang, tinggi, { sisi = 18, y0 = -1, y1 = 1 } = {}) {
    const f = (x, y) => { const a = yaw + x / JARI[0], b = naik + y / JARI[1], k = 1 + tinggi / JARI[0]; return [KEPALA[0] + Math.sin(a) * Math.cos(b) * JARI[0] * k, KEPALA[1] + Math.sin(b) * JARI[1] * k, KEPALA[2] + Math.cos(a) * Math.cos(b) * JARI[2] * k]; };
    const m = this.titik(f(0, ry * (y0 + y1) / 2), warna, [[tulang, 1]]), r = []; for (let i = 0; i < sisi; i++) { const s = i / sisi * TAU; r.push(this.titik(f(Math.cos(s) * rx, Math.min(y1, Math.max(y0, Math.sin(s))) * ry), warna, [[tulang, 1]])); }
    for (let i = 0; i < sisi; i++) this.i.push(m, r[i], r[(i + 1) % sisi]); return this;
  }
  // Garis lengkung di wajah (alis, mulut, bulu mata)
  goresan(titik, tebal, warna, tulang, tinggi) {
    const f = (x, y) => { const a = x / JARI[0], b = y / JARI[1], k = 1 + tinggi / JARI[0]; return [KEPALA[0] + Math.sin(a) * Math.cos(b) * JARI[0] * k, KEPALA[1] + Math.sin(b) * JARI[1] * k, KEPALA[2] + Math.cos(a) * Math.cos(b) * JARI[2] * k]; };
    let lalu = null; titik.forEach(([x, y], i) => { const a = titik[Math.max(0, i - 1)], b = titik[Math.min(titik.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, t = tebal * (.35 + .65 * Math.sin((i + .35) / (titik.length - .3) * Math.PI)); const q = [this.titik(f(x + nx * t, y + ny * t), warna, [[tulang, 1]]), this.titik(f(x - nx * t, y - ny * t), warna, [[tulang, 1]])]; if (lalu) { const [p0, p1] = lalu; b[0] >= a[0] ? this.i.push(p1, q[1], p0, p0, q[1], q[0]) : this.i.push(p0, q[0], p1, p1, q[0], q[1]); } lalu = q; }); return this;
  }
  kotak(p, u, warna, bobot, putar = [0, 0, 0]) { const g = new T.BoxGeometry(...u, 2, 2, 2), a = g.attributes.position, m = this.p.length / 3, v = new T.Vector3(), e = new T.Euler(...putar); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const l = 1 - .1 * (Math.abs(v.x / u[0] * 2) + Math.abs(v.y / u[1] * 2) + Math.abs(v.z / u[2] * 2) - 1); v.multiplyScalar(l).applyEuler(e); this.titik([p[0] + v.x, p[1] + v.y, p[2] + v.z], warna, bobot); } for (const q of g.index.array) this.i.push(m + q); return this; }

  jadi() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.w, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.b, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.t, 4)); g.setAttribute('nyala', new T.Float32BufferAttribute(new Float32Array(this.p.length / 3), 1)); g.setIndex(this.i); g.computeVertexNormals();
    // titik yang berimpit diberi arah garis tepi yang sama
    const peta = new Map(), n = g.attributes.normal, arah = new Float32Array(this.p.length), k = i => `${Math.round(this.p[i * 3] * 4e3)},${Math.round(this.p[i * 3 + 1] * 4e3)},${Math.round(this.p[i * 3 + 2] * 4e3)}`;
    for (let i = 0; i < n.count; i++) { const q = k(i), v = peta.get(q) || [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); peta.set(q, v); } for (let i = 0; i < n.count; i++) { const v = peta.get(k(i)), l = Math.hypot(...v) || 1; arah.set([v[0] / l, v[1] / l, v[2] / l], i * 3); }
    g.setAttribute('arah', new T.BufferAttribute(arah, 3)); return g;
  }
}

function jahit(jenis) {
  const j = new Jahit(), G = GAYA[jenis], P = jenis === 'akhwat', D = [['dada', 1]], H = [['pinggul', 1]], DH = [['dada', 1], ['pinggul', 1]];
  // kaki dan sepatu
  for (const [s, x] of [['Ki', 1], ['Ka', -1]]) {
    const a = 'paha' + s, b = 'lutut' + s, c = 'kaki' + s;
    j.pipa([{ p: [x * .08, .8, 0], r: [.082, .092], w: G.celana, b: [['pinggul', 1], [a, 1]] }, { p: [x * .088, .68, 0], r: [.08, .088], w: G.celana, b: [[a, 1]] }, { p: [x * .09, .52, 0], r: [.07, .076], w: G.celana, b: [[a, 1]] }, { p: [x * .092, .43, .004], r: [.064, .07], w: G.celana, b: [[a, 1], [b, 1]] }, { p: [x * .092, .34, 0], r: [.062, .066], w: G.celana, b: [[b, 1]] }, { p: [x * .092, .17, -.004], r: [.066, .07], w: G.celana, b: [[b, 1]] }, { p: [x * .092, .125, -.004], r: [.07, .074], w: G.celana, b: [[b, 1]] }], 12);
    j.pipa([{ p: [x * .092, .15, -.004], r: [.045, .048], w: G.sepatu, b: [[b, 1], [c, 1]] }, { p: [x * .092, .07, -.004], r: [.05, .055], w: G.sepatu, b: [[c, 1]] }], 10);
    j.bola([x * .096, .055, .045], [.062, .06, .125], G.sepatu, c, { ubah: v => { if (v.y < -.03) v.y = -.03; } }); j.bola([x * .096, .016, .045], [.068, .02, .132], 0xfff0d2, c, { tinggi: 6 });
  }
  // badan
  const bagi = (d, k) => s => { const x = Math.sin(s), ki = Math.max(0, x), ka = Math.max(0, -x), t = 1 - Math.abs(x) * .5; return [['pinggul', d], ['pahaKi', k * (ki + t * .5)], ['pahaKa', k * (ka + t * .5)]]; };
  if (P) { // tunik panjang sampai betis
    j.pipa([{ p: [0, .27, 0], r: [.215, .2], w: G.hias, b: bagi(.35, .75) }, { p: [0, .3, 0], r: [.212, .197], w: G.hias, b: bagi(.35, .75) }, { p: [0, .3, 0], r: [.212, .197], w: G.baju, b: bagi(.35, .75) }, { p: [0, .45, 0], r: [.195, .175], w: G.baju, b: bagi(.4, .7) }, { p: [0, .64, 0], r: [.172, .148], w: G.baju, b: bagi(.6, .4) }, { p: [0, .78, 0], r: [.15, .122], w: G.baju, b: H }, { p: [0, .9, 0], r: [.125, .098], w: G.baju, b: DH }, { p: [0, 1.02, 0], r: [.138, .108], w: G.baju, b: D }, { p: [0, 1.13, 0], r: [.15, .108], w: G.baju, b: D }, { p: [0, 1.2, 0], r: [.115, .088], w: G.baju, b: D }, { p: [0, 1.25, 0], r: [.06, .06], w: G.baju, b: D }], 18);
    j.pipa([{ p: [0, .885, 0], r: [.135, .108], w: G.hias, b: DH }, { p: [0, .925, 0], r: [.133, .106], w: G.hias, b: DH }], 18);
  } else { // koko putih dengan rompi
    j.pipa([{ p: [0, .62, 0], r: [.168, .14], w: G.baju, b: bagi(.7, .3) }, { p: [0, .78, 0], r: [.15, .118], w: G.baju, b: H }, { p: [0, .9, 0], r: [.135, .102], w: G.baju, b: DH }, { p: [0, 1.03, 0], r: [.155, .112], w: G.baju, b: D }, { p: [0, 1.14, 0], r: [.165, .11], w: G.baju, b: D }, { p: [0, 1.205, 0], r: [.12, .088], w: G.baju, b: D }, { p: [0, 1.235, 0], r: [.068, .066], w: G.baju, b: D }, { p: [0, 1.275, 0], r: [.066, .064], w: G.hias, b: D }], 18);
    // rompi terbuka di depan
    const lapis = (b0, b1, n, warna, k) => { const baris = [[.67, .17, .143, [['pinggul', 1]]], [.8, .161, .129, H], [.92, .148, .114, DH], [1.04, .168, .124, D], [1.14, .176, .12, D], [1.2, .134, .1, D]].map(([y, rx, rz, b]) => Array.from({ length: n + 1 }, (_, i) => { const s = b0 + (b1 - b0) * i / n; return j.titik([Math.sin(s) * rx * k, y, Math.cos(s) * rz * k], warna, b); })); for (let q = 0; q < 5; q++) for (let i = 0; i < n; i++) { const a = baris[q][i], b = baris[q][i + 1], c = baris[q + 1][i], d = baris[q + 1][i + 1]; j.i.push(a, b, c, b, d, c); } };
    lapis(.42, TAU - .42, 18, G.luar, 1); lapis(.38, .56, 2, G.hias, 1.02); lapis(TAU - .56, TAU - .38, 2, G.hias, 1.02);
    for (let i = 0; i < 3; i++) j.bola([0, 1.12 - i * .1, .108 - Math.abs(i - .3) * .002], [.011, .011, .008], G.hias, 'dada', { sisi: 8, tinggi: 6 });
  }
  // lengan dan tangan
  for (const [s, x] of [['Ki', 1], ['Ka', -1]]) {
    const a = 'lengan' + s, b = 'siku' + s, c = 'tangan' + s, w = P ? G.baju : G.baju, l = P ? .012 : .004;
    j.bola([x * .163, 1.155, 0], [.066, .064, .064], P ? G.baju : G.luar, a, { sisi: 12, tinggi: 8 });
    j.pipa([{ p: [x * .16, 1.17, 0], r: [.056, .058], w, b: [['dada', 1], [a, 2]] }, { p: [x * .195, 1.07, 0], r: [.055, .056], w, b: [[a, 1]] }, { p: [x * .225, .96, 0], r: [.05, .051], w, b: [[a, 1], [b, 1]] }, { p: [x * .247, .87, .004], r: [.053 + l, .054 + l], w, b: [[b, 1]] }, { p: [x * .264, .8, .008], r: [.058 + l * 1.6, .06 + l * 1.6], w, b: [[b, 1]] }, { p: [x * .264, .8, .008], r: [.058 + l * 1.6, .06 + l * 1.6], w: G.hias, b: [[b, 1]] }, { p: [x * .268, .782, .009], r: [.059 + l * 1.6, .061 + l * 1.6], w: G.hias, b: [[b, 1]] }], 12);
    j.bola([x * .278, .735, .014], [.04, .052, .044], G.kulit, c, { sisi: 12, tinggi: 8 }); j.bola([x * .262, .745, .052], [.017, .03, .018], G.kulit, c, { sisi: 8, tinggi: 6 }); j.bola([x * .285, .7, .02], [.034, .036, .036], G.kulit, c, { sisi: 10, tinggi: 7 });
  }
  // leher dan kepala
  j.pipa([{ p: [0, 1.19, 0], r: [.056, .056], w: G.kulit, b: D }, { p: [0, 1.32, .005], r: [.054, .056], w: G.kulit, b: [['kepala', 1]] }], 12);
  j.bola(KEPALA, JARI, G.kulit, 'kepala', { sisi: 26, tinggi: 18, ubah: v => { if (v.y < 0) { const k = 1 + v.y * .55; v.x *= k; v.z *= 1 + v.y * .2; } } });
  // wajah
  for (const [s, x] of [['Ki', 1], ['Ka', -1]]) {
    const m = 'mata' + s, y = x * .405;
    j.tempel(y, .02, .043, .056, 0xfffaf0, m, .004); j.tempel(y - x * .02, .01, .032, .045, P ? 0x7a4a2a : 0x5a3320, m, .006); j.tempel(y - x * .02, .012, .02, .03, 0x20101c, m, .008); j.tempel(y - x * .02 + .045, .10, .0105, .0125, 0xffffff, m, .010, { sisi: 10 }); j.tempel(y - x * .02 - .05, -.07, .006, .007, 0xffe9c9, m, .010, { sisi: 8 });
    const X = y * JARI[0]; j.goresan([-.05, -.036, -.018, 0, .018, .036, .05].map(q => [X + q, .004 + .058 * Math.sqrt(Math.max(0, 1 - (q / .054) ** 2))]), P ? .0095 : .0075, 0x20101c, m, .010); if (P) j.goresan([[X + x * .044, .034], [X + x * .058, .044], [X + x * .068, .058]], .0055, 0x20101c, m, .010);
    j.goresan([-.044, -.022, 0, .022, .044].map(q => [X + x * .004 + q, .104 - q * q * 7 + q * x * -.08]), P ? .006 : .0095, G.alis, 'kepala', .006); j.tempel(x * .62, -.33, .03, .018, 0xf08a72, 'kepala', .003, { sisi: 12 });
  }
  j.goresan([-.036, -.024, -.012, 0, .012, .024, .036].map(q => [q, -.098 + q * q * 11]), .0068, 0x7a2c34, 'mulut', .006); j.bola([0, 1.425, .205], [.017, .015, .018], P ? 0xdf9d72 : 0xcd8c60, 'kepala', { sisi: 8, tinggi: 6 });
  if (P) { // kerudung menutup rambut, leher, dan dada
    j.selubung(.026, G.luar, s => { const a = Math.sin(s); return a > 0 ? 55 - a * 9 : 55 + a * -9; }); j.selubung(.013, 0xfff0dc, s => { const a = Math.sin(s); return a > 0 ? 52 - a * 10 : 52 - a * 8; });
    j.pipa([{ p: [0, 1.36, -.005], r: [.165, .165], w: G.luar, b: [['kepala', 1]] }, { p: [0, 1.28, -.002], r: [.128, .13], w: G.luar, b: [['kepala', 1], ['dada', 1]] }, { p: [0, 1.215, 0], r: [.168, .142], w: G.luar, b: D }, { p: [0, 1.13, 0], r: [.216, .168], w: G.luar, b: D }, { p: [0, 1.05, .004], r: [.232, .178], w: G.luar, b: D, y: s => Math.cos(s) * -.035 }, { p: [0, 1.035, .004], r: [.232, .178], w: 0xffb09c, b: D, y: s => Math.cos(s) * -.035 }], 20, { tutupAwal: false });
    j.pipa([{ p: [.06, 1.3, -.15], r: [.075, .035], w: G.luar, b: [['kainKi', 1], ['dada', 1]] }, { p: [.07, 1.12, -.2], r: [.085, .028], w: G.luar, b: [['kainKi', 1]] }, { p: [.08, .93, -.21], r: [.07, .02], w: 0xffb09c, b: [['kainKi', 1]] }], 10); j.bola([.15, 1.3, .125], [.018, .018, .012], G.hias, 'dada', { sisi: 8, tinggi: 6 });
  } else { // rambut, telinga, dan peci
    j.selubung(.012, 0x2b1a20, s => { const a = Math.sin(s), c = Math.abs(Math.cos(s)); return a > 0 ? 62 + c * 14 : 78 + c * 14 - a * 62; });
    for (const x of [1, -1]) { j.bola([x * .213, 1.44, -.005], [.028, .042, .032], G.kulit, 'kepala', { sisi: 10, tinggi: 8 }); j.goresan([[x * .205, .02], [x * .213, -.02], [x * .205, -.055]], .011, 0x2b1a20, 'kepala', .014); }
    const e = 1.555; j.pipa([{ p: [0, e, -.012], r: [.198, .194], w: 0x1c1a3c, b: [['kepala', 1]] }, { p: [0, e + .028, -.014], r: [.197, .193], w: 0x1c1a3c, b: [['kepala', 1]] }, { p: [0, e + .028, -.014], r: [.198, .194], w: G.hias, b: [['kepala', 1]] }, { p: [0, e + .046, -.015], r: [.197, .193], w: G.hias, b: [['kepala', 1]] }, { p: [0, e + .046, -.015], r: [.196, .192], w: 0x1c1a3c, b: [['kepala', 1]] }, { p: [0, e + .135, -.024], r: [.178, .176], w: 0x25224c, b: [['kepala', 1]] }, { p: [0, e + .15, -.026], r: [.155, .154], w: 0x2f2b5c, b: [['kepala', 1]] }], 22);
  }
  // tas selempang
  const tali = P ? [.158, .128, 1.02] : [.176, .134, 1.0]; let lalu = null; const pertama = []; for (let i = 0; i <= 20; i++) { const s = i / 20 * TAU, x = Math.sin(s), z = Math.cos(s), y = tali[2] - x * .2, k = 1 + (P && y > 1.02 ? .42 : 0) + .02 - (y > 1.14 ? (y - 1.14) * 1.5 : 0), q = [-.02, .02].map(d => j.titik([x * tali[0] * k, y + d, z * tali[1] * k], G.tas, [['dada', y > .92 ? 1 : .5], ['pinggul', y > .92 ? 0.01 : .5]])); if (lalu) j.i.push(lalu[0], q[0], lalu[1], q[0], q[1], lalu[1]); lalu = q; }
  j.kotak([P ? .2 : .205, .74, -.02], [.07, .16, .2], G.tas, H, [0, 0, .06]); j.kotak([P ? .222 : .228, .785, -.02], [.045, .09, .212], 0x8c4428, H, [0, 0, .06]); j.bola([P ? .25 : .256, .75, -.02], [.012, .018, .018], G.hias, 'pinggul', { sisi: 8, tinggi: 6 });
  return j.jadi();
}

const simpan = {}; let bahanBadan = null, garisBadan = null;
export function buatTubuh(jenis) {
  const g = simpan[jenis] ||= jahit(jenis); bahanBadan ||= bahanKartun({ tepiCahaya: .35 }); garisBadan ||= bahanGaris(1.05);
  const akar = new T.Group(), tulang = {}, daftar = TULANG.map(([n, induk, p]) => { const b = new T.Bone(); b.name = n; const q = induk ? TULANG[NOMOR[induk]][2] : [0, 0, 0]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b.userData.asal = b.position.clone(); tulang[n] = b; if (induk) tulang[induk].add(b); return b; });
  akar.add(tulang.pinggul); akar.updateMatrixWorld(true); const rangka = new T.Skeleton(daftar);
  for (const b of [bahanBadan, garisBadan]) { const m = new T.SkinnedMesh(g, b); m.bind(rangka, new T.Matrix4()); m.frustumCulled = false; if (b === bahanBadan) m.castShadow = m.receiveShadow = true; akar.add(m); }
  // Qalam: pena bambu raksasa di punggung, senjata untuk tahap berikutnya
  const pena = buatQalam(); pena.position.set(0, .02, -.045); pena.rotation.z = .62; tulang.punggung.add(pena);
  return { jenis, akar, tulang, pena };
}

function buatQalam() {
  const g = new T.LatheGeometry([[0, -.5], [.02, -.495], [.026, -.42], [.03, -.41], [.026, -.4], [.026, -.05], [.031, -.04], [.026, -.03], [.028, .3], [.033, .31], [.028, .32], [.026, .4], [.0, .56]].map(p => new T.Vector2(...p)), 10), n = g.attributes.position.count, w = new Float32Array(n * 3), c = new T.Color(), nyala = new Float32Array(n);
  for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i); c.set(y > .45 ? 0x4a2bc0 : y > .3 ? 0xffc23d : Math.abs(y + .04) < .012 || Math.abs(y + .41) < .012 ? 0x8a4f2a : 0xe0a862); c.toArray(w, i * 3); nyala[i] = y > .45 ? -.8 : 0; }
  g.setAttribute('color', new T.BufferAttribute(w, 3)); g.setAttribute('nyala', new T.BufferAttribute(nyala, 1)); g.setAttribute('arah', g.attributes.normal.clone()); const q = new T.Group(), a = new T.Mesh(g, bahanKartun({ tepiCahaya: .35 })); a.castShadow = true; q.add(a, new T.Mesh(g, bahanGaris(1))); return q;
}
