// Jahit: alat merangkai titik-titik menjadi satu kulit yang digerakkan tulang.
import * as T from 'three';
import { jepit, TAU } from '../inti/mat.js';
import { PETAK } from './lukis.js';

// Nama tulang, induknya, dan letaknya (meter). Tokoh menghadap +z, kiri tokoh = +x. Tinggi sekitar 7,7 kali kepala.
export const TULANG = [
  ['pinggul', null, [0, .965, 0]], ['dada', 'pinggul', [0, 1.16, 0]], ['kepala', 'dada', [0, 1.5, -.012]],
  ['lenganKi', 'dada', [.176, 1.425, -.008]], ['sikuKi', 'lenganKi', [.222, 1.165, -.014]], ['tanganKi', 'sikuKi', [.256, .925, .012]],
  ['lenganKa', 'dada', [-.176, 1.425, -.008]], ['sikuKa', 'lenganKa', [-.222, 1.165, -.014]], ['tanganKa', 'sikuKa', [-.256, .925, .012]],
  ['pahaKi', 'pinggul', [.088, .935, 0]], ['lututKi', 'pahaKi', [.092, .505, .008]], ['kakiKi', 'lututKi', [.093, .085, -.014]],
  ['pahaKa', 'pinggul', [-.088, .935, 0]], ['lututKa', 'pahaKa', [-.092, .505, .008]], ['kakiKa', 'lututKa', [-.093, .085, -.014]],
  ['kain', 'dada', [0, 1.4, -.1]],
];
export const NOMOR = Object.fromEntries(TULANG.map((t, i) => [t[0], i]));
export const LUKIS = { muka: 20, kain: 21, rambut: 22 }; // cara warna diambil di bahan gambar
export const gelap = (w, k) => new T.Color(w).multiplyScalar(k), terang = (w, k) => new T.Color(w).lerp(new T.Color(0xffffff), k), campurWarna = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k);

export class Jahit {
  constructor(rinci = 1) { this.p = []; this.w = []; this.b = []; this.t = []; this.s = []; this.uv = []; this.o = []; this.h = []; this.i = []; this.sambung = []; this.garis = 1; this.corak = 0; this.halus = null; this.rinci = rinci; }
  static c = new T.Color();
  titik(p, warna, bobot, u = 0, v = 0) {
    this.p.push(p[0], p[1], p[2]); const c = Jahit.c.set(warna); this.w.push(c.r, c.g, c.b); this.s.push(0, this.corak); this.uv.push(u, v); this.o.push(this.garis); this.h.push(this.halus);
    const s = bobot.slice(0, 4), j = s.reduce((a, q) => a + q[1], 0) || 1; for (let k = 0; k < 4; k++) { this.b.push(s[k] ? NOMOR[s[k][0]] : 0); this.t.push(s[k] ? s[k][1] / j : 0); } return this.p.length / 3 - 1;
  }
  kain(nama, isi) { const a = this.corak, b = this.petak; this.corak = nama ? LUKIS.kain : 0; this.petak = nama; isi(); this.corak = a; this.petak = b; return this; }
  #uv(u, v) { const q = PETAK[this.petak]; return q ? [(q[0] + 3 + (q[2] - 6) * u) / 1024, (q[1] + 3 + (q[3] - 6) * v) / 1024] : [0, 0]; }

