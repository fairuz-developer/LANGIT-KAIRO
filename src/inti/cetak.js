// Cetak menggabungkan ribuan bentuk sederhana menjadi sedikit benda besar, supaya ringan di HP.
import * as T from 'three';

const _m = new T.Matrix4(), _n = new T.Matrix3(), _v = new T.Vector3(), _w = new T.Color(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();

const simpan = new Map();
const ambil = (nama, buat) => { let g = simpan.get(nama); if (!g) simpan.set(nama, g = buat()); return g; };
export const BENTUK = {
  lembar: () => ambil('lembar', () => new T.PlaneGeometry(1, 1)),
  piring: () => ambil('piring', () => { const g = new T.SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, .62); g.rotateX(-Math.PI / 2); g.translate(0, 0, .82); const a = g.clone(); a.index.array.reverse(); a.attributes.normal.array.forEach((v, i, n) => { n[i] = -v; }); return gabung(g, a); }),
  kotak: () => ambil('kotak', () => new T.BoxGeometry(1, 1, 1)),
  // kotak bersudut tumpul (ukuran asli), untuk badan kendaraan
  bulat: (w, h, d, r) => ambil(`bul${w}_${h}_${d}_${r}`, () => {
    const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, u = [w / 2, h / 2, d / 2], a = new T.Vector3();
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map((q, k) => Math.sign(q) * (Math.abs(q) > .4 ? u[k] : u[k] - r)), t = v.map((q, k) => Math.max(r - u[k], Math.min(u[k] - r, q))); a.set(v[0] - t[0], v[1] - t[1], v[2] - t[2]).normalize(); p.setXYZ(i, t[0] + a.x * r, t[1] + a.y * r, t[2] + a.z * r); n.setXYZ(i, a.x, a.y, a.z); }
    return g;
  }),
  // atap mobil: alas w1 x d1, atas w2 x d2, tinggi h (ukuran asli, dasar di y = 0)
  trapesium: (w1, d1, w2, d2, h) => ambil(`tra${w1}_${d1}_${w2}_${d2}_${h}`, () => { const g = new T.BoxGeometry(1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * (a ? w2 : w1), a ? h : 0, p.getZ(i) * (a ? d2 : d1)); } g.computeVertexNormals(); return g; }),
  // badan yang mengikuti penampang: lorong = berjajar di sumbu z [z, y bawah, tinggi, lebar]; tumpuk = bersusun ke atas [y, lebar, panjang, z]
  lorong: (nama, isi) => ambil('lor' + nama, () => susun(isi.map(([z, y, h, w]) => cincin(16, 5).map(([a, b]) => [a * w / 2, y + h / 2 + b * h / 2, z])), 1)),
  tumpuk: (nama, isi) => ambil('tum' + nama, () => susun(isi.map(([y, w, d, z]) => cincin(16, 6).map(([a, b]) => [a * w / 2, y, z - b * d / 2])), 1)),
  // serumpun daun yang menghadap ke atas (+y), untuk menutupi tajuk pohon
  rumpun: () => ambil('rumpun', () => { const p = [], n = []; for (const [x, z, a, l] of [[0, 0, .2, .5], [.55, .2, -.3, .42], [-.5, .3, .5, .44], [.15, -.6, 0, .4], [-.35, -.45, .7, .36], [.3, .7, -.5, .38]]) { const c = Math.cos(a) * l, s = Math.sin(a) * l, w = .42, A = [x - s, -.04, z - c], B = [x + c * w, .07, z - s * w], C = [x + s, .02, z + c], D = [x - c * w, .07, z + s * w]; p.push(...A, ...D, ...C, ...A, ...C, ...B); for (let q = 0; q < 6; q++) n.push(0, 1, 0); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g; }),
  tabung: (sisi = 10, atas = 1) => ambil(`tab${sisi}_${atas}`, () => new T.CylinderGeometry(atas, 1, 1, sisi)),
  bola: (sisi = 10) => ambil('bola' + sisi, () => new T.SphereGeometry(1, sisi, Math.max(4, sisi >> 1) + 1)),
  kubah: (sisi = 14) => ambil('kubah' + sisi, () => { // kubah runcing khas Kairo
    const t = []; for (let i = 0; i <= 9; i++) { const a = i / 9, y = a * 1.18; t.push(new T.Vector2(Math.max(.001, Math.cos(Math.asin(Math.min(1, a ** 1.25))) * (1 + .07 * Math.sin(a * 5))), y)); }
    return new T.LatheGeometry(t, sisi);
  }),
  segitiga: () => ambil('segitiga', () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, 0, -1, 0, .5, 0, 0, -.5, 0, 0, .5, 0, 0, 0, -1, 0], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, -1, 0, 0, -1], 3)); return g; }), // bendera kecil dua sisi
  cincin: () => ambil('cincin', () => new T.TorusGeometry(1, .09, 6, 20)), // ban
  // gumpalan daun yang tidak rata
  gumpal: (n = 0) => ambil('gumpal' + n, () => { const g = new T.SphereGeometry(1, 11, 7), p = g.attributes.position, v = new T.Vector3(), s = n * 2.1; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .20 * Math.sin(v.x * 4.1 + s) * Math.cos(v.z * 3.7 + s * 1.7) + .13 * Math.sin(v.y * 7.3 + v.x * 5.1 + s) + .09 * Math.cos(v.z * 9.1 + v.y * 4.7 + s); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } const q = g.attributes.normal.clone(); g.computeVertexNormals(); const m = g.attributes.normal; for (let i = 0; i < m.count; i++) { v.set(m.getX(i) + q.getX(i), m.getY(i) + q.getY(i), m.getZ(i) + q.getZ(i)).normalize(); m.setXYZ(i, v.x, v.y, v.z); } return g; }),
  // pelepah palem: lembar panjang dengan anak daun di kiri-kanan, ujungnya di +z
  pelepah: () => ambil('pelepah', () => { const p = [], n = []; for (let i = 0; i < 11; i++) { const t = i / 11, z = t, y = .55 * Math.sin(t * 2.5) - t * t * .95, l = .34 * Math.sin(Math.min(1, t * 1.5 + .25) * Math.PI * .72) + .05; for (const s of [-1, 1]) { const a = [s * .012, y, z], b = [s * .012, y - .03, z + .075], c = [s * l, y - l * .55, z + .16]; const t1 = s > 0 ? [a, b, c] : [a, c, b]; for (const q of t1) { p.push(...q); n.push(s * .35, .9, .1); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...p], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); const i = []; for (let k = 0; k < p.length / 3; k += 3) i.push(k, k + 1, k + 2, k, k + 2, k + 1); g.setIndex(i); return g; }),
  // baju tergantung: 0 kemeja, 1 jubah panjang
  baju: (n = 0) => ambil('baju' + n, () => { const s = new T.Shape(), b = n ? -1.3 : -.62; s.moveTo(-.09, 0); s.lineTo(-.24, -.05); s.lineTo(-.42, n ? -.5 : -.3); s.lineTo(-.31, n ? -.56 : -.38); s.lineTo(-.22, -.24); s.lineTo(n ? -.3 : -.23, b); s.lineTo(n ? .3 : .23, b); s.lineTo(.22, -.24); s.lineTo(.31, n ? -.56 : -.38); s.lineTo(.42, n ? -.5 : -.3); s.lineTo(.24, -.05); s.lineTo(.09, 0); s.lineTo(0, -.07); const g = new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }); g.translate(0, 0, -.04); return g; }),
  limas: (sisi = 4) => ambil('limas' + sisi, () => new T.ConeGeometry(1, 1, sisi)),
  // daun jendela melengkung: lebar 1, tinggi 1 (setengah lingkaran di atas), tebal 1
  jendela: (runcing = 0) => ambil('jen' + runcing, () => { const s = new T.Shape(); s.moveTo(-.5, -.5); s.lineTo(.5, -.5); s.lineTo(.5, .12); if (runcing) { s.quadraticCurveTo(.48, .36, 0, .5); s.quadraticCurveTo(-.48, .36, -.5, .12); } else s.absellipse(0, .12, .5, .38, 0, Math.PI, false); return tengah(new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 6 })); }),
  // dinding dengan lubang lengkung; ukuran asli, bukan satuan
  lengkung: (w, h, d, lw, lh) => ambil(`len${w}_${h}_${d}_${lw}_${lh}`, () => {
    const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-lw / 2, 0); const k = lh - lw / 2; s.lineTo(-lw / 2, k);
    s.quadraticCurveTo(-lw / 2, k + lw * .36, 0, lh + lw * .06); s.quadraticCurveTo(lw / 2, k + lw * .36, lw / 2, k); s.lineTo(lw / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h);
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }); g.translate(0, 0, -d / 2); return g;
  }),
};
function cincin(n, e) { return Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** e + Math.abs(s) ** e) ** (-1 / e); return [c * k, s * k]; }); }
function susun(baris) { // kulit yang membungkus deretan cincin, kedua ujungnya tertutup
  const n = baris[0].length, p = baris.flat(2), i = [], m = baris.length; for (let b = 0; b < m - 1; b++) for (let k = 0; k < n; k++) { const a = b * n + k, c = b * n + (k + 1) % n; i.push(a, c, a + n, c, c + n, a + n); }
  for (const b of [0, m - 1]) { const q = p.length / 3, s = [0, 1, 2].map(x => baris[b].reduce((t, v) => t + v[x], 0) / n); p.push(...s); for (let k = 0; k < n; k++) { const a = b * n + k, c = b * n + (k + 1) % n; b ? i.push(a, c, q) : i.push(c, a, q); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(i); g.computeVertexNormals(); return g;
}
function gabung(a, b) { // dua sisi: luar dan dalam
  const g = new T.BufferGeometry(), n = a.attributes.position.count;
  for (const k of ['position', 'normal']) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], 3));
  g.setIndex([...a.index.array, ...Array.from(b.index.array, i => i + n)]); return g;
}
function tengah(g) { g.translate(0, 0, -.5); return g; }

