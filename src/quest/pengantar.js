// Tugas pengantar: mengenal lingkungan, lalu belajar hidup sehari-hari. Tiap tugas punya tempat yang ditunjuk di peta.
import { TEMPAT } from '../dunia/peta.js';

const SATU = 'Hari pertama', DUA = 'Pekan pertama';
export const TUGAS = [
  { id: 'sapa', bab: SATU, judul: 'Temui Am Mahmoud, penjaga Imarah 14', petunjuk: 'Biasanya berdiri di depan pintu gedungmu.', orang: 'mahmoud' },
  { id: 'warung', bab: SATU, judul: 'Kenalan dengan Bu Laras di Warung Nusantara', petunjuk: 'Belok ke Jalan Hayy Asyir. Papan namanya merah.', orang: 'laras' },
  { id: 'kampus', bab: SATU, judul: 'Seberangi jalan besar dan masuk ke kampus', petunjuk: 'Lewat zebra di depan gerbang.', x: TEMPAT.gerbang.x, z: TEMPAT.gerbang.z },
  { id: 'duduk', bab: SATU, judul: 'Duduk di bangku mana saja', petunjuk: 'Ada di pelataran kampus dan taman. Waktu berjalan lebih cepat saat duduk.', x: 53.9, z: -23.7 },
  { id: 'kenal', bab: SATU, judul: 'Kenali lima orang', petunjuk: 'Tanyakan apa saja kepada mereka.', x: TEMPAT.pelataran.x, z: TEMPAT.pelataran.z },
  { id: 'jadwal', bab: DUA, judul: 'Baca jadwal kuliah', petunjuk: 'Papannya ada di depan gedung Fakultas.', x: 52, z: -69.4 },
  { id: 'mikrobus', bab: DUA, judul: 'Naik mikrobus', petunjuk: 'Tunggu di depan gerbang kampus atau di halte. Ongkosnya 8 LE.', x: 47, z: -11.3 },
  { id: 'makan', bab: DUA, judul: 'Pesan makanan', petunjuk: 'Bicara dengan Bu Laras di warung atau Karim di kedai kushari.', orang: 'laras' },
  { id: 'belanja', bab: DUA, judul: 'Beli buku catatan', petunjuk: 'Dijual di Baqala An-Nur dan Toko Buku Al-Fikr.', orang: 'samir' },
  { id: 'kelas', bab: DUA, judul: 'Ikuti kuliah pertamamu', petunjuk: 'Pukul 10.00 di Gedung Kuliah. Harinya ada di menu Kuliah.', x: TEMPAT.kelas.x, z: TEMPAT.kelas.z },
];

export class Pengantar {
  constructor(selesai = []) { this.selesai = new Set(selesai.filter(id => TUGAS.some(t => t.id === id))); }
  get kini() { return TUGAS.find(t => !this.selesai.has(t.id)) || null; }
  hitung(bab) { const b = TUGAS.filter(t => t.bab === bab); return [b.filter(t => this.selesai.has(t.id)).length, b.length]; }
  // Mengembalikan tugas yang baru saja selesai
  periksa({ kenal = {}, wilayah = '', duduk = false, jejak = new Set(), punyaCatatan = false }) {
    const n = Object.keys(kenal).length, beres = { sapa: kenal.mahmoud, warung: kenal.laras, kampus: wilayah === 'Kampus Al-Azhar', duduk, kenal: n >= 5, jadwal: jejak.has('jadwal'), mikrobus: jejak.has('mikrobus'), makan: jejak.has('makan'), belanja: punyaCatatan, kelas: jejak.has('kelas') }; let baru = null;
    for (const t of TUGAS) if (beres[t.id] && !this.selesai.has(t.id)) { this.selesai.add(t.id); baru = t; } return baru;
  }
  sasaran(warga) { const t = this.kini; if (!t) return null; if (!t.orang) return { x: t.x, z: t.z }; const o = warga.cari(t.orang); return { x: o.x, z: o.z }; }
}