  // Pipa dari cincin-cincin: {p: pusat, r: [lebar, tebal], w: warna, b: bobot tulang atau fungsi(sudut), g: gelombang(sudut), y: naik(sudut)}.
  // Sudut 0 = depan. Sambungan gambar kain ada di belakang. sampai = [atas, bawah] bagian gambar yang dipakai.
  pipa(cincin, sisi = 14, { tutupAwal = true, tutupAkhir = true, acuan = null, sampai = [0, 1] } = {}) {
    const naik = acuan ? true : cincin.at(-1).p[1] >= cincin[0].p[1], jauh = [0]; for (let k = 1; k < cincin.length; k++) jauh.push(jauh[k - 1] + Math.hypot(...[0, 1, 2].map(q => cincin[k].p[q] - cincin[k - 1].p[q])) + 1e-6);
    const baris = cincin.map((c, k) => {
      const a = cincin[Math.max(0, k - 1)].p, b = cincin[Math.min(cincin.length - 1, k + 1)].p, d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d.lengthSq() < 1e-10) d.set(0, 1, 0); d.normalize(); if (!acuan && d.y < 0) d.negate();
      const v = new T.Vector3(...(acuan || [0, 0, 1])); v.addScaledVector(d, -v.dot(d)).normalize(); const u = new T.Vector3().crossVectors(d, v), f = jauh[k] / jauh.at(-1), t = sampai[0] + (sampai[1] - sampai[0]) * (cincin.at(-1).p[1] >= cincin[0].p[1] ? 1 - f : f);
      const r = Array.from({ length: sisi + 1 }, (_, i) => { const s = i / sisi * TAU + Math.PI, g = c.g ? c.g(s) : 1, x = Math.sin(s) * c.r[0] * g, z = Math.cos(s) * c.r[1] * g; return this.titik([c.p[0] + u.x * x + v.x * z, c.p[1] + u.y * x + v.y * z + (c.y ? c.y(s) : 0), c.p[2] + u.z * x + v.z * z], c.w, typeof c.b === 'function' ? c.b(s) : c.b, ...this.#uv(i / sisi, t)); }); this.sambung.push([r[0], r[sisi]]); return r;
    });
    for (let k = 0; k < baris.length - 1; k++) for (let i = 0; i < sisi; i++) { const j = i + 1, a = baris[k][i], b = baris[k][j], c = baris[k + 1][i], d = baris[k + 1][j]; naik ? this.i.push(a, b, c, b, d, c) : this.i.push(a, c, b, b, c, d); }
    const tutup = (c, r, atas) => { const m = this.titik(c.p, c.w, typeof c.b === 'function' ? c.b(0) : c.b, ...this.#uv(.5, .5)); for (let i = 0; i < sisi; i++) atas ? this.i.push(m, r[i], r[i + 1]) : this.i.push(m, r[i + 1], r[i]); };
    if (tutupAwal) tutup(cincin[0], baris[0], !naik); if (tutupAkhir) tutup(cincin.at(-1), baris.at(-1), naik); return this;
  }

  // Kisi titik bebas: baris[k][i] = {p, w, b, u, v}. putar = kolom terakhir menyambung ke kolom pertama
  kisi(baris, { putar = false, balik = false } = {}) { const r = baris.map(b => b.map(q => this.titik(q.p, q.w, q.b, q.u, q.v))); for (let k = 0; k < r.length - 1; k++) { const n = r[k].length; for (let i = 0; i < (putar ? n : n - 1); i++) { const j = (i + 1) % n, a = r[k][i], b = r[k][j], c = r[k + 1][i], d = r[k + 1][j]; balik ? this.i.push(a, c, b, b, c, d) : this.i.push(a, b, c, b, d, c); } } return r; }
  // Lembaran kain dari baris-baris titik [letak, bobot], misalnya kerah atau sisi jaket
  lembar(baris, warna, balik = false) { const n = baris.length - 1; this.kisi(baris.map((b, k) => b.map(([p, q], i) => { const [u, v] = this.#uv(i / (b.length - 1), 1 - k / n); return { p, w: typeof warna === 'function' ? warna(k / n, i / (b.length - 1)) : warna, b: q, u, v }; })), { balik }); return this; }

  bola(p, r, warna, bobot, { sisi = 12, tinggi = 8, ubah = null, putar = null } = {}) {
    const g = new T.SphereGeometry(1, sisi, tinggi), a = g.attributes.position, m = this.p.length / 3, v = new T.Vector3(), e = putar && new T.Euler(...putar), b = typeof bobot === 'string' ? [[bobot, 1]] : bobot;
    for (let i = 0; i < a.count; i++) { v.set(a.getX(i) * r[0], a.getY(i) * r[1], a.getZ(i) * r[2]); ubah?.(v); if (e) v.applyEuler(e); this.titik([p[0] + v.x, p[1] + v.y, p[2] + v.z], warna, b); } for (let k = 0; k <= tinggi; k++) this.sambung.push([m + k * (sisi + 1), m + k * (sisi + 1) + sisi]);
    for (const q of g.index.array) this.i.push(m + q); return this;
  }
  kotak(p, u, warna, bobot, putar = [0, 0, 0], tumpul = .14) { const g = new T.BoxGeometry(...u, 3, 3, 3), a = g.attributes.position, m = this.p.length / 3, v = new T.Vector3(), e = new T.Euler(...putar); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const n = [v.x / u[0] * 2, v.y / u[1] * 2, v.z / u[2] * 2], h = Math.hypot(...n), k = 1 - tumpul * jepit(h - 1, 0, 1); v.multiplyScalar(k).applyEuler(e); this.titik([p[0] + v.x, p[1] + v.y, p[2] + v.z], warna, bobot); } for (const q of g.index.array) this.i.push(m + q); return this; }

  // Sehelai rambut pipih dan runcing: dari pangkal a, lewat b, ke ujung c. n = arah luar kepala
  helai(a, b, c, lebar, warna, { tebal = .34, n = null, ruas = 5, u0 = Math.random(), bobot = [['kepala', 1]] } = {}) {
    const uv = PETAK.rambut, A = new T.Vector3(...a), B = new T.Vector3(...b), C = new T.Vector3(...c), P = new T.Vector3(), Q = new T.Vector3(), S = new T.Vector3(), N = new T.Vector3(), baris = [], simpan = this.corak; this.corak = LUKIS.rambut; const uu = .1 + (u0 % 1) * .62;
    for (let i = 0; i <= ruas; i++) {
      const t = i / ruas, q = 1 - t; P.set(0, 0, 0).addScaledVector(A, q * q).addScaledVector(B, 2 * q * t).addScaledVector(C, t * t); Q.subVectors(B, A).multiplyScalar(q).addScaledVector(C, t).addScaledVector(B, -t).normalize(); n ? N.set(...n) : N.copy(P); N.normalize(); S.crossVectors(Q, N).normalize(); N.crossVectors(S, Q).normalize();
      const w = lebar * (i === ruas ? .03 : (.55 + .75 * Math.sin(Math.PI * (t * .82 + .12))) * (1 - t ** 3 * .55)), h = w * tebal, tit = (k, m, z) => { const x = P.clone().addScaledVector(S, k * w).addScaledVector(N, m * h); return { p: [x.x, x.y, x.z], w: warna, b: bobot, u: (uv[0] + 4 + (uv[2] - 8) * (uu + z * .26)) / 1024, v: (uv[1] + 4 + (uv[3] - 8) * t) / 1024 }; };
      baris.push([tit(-1, -.3, 0), tit(-.5, .8, .28), tit(.18, 1, .6), tit(1, -.3, 1)]);
    }
    this.kisi(baris); this.corak = simpan; return this;
  }

  jadi() {
    const g = new T.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); F('position', this.p, 3); F('color', this.w, 3); F('sifat', this.s, 2); F('uvT', this.uv, 2); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.b, 4)); F('skinWeight', this.t, 4); g.setIndex(this.i); g.computeVertexNormals(); const n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3();
    for (const [a, b] of this.sambung) { v.fromBufferAttribute(n, a).add(q.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    // titik yang berimpit diberi arah garis tepi yang sama
    const peta = new Map(), arah = new Float32Array(this.p.length), k = i => `${Math.round(this.p[i * 3] * 5e3)},${Math.round(this.p[i * 3 + 1] * 5e3)},${Math.round(this.p[i * 3 + 2] * 5e3)}`;
    for (let i = 0; i < n.count; i++) { const s = k(i), a = peta.get(s) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); peta.set(s, a); } for (let i = 0; i < n.count; i++) { const a = peta.get(k(i)), l = Math.hypot(...a) || 1; for (let z = 0; z < 3; z++) arah[i * 3 + z] = a[z] / l * this.o[i]; } g.setAttribute('arah', new T.BufferAttribute(arah, 3));
    // wajah diberi arah cahaya yang lebih bulat supaya bayangannya bersih seperti gambar anime
    for (let i = 0; i < n.count; i++) { const h = this.h[i]; if (!h) continue; q.set((this.p[i * 3] - h[0]) / h[3], (this.p[i * 3 + 1] - h[1]) / h[4], (this.p[i * 3 + 2] - h[2]) / h[5]).normalize(); v.fromBufferAttribute(n, i).lerp(q, h[6]).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    return g;
  }
}
