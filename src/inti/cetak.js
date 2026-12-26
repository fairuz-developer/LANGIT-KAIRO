// Cetak menggabungkan ribuan bentuk sederhana menjadi sedikit benda besar, supaya ringan di HP.
import * as T from 'three';

const _m = new T.Matrix4(), _n = new T.Matrix3(), _v = new T.Vector3(), _w = new T.Color(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();

// Mengelompokkan titik yang letaknya sama, untuk garis tepi yang tidak pecah di sudut.
function kelompok(g) {
  if (g.userData.kel) return g.userData.kel;
  const p = g.attributes.position, peta = new Map(), kel = new Uint16Array(p.count), wakil = [];
  for (let i = 0; i < p.count; i++) { const k = `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`; let n = peta.get(k); if (n === undefined) { peta.set(k, n = wakil.length); wakil.push(i); } kel[i] = n; }
  return g.userData.kel = { kel, wakil };
}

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
  tabung: (sisi = 10, atas = 1) => ambil(`tab${sisi}_${atas}`, () => new T.CylinderGeometry(atas, 1, 1, sisi)),
  bola: (sisi = 10) => ambil('bola' + sisi, () => new T.SphereGeometry(1, sisi, Math.max(4, sisi >> 1) + 1)),
  kubah: (sisi = 14) => ambil('kubah' + sisi, () => { // kubah runcing khas Kairo
    const t = []; for (let i = 0; i <= 9; i++) { const a = i / 9, y = a * 1.18; t.push(new T.Vector2(Math.max(.001, Math.cos(Math.asin(Math.min(1, a ** 1.25))) * (1 + .07 * Math.sin(a * 5))), y)); }
    return new T.LatheGeometry(t, sisi);
  }),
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
function gabung(a, b) { // dua sisi: luar dan dalam
  const g = new T.BufferGeometry(), n = a.attributes.position.count;
  for (const k of ['position', 'normal']) g.setAttribute(k, new T.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], 3));
  g.setIndex([...a.index.array, ...Array.from(b.index.array, i => i + n)]); return g;
}
function tengah(g) { g.translate(0, 0, -.5); return g; }

export class Cetak {
  constructor() { this.p = []; this.n = []; this.w = []; this.s = []; this.i = []; this.gp = []; this.ga = []; this.gi = []; }

  // Menambah satu bentuk. garis = ikut diberi garis tepi, nyala = terang di malam hari, corak = nomor corak permukaan.
  tambah(g, matriks, warna, { garis = true, nyala = 0, corak = 0 } = {}) {
    const p = g.attributes.position, n = g.attributes.normal, idx = g.index, a0 = this.p.length / 3; _n.getNormalMatrix(matriks); _w.set(warna);
    const { kel, wakil } = kelompok(g), g0 = this.gp.length / 3, arah = garis ? wakil.map(() => []) : null;
    for (let k = 0; k < p.count; k++) {
      _v.fromBufferAttribute(p, k).applyMatrix4(matriks); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(n, k).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.w.push(_w.r, _w.g, _w.b); this.s.push(nyala, corak);
      if (garis) { const d = arah[kel[k]]; if (!d.some(q => q[0] * _v.x + q[1] * _v.y + q[2] * _v.z > .94)) d.push([_v.x, _v.y, _v.z]); }
    }
    const m = idx ? idx.count : p.count, balik = matriks.determinant() < 0;
    for (let k = 0; k < m; k += 3) { let a = idx ? idx.getX(k) : k, b = idx ? idx.getX(k + 1) : k + 1, c = idx ? idx.getX(k + 2) : k + 2; if (balik) [b, c] = [c, b]; this.i.push(a0 + a, a0 + b, a0 + c); if (garis) this.gi.push(g0 + kel[a], g0 + kel[b], g0 + kel[c]); }
    if (garis) wakil.forEach((v, k) => {
      _v.fromBufferAttribute(p, v).applyMatrix4(matriks); this.gp.push(_v.x, _v.y, _v.z);
      let x = 0, y = 0, z = 0; for (const q of arah[k]) { x += q[0]; y += q[1]; z += q[2]; } const l = Math.hypot(x, y, z) || 1, s = Math.min(l, 1.75) / l; this.ga.push(x * s, y * s, z * s);
    });
    return this;
  }

  kosong() { return !this.p.length; }

  // Menjadi benda siap gambar.
  jadi(bahan, garis) {
    const g = new T.BufferGeometry(), hasil = [];
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Int8BufferAttribute(new Int8Array(this.n.map(v => Math.round(v * 127))), 3, true));
    g.setAttribute('color', new T.Uint8BufferAttribute(new Uint8Array(this.w.map(v => Math.round(Math.min(1, v) * 255))), 3, true)); g.setAttribute('sifat', new T.Float32BufferAttribute(this.s, 2)); g.setIndex(this.i);
    hasil.push(new T.Mesh(g, bahan));
    if (garis && this.gp.length) { const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(this.gp, 3)); h.setAttribute('arah', new T.Float32BufferAttribute(this.ga, 3)); h.setIndex(this.gi); hasil.push(new T.Mesh(h, garis)); }
    return hasil;
  }
}

// Kuas: menaruh bentuk relatif terhadap satu tempat (misalnya sebuah rumah).
export class Kuas {
  constructor(cetak, x = 0, y = 0, z = 0, putar = 0) { this.cetak = cetak; this.dasar = new T.Matrix4().makeRotationY(putar).setPosition(x, y, z); }
  bentuk(g, x, y, z, sx, sy, sz, warna, op = {}) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(op.rx || 0, op.ry || 0, op.rz || 0)), _s.set(sx, sy, sz)).premultiply(this.dasar);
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