// Benda tipis atau kecil (jeruji, tali, daun) tidak terlihat dari jauh, jadi dipisah supaya bisa disembunyikan.
function mungil(g, m) { if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getSize(_v); const e = m.elements, u = [_v.x * Math.hypot(e[0], e[1], e[2]), _v.y * Math.hypot(e[4], e[5], e[6]), _v.z * Math.hypot(e[8], e[9], e[10])].sort((a, b) => a - b); return u[1] < .45 && u[2] < 1.2; }

export class Cetak {
  constructor() { this.p = []; this.n = []; this.w = []; this.s = []; this.i = []; this.ik = []; }

  // Menambah satu bentuk. garis: false = bagian kecil yang boleh hilang dari jauh, nyala = terang di malam hari, corak = nomor corak permukaan.
  tambah(g, matriks, warna, { garis = true, nyala = 0, corak = 0, kecil = !garis && mungil(g, matriks) } = {}) {
    const p = g.attributes.position, n = g.attributes.normal, idx = g.index, a0 = this.p.length / 3; _n.getNormalMatrix(matriks); _w.set(warna);
    for (let k = 0; k < p.count; k++) {
      _v.fromBufferAttribute(p, k).applyMatrix4(matriks); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(n, k).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.w.push(_w.r, _w.g, _w.b); this.s.push(nyala, corak);
    }
    const m = idx ? idx.count : p.count, balik = matriks.determinant() < 0;
    for (let k = 0; k < m; k += 3) { let a = idx ? idx.getX(k) : k, b = idx ? idx.getX(k + 1) : k + 1, c = idx ? idx.getX(k + 2) : k + 2; if (balik) [b, c] = [c, b]; (kecil ? this.ik : this.i).push(a0 + a, a0 + b, a0 + c); }
    return this;
  }

