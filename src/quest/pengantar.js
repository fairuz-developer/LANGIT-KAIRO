// Tugas hari pertama: mengenal lingkungan sekitar. Tiap tugas punya tempat yang ditunjuk di peta.
import { TEMPAT } from '../dunia/peta.js';

export const TUGAS = [
  { id: 'sapa', judul: 'Temui Am Mahmoud, penjaga Imarah 14', petunjuk: 'Biasanya berdiri di depan pintu gedungmu.', orang: 'mahmoud' },
  { id: 'warung', judul: 'Kenalan dengan Bu Laras di Warung Nusantara', petunjuk: 'Belok ke Jalan Hayy Asyir. Papan namanya merah.', orang: 'laras' },
  { id: 'kampus', judul: 'Seberangi jalan besar dan masuk ke kampus', petunjuk: 'Lewat zebra di depan gerbang.', x: TEMPAT.gerbang.x, z: TEMPAT.gerbang.z },
  { id: 'duduk', judul: 'Duduk di bangku mana saja', petunjuk: 'Ada di pelataran kampus dan taman. Waktu berjalan lebih cepat saat duduk.', x: 53.9, z: -23.7 },
  { id: 'kenal', judul: 'Kenali lima orang', petunjuk: 'Tanyakan apa saja kepada mereka.', x: TEMPAT.pelataran.x, z: TEMPAT.pelataran.z },
];

export class Pengantar {
  constructor(selesai = []) { this.selesai = new Set(selesai.filter(id => TUGAS.some(t => t.id === id))); }
  get kini() { return TUGAS.find(t => !this.selesai.has(t.id)) || null; }
  // Mengembalikan tugas yang baru saja selesai
  periksa({ kenal, wilayah, duduk }) {
    const n = Object.keys(kenal).length, beres = { sapa: kenal.mahmoud, warung: kenal.laras, kampus: wilayah === 'Kampus Al-Azhar', duduk, kenal: n >= 5 }; let baru = null;
    for (const t of TUGAS) if (beres[t.id] && !this.selesai.has(t.id)) { this.selesai.add(t.id); baru = t; } return baru;
  }
  sasaran(warga) { const t = this.kini; if (!t) return null; if (!t.orang) return { x: t.x, z: t.z }; const o = warga.cari(t.orang); return { x: o.x, z: o.z }; }
}
