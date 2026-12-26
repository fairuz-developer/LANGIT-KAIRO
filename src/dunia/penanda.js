// Tanda-tanda di dunia: tiang cahaya, lingkaran di tanah, panah penunjuk jalan, debu, peti, sandal, dan lembar naskah.
import * as T from 'three';
import { Cetak, Kuas } from '../inti/cetak.js';
import { bahanKota, CORAK } from '../inti/bahan.js';

export const WARNA_TANDA = { biru: 0x3f9bff, merah: 0xff4a3a, hijau: 0x46d07a, ungu: 0xb274ff, emas: 0xffbe3a };
const TIANG = 6, PANAH = 14, DEBU = 70, _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color();

function gradasi(g, tinggi, bawah = .55) { const p = g.attributes.position, w = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { w[i * 4] = w[i * 4 + 1] = w[i * 4 + 2] = 1; w[i * 4 + 3] = bawah * (1 - Math.min(1, p.getY(i) / tinggi)) ** 1.6; } g.setAttribute('color', new T.BufferAttribute(w, 4)); return g; }

export class Penanda {
  constructor(adegan, padat) {
    this.padat = padat; this.t = 0; const cahaya = op => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, ...op });
    const tabung = gradasi(new T.CylinderGeometry(.62, .62, 5.4, 20, 6, true).translate(0, 2.7, 0), 5.4, .5), inti = gradasi(new T.CylinderGeometry(.2, .2, 9, 10, 6, true).translate(0, 4.5, 0), 9, .6), cincin = new T.RingGeometry(.74, .9, 36).rotateX(-Math.PI / 2), dalam = new T.RingGeometry(.1, .66, 28).rotateX(-Math.PI / 2);
    this.tiang = Array.from({ length: TIANG }, () => { const g = new T.Group(), a = cahaya({ vertexColors: true, blending: T.AdditiveBlending }), b = cahaya({ opacity: .95 }), c = cahaya({ opacity: .18 }); g.add(new T.Mesh(tabung, a), new T.Mesh(inti, a), new T.Mesh(cincin, b), new T.Mesh(dalam, c)); g.visible = false; for (const m of g.children) m.renderOrder = 3; adegan.add(g); return g; });
    // panah kuning di jalan
    const bentuk = new T.Shape([[-.62, -.36], [0, .3], [.62, -.36], [.62, -.02], [0, .66], [-.62, -.02]].map(q => new T.Vector2(...q))); this.panah = new T.InstancedMesh(new T.ShapeGeometry(bentuk).rotateX(-Math.PI / 2).rotateY(Math.PI), cahaya({ color: 0xffc531, opacity: .88, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), PANAH); this.panah.frustumCulled = false; this.panah.count = 0; this.panah.renderOrder = 2; adegan.add(this.panah);
    // debu, serpihan, dan percikan
    this.debu = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial({ transparent: true, opacity: .8 }), DEBU); this.debu.frustumCulled = false; this.debu.count = DEBU; this.debu.setColorAt(0, _c); adegan.add(this.debu); this.butir = Array.from({ length: DEBU }, () => ({ s: 0 })); this.keBerapa = 0; _m.makeScale(0, 0, 0); for (let i = 0; i < DEBU; i++) this.debu.setMatrixAt(i, _m);
    this.gelombang = new T.Mesh(new T.RingGeometry(.82, 1, 40).rotateX(-Math.PI / 2), cahaya({ color: 0xffe2a0 })); this.gelombang.visible = false; adegan.add(this.gelombang); this.lamaGelombang = 9;
    // benda-benda kecil
    const bahan = bahanKota({ lokal: true }), buat = f => { const c = new Cetak(); f(new Kuas(c)); const [m] = c.jadi(bahan); m.castShadow = m.receiveShadow = true; const g = new T.Group(); g.add(m); if (m.userData.kecil) g.add(m.userData.kecil); return g; }, K = { garis: false, corak: CORAK.kayu };
    this.asalPeti = buat(k => { k.kotak(0, .02, 0, .74, .62, .74, 0x9a6b3c, { corak: CORAK.kayu }); for (const s of [-1, 1]) { for (const y of [.02, .54]) { k.kotak(0, y, s * .38, .8, .12, .05, 0x6d4626, K); k.kotak(s * .38, y, 0, .05, .12, .8, 0x6d4626, K); } k.kotak(s * .345, .02, .385, .11, .64, .045, 0x7a5230, K); k.kotak(s * .345, .02, -.385, .11, .64, .045, 0x7a5230, K); } });
    this.sandal = buat(k => { k.kotak(0, 0, 0, .11, .03, .28, 0x7a4a2a, { corak: CORAK.kain }); k.kotak(0, .03, .03, .12, .035, .05, 0x2a1c14, { garis: false }); }); this.sandal.visible = false; adegan.add(this.sandal);
    this.paket = buat(k => { k.kotak(0, -.13, 0, .36, .26, .28, 0xb98a55, { corak: CORAK.kain }); k.kotak(0, -.14, 0, .37, .28, .05, 0xd8c39a, { garis: false }); k.kotak(0, -.14, 0, .05, .28, .29, 0xd8c39a, { garis: false }); }); this.paket.visible = false; adegan.add(this.paket);
    this.asalNaskah = buat(k => { k.bentuk(Kuas_tabung(), 0, 0, 0, .05, .34, .05, 0xf0dfb4, { garis: false, rz: Math.PI / 2, nyala: .5 }); k.bentuk(Kuas_tabung(), 0, 0, 0, .056, .05, .056, 0xa8352c, { garis: false, rz: Math.PI / 2 }); }); this.adegan = adegan; this.naskah = []; this.peti = [];
  }
  // ---------- tiang cahaya ----------
  aturTiang(daftar, p) { this.tiang.forEach((g, i) => { const d = daftar[i]; g.visible = !!d; if (!d) return; const w = WARNA_TANDA[d.warna] ?? WARNA_TANDA.emas; if (g.userData.w !== w) { g.userData.w = w; for (const m of g.children) m.material.color.setHex(w); } const dekat = Math.hypot(d.x - p.x, d.z - p.z), k = d.besar || 1, n = 1 + Math.sin(this.t * 2.6 + i) * .05; g.position.set(d.x, (d.y ?? this.padat.lantai(d.x, d.z, .4)) + .04, d.z); g.children[2].scale.setScalar(k * n); g.children[3].scale.setScalar(k * n); g.children[0].scale.set(k, 1, k); g.children[0].material.opacity = Math.min(1, .35 + dekat / 26); }); }
  // Panah berjalan di sepanjang rute. titik = [[x, z], …], mulai dari pemain
  aturPanah(titik, p) {
    if (!titik || titik.length < 2) { this.panah.count = 0; return; } const jarak = 3.4, geser = (this.t * 2.2) % jarak; let sisa = 2.6 + geser, n = 0;
    for (let i = 0; i + 1 < titik.length && n < PANAH; i++) { const [x0, z0] = titik[i], [x1, z1] = titik[i + 1], l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0); let s = sisa; while (s < l && n < PANAH) { const x = x0 + (x1 - x0) * s / l, z = z0 + (z1 - z0) * s / l; if (Math.hypot(x - p.x, z - p.z) < 1.6) { s += jarak; continue; } const k = Math.min(1, n / 2 + .4) * (1 - Math.max(0, n - PANAH + 5) / 5 * .8); _m.compose(_p.set(x, this.padat.lantai(x, z, p.y + .6, .5) + .05, z), _q.setFromEuler(_e.set(0, a, 0)), _s.set(k, 1, k)); this.panah.setMatrixAt(n++, _m); s += jarak; } sisa = s - l; }
    this.panah.count = n; this.panah.instanceMatrix.needsUpdate = true;
  }
  // ---------- debu ----------
  hambur(x, y, z, warna, n = 6, kuat = 1, besar = .1, berat = 6) { for (let i = 0; i < n; i++) { const b = this.butir[this.keBerapa], a = Math.random() * 6.28, r = (.4 + Math.random()) * kuat; Object.assign(b, { x, y, z, vx: Math.cos(a) * r, vz: Math.sin(a) * r, vy: (.4 + Math.random()) * kuat, s: besar * (.6 + Math.random() * .8), t: 0, lama: .35 + Math.random() * .4, berat, a: Math.random() * 6 }); this.debu.setColorAt(this.keBerapa, _c.setHex(warna)); this.keBerapa = (this.keBerapa + 1) % DEBU; } this.debu.instanceColor.needsUpdate = true; this.adaDebu = true; }
  hentakan(x, y, z, R) { this.gelombang.position.set(x, y + .08, z); this.lamaGelombang = 0; this.R = R; this.hambur(x, y + .1, z, 0xcbb391, 16, 3.4, .16, 5); }

  perbarui(dt) {
    this.t += dt; if (this.adaDebu) { let ada = false; for (let i = 0; i < DEBU; i++) { const b = this.butir[i]; if (!b.s) continue; b.t += dt; const u = b.t / b.lama; if (u >= 1) { b.s = 0; _m.makeScale(0, 0, 0); } else { ada = true; b.vy -= b.berat * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const s = b.s * Math.sin(Math.PI * Math.min(1, .25 + u * .75)); _m.compose(_p.set(b.x, b.y, b.z), _q.setFromEuler(_e.set(b.a + b.t * 7, b.a, 0)), _s.set(s, s, s)); } this.debu.setMatrixAt(i, _m); } this.debu.instanceMatrix.needsUpdate = true; this.adaDebu = ada; }
    if (this.lamaGelombang < .5) { this.lamaGelombang += dt; const u = Math.min(1, this.lamaGelombang / .45), s = .4 + (this.R - .4) * (1 - (1 - u) ** 2); this.gelombang.visible = u < 1; this.gelombang.scale.set(s, 1, s); this.gelombang.material.opacity = .85 * (1 - u); } else this.gelombang.visible = false;
    for (const n of this.naskah) if (n.visible) { n.rotation.y += dt * 1.6; n.position.y = n.userData.y + .95 + Math.sin(this.t * 2 + n.userData.i) * .08; }
  }
  buatNaskah(daftar) { this.naskah = daftar.map((d, i) => { const g = this.asalNaskah.clone(); g.scale.setScalar(1.5); g.position.set(d.x, 1, d.z); g.userData = { i, y: this.padat.lantai(d.x, d.z, .4) }; this.adegan.add(g); return g; }); }
  buatPeti(daftar) { this.peti = daftar.map(([x, z], i) => { const g = this.asalPeti.clone(); g.position.set(x, this.padat.lantai(x, z, .4), z); g.rotation.y = i * 1.3; this.adegan.add(g); return g; }); }
}
function Kuas_tabung() { return Kuas_tabung.g ??= new T.CylinderGeometry(1, 1, 1, 10); }
