// Menggambar kendaraan yang bergerak. Bentuk yang sama dipakai bersama supaya hemat.
import * as T from 'three';
import { Cetak } from '../inti/cetak.js';
import { bahanGaris, bahanKota } from '../inti/bahan.js';
import { gambarKendaraan } from './model.js';

export class TampilKendaraan {
  constructor(adegan, mobil) {
    const bahan = bahanKota(), garis = bahanGaris(), simpan = new Map();
    this.isi = mobil.map(m => { const k = m.jenis + m.warna; let asal = simpan.get(k); if (!asal) { const c = new Cetak(); gambarKendaraan(c, 0, 0, 0, m.jenis, m.warna); asal = c.jadi(bahan, garis); if (asal[0].userData.kecil) asal.push(asal[0].userData.kecil); simpan.set(k, asal); } const g = new T.Group(); for (const a of asal) { const b = new T.Mesh(a.geometry, a.material); g.add(b); } g.children[0].castShadow = g.children[0].receiveShadow = true; g.rotation.y = m.arah * Math.PI / 2; adegan.add(g); return [m, g]; });
  }
  perbarui(kamera, mutu) { for (const [m, g] of this.isi) { g.position.set(m.x, 0, m.z); const d = Math.abs(m.x - kamera.position.x); g.visible = d < mutu.pandang; g.children[1].visible = d < mutu.jarakGaris * .6; if (g.children[2]) g.children[2].visible = d < mutu.jarakKecil * .7; } }
}
