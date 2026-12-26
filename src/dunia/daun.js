// Daun kering: berserakan di tanah di sekitar pemain, dan sebagian masih melayang turun.
import * as T from 'three';
import { bahanKota } from '../inti/bahan.js';
import { diJalan } from './peta.js';

const WARNA = [0xd8642c, 0xe08c3c, 0xb84c26, 0xc87a40, 0xe8a848, 0x9a5830], PETAK = 3, acak = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const bentukDaun = () => { const g = new T.BufferGeometry(), p = [0, 0, -.5, .24, .05, -.05, 0, .02, .5, -.24, .05, -.05], n = [], s = [], w = []; for (let i = 0; i < 4; i++) { n.push(0, 1, 0); s.push(0, 0); w.push(1, 1, 1); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('sifat', new T.Float32BufferAttribute(s, 2)); g.setAttribute('color', new T.Float32BufferAttribute(w, 3)); g.setIndex([0, 3, 1, 1, 3, 2]); return g; };

export class Daun {
  constructor(adegan, padat, maks = 2400, jatuh = 34) {
    const b = bahanKota(); b.side = T.DoubleSide; this.padat = padat; this.rebah = new T.InstancedMesh(bentukDaun(), b, maks); this.jatuh = new T.InstancedMesh(this.rebah.geometry, b, jatuh); for (const m of [this.rebah, this.jatuh]) { m.frustumCulled = false; m.receiveShadow = true; m.count = 0; adegan.add(m); }
    this.kini = ''; this.isi = Array.from({ length: jatuh }, (_, i) => ({ x: 0, y: -9, z: 0, a: Math.random() * 6, v: .5 + Math.random() * .5, g: Math.random() * 6, w: i % WARNA.length })); const c = new T.Color(); this.isi.forEach((d, i) => this.jatuh.setColorAt(i, c.setHex(WARNA[d.w])));
  }
  perbarui(dt, p, mutu) {
    const M = Daun.m, c = Daun.c, i0 = Math.floor(p.x / PETAK), j0 = Math.floor(p.z / PETAK), k = `${i0},${j0},${mutu.daun}`; this.rebah.visible = this.jatuh.visible = p.z > -200;
    if (k !== this.kini) { // disusun ulang hanya saat pemain pindah petak
      this.kini = k; const R = mutu.daun > 2000 ? 8 : mutu.daun > 900 ? 6 : 4; let n = 0; for (let r = 0; r <= R && n < mutu.daun; r++) for (let j = -r; j <= r && n < mutu.daun; j++) for (let i = -r; i <= r && n < mutu.daun; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = i0 + i, b = j0 + j, banyak = Math.floor(acak(a, b, 1) ** 1.4 * 22); for (let q = 0; q < banyak && n < mutu.daun; q++) { const x = (a + acak(a, b, q + 3)) * PETAK, z = (b + acak(a, b, q * 1.7 + 113)) * PETAK, y = this.padat.lantai(x, z, .2, .1); if (y > .3 || (diJalan(x, z) && acak(a, b, q + 40) < .45)) continue; const s = .09 + acak(a, b, q + 23) * .09; M.makeRotationY(acak(a, b, q + 33) * 6.3); M.scale(Daun.v.set(s, s, s * 1.15)); M.setPosition(x, y + .022, z); this.rebah.setMatrixAt(n, M); this.rebah.setColorAt(n, c.setHex(WARNA[Math.floor(acak(a, b, q + 53) * WARNA.length)])); n++; } }
      this.rebah.count = n; this.rebah.instanceMatrix.needsUpdate = true; if (this.rebah.instanceColor) this.rebah.instanceColor.needsUpdate = true;
    }
    const jumlah = Math.round(this.isi.length * Math.min(1, mutu.daun / 1500)); this.jatuh.count = jumlah; for (let i = 0; i < jumlah; i++) { const d = this.isi[i]; d.g += dt; d.y -= d.v * dt; d.x += (Math.sin(d.g * 1.3) * .5 + .35) * dt; d.z += Math.cos(d.g * 1.1) * .4 * dt; if (d.y < .05 || Math.abs(d.x - p.x) > 16 || Math.abs(d.z - p.z) > 16) { d.x = p.x + (Math.random() - .5) * 28; d.z = p.z + (Math.random() - .5) * 28; d.y = d.y < -5 ? Math.random() * 7 : 3 + Math.random() * 5; } M.makeRotationFromEuler(Daun.e.set(d.g * 1.7, d.a + d.g, d.g * 1.2)); M.scale(Daun.v.setScalar(.15)); M.setPosition(d.x, d.y, d.z); this.jatuh.setMatrixAt(i, M); } this.jatuh.instanceMatrix.needsUpdate = true;
  }
  static m = new T.Matrix4(); static c = new T.Color(); static v = new T.Vector3(); static e = new T.Euler();
}
