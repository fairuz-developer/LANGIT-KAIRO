// Menggambar tuktuk yang bisa disetir (berbeda dengan tuktuk lalu lintas yang jalan sendiri).
import * as T from 'three';
import { Cetak } from '../inti/cetak.js';
import { bahanKota } from '../inti/bahan.js';
import { gambarKendaraan } from './model.js';

export class TampilTuktuk {
  constructor(adegan, daftar) {
    const bahan = bahanKota({ lokal: true }); this.isi = daftar.map(t => { const c = new Cetak(); gambarKendaraan(c, 0, 0, 0, 'tuktuk', t.warna); const [m] = c.jadi(bahan), g = new T.Group(); g.rotation.order = 'YXZ'; g.add(m); m.castShadow = m.receiveShadow = true; if (m.userData.kecil) g.add(m.userData.kecil); adegan.add(g); return [t, g]; });
  }
  perbarui(kamera, mutu, waktu) { for (const [t, g] of this.isi) { const d = Math.hypot(t.x - kamera.position.x, t.z - kamera.position.z), hidup = t.disetir ? 1 : 0; g.visible = d < mutu.pandang; g.position.set(t.x, t.y + hidup * Math.sin(waktu * 47) * .004 + Math.min(1, Math.abs(t.v) / 6) * Math.sin(t.roda * 1.7) * .012, t.z); g.rotation.set(t.angguk, t.arah, t.miring); if (g.children[1]) g.children[1].visible = d < mutu.jarakKecil * .8; } }
}