  kosong() { return !this.p.length; }

  // Menjadi benda siap gambar.
  jadi(bahan) {
    const g = new T.BufferGeometry(), hasil = [];
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Int8BufferAttribute(new Int8Array(this.n.map(v => Math.round(v * 127))), 3, true));
    g.setAttribute('color', new T.Uint8BufferAttribute(new Uint8Array(this.w.map(v => Math.round(Math.min(1, v) * 255))), 3, true)); g.setAttribute('sifat', new T.Float32BufferAttribute(this.s, 2)); g.setIndex(this.i);
    hasil.push(new T.Mesh(g, bahan));
    if (this.ik.length) { const q = new T.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(this.ik); hasil[0].userData.kecil = new T.Mesh(q, bahan); } // jeruji, daun, jemuran: hanya digambar kalau dekat
    return hasil;
  }
}

// Kuas: menaruh bentuk relatif terhadap satu tempat (misalnya sebuah rumah).
export class Kuas {
  constructor(cetak, x = 0, y = 0, z = 0, putar = 0) { this.cetak = cetak; this.dasar = new T.Matrix4().makeRotationY(putar).setPosition(x, y, z); }
  bentuk(g, x, y, z, sx, sy, sz, warna, op = {}) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(op.rx || 0, op.ry || 0, op.rz || 0, op.urut ? 'YXZ' : 'XYZ')), _s.set(sx, sy, sz)).premultiply(this.dasar);
    this.cetak.tambah(g, _m, warna, op); return this;
  }
  // Lembaran tegak menghadap +z (atau diputar ry), jauh lebih hemat daripada kotak
  lembar(x, y, z, w, h, warna, op = {}) { return this.bentuk(BENTUK.lembar(), x, y, z, w, h, 1, warna, { garis: false, ...op }); }
  // y = bagian bawah kotak
  kotak(x, y, z, w, h, d, warna, op) { return this.bentuk(BENTUK.kotak(), x, y + h / 2, z, w, h, d, warna, op); }
  tabung(x, y, z, r, h, warna, op = {}) { return this.bentuk(BENTUK.tabung(op.sisi || 10, op.atas ?? 1), x, y + h / 2, z, r, h, r, warna, op); }
  bola(x, y, z, r, warna, op = {}) { return this.bentuk(BENTUK.bola(op.sisi || 8), x, y, z, r, r * (op.gepeng || 1), r, warna, op); }
  kubah(x, y, z, r, warna, op = {}) { return this.bentuk(BENTUK.kubah(op.sisi || 14), x, y, z, r, r * (op.tinggi || 1), r, warna, op); }
  batang(a, b, r, warna, op = {}) { // batang dari titik a ke titik b
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length();
    _m.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q.setFromUnitVectors(_s.set(0, 1, 0), d.normalize()), new T.Vector3(r, l, r)).premultiply(this.dasar);
    this.cetak.tambah(BENTUK.tabung(op.sisi || 5, 1), _m, warna, op); return this;
  }
}
